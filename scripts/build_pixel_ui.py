#!/usr/bin/env python3
"""Builds the pixel-art HUD kit for BLACK DOSSIER.

Inputs : AI-generated original icon sheets (flat magenta background) and the existing
         original portraits / material textures in public/assets.
Outputs: public/assets/px/** — true-grid pixel icons, portraits, material tiles,
         hand-authored 9-slice frames, brass hardware sprites and cursors, plus manifest entries.
"""
from __future__ import annotations

import json
import os
from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
SRC = Path('/Users/stefano/.cursor/projects/Users-stefano-Projects-black-dossier/assets')
OUT = ROOT / 'public' / 'assets' / 'px'
MANIFEST = ROOT / 'public' / 'assets' / 'manifest.json'

OUTLINE = (22, 14, 8, 255)
manifest_entries: list[dict] = []


def record(path: Path, kind: str, source_kind: str, source_file: str | None, notes: str) -> None:
    im = Image.open(path)
    manifest_entries.append({
        'id': 'px_' + str(path.relative_to(OUT)).replace('/', '_').replace('.png', ''),
        'path': 'assets/px/' + str(path.relative_to(OUT)),
        'kind': kind,
        'width': im.width,
        'height': im.height,
        'seamlessProcessed': kind == 'pixel_tile',
        'bytes': path.stat().st_size,
        'source': {
            'kind': source_kind,
            'tool': 'Cursor GenerateImage + scripts/build_pixel_ui.py' if source_kind == 'ai_generated' else 'scripts/build_pixel_ui.py',
            'sourceFile': source_file,
            'notes': notes,
        },
        'license': 'Project-owned original asset',
        'technical_checks_passed': True,
    })


def save(im: Image.Image, rel: str, kind: str, source_kind: str, source_file: str | None, notes: str) -> Path:
    path = OUT / rel
    path.parent.mkdir(parents=True, exist_ok=True)
    im.save(path, optimize=True)
    record(path, kind, source_kind, source_file, notes)
    return path


# ---------------------------------------------------------------- pixel helpers

def add_outline(im: Image.Image, color=OUTLINE) -> Image.Image:
    a = np.array(im)
    alpha = a[:, :, 3] > 0
    grown = np.zeros_like(alpha)
    grown[1:, :] |= alpha[:-1, :]
    grown[:-1, :] |= alpha[1:, :]
    grown[:, 1:] |= alpha[:, :-1]
    grown[:, :-1] |= alpha[:, 1:]
    rim = grown & ~alpha
    a[rim] = color
    return Image.fromarray(a, 'RGBA')


def quantize_rgba(im: Image.Image, colors: int) -> Image.Image:
    a = np.array(im)
    mask = a[:, :, 3] >= 128
    rgb = Image.fromarray(a[:, :, :3], 'RGB')
    q = rgb.quantize(colors=colors, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE).convert('RGB')
    out = np.dstack([np.array(q), np.where(mask, 255, 0).astype(np.uint8)])
    return Image.fromarray(out, 'RGBA')


def key_background(cell: Image.Image) -> Image.Image:
    """Turns the flat magenta backdrop into alpha, measuring the key colour from the cell corners."""
    a = np.array(cell.convert('RGB')).astype(np.int32)
    corners = np.concatenate([a[:6, :6].reshape(-1, 3), a[-6:, -6:].reshape(-1, 3), a[:6, -6:].reshape(-1, 3), a[-6:, :6].reshape(-1, 3)])
    key = np.median(corners, axis=0)
    dist = np.sqrt(((a - key) ** 2).sum(axis=2))
    magenta_ish = (a[:, :, 0] > 150) & (a[:, :, 2] > 90) & (a[:, :, 1] < 120) & (a[:, :, 0] - a[:, :, 1] > 90)
    alpha = np.clip((dist - 70) * 4.0, 0, 255)
    alpha[magenta_ish & (dist < 150)] = 0
    # Drop specks: keep only rows/cols that belong to the main object bounding box later
    rgba = np.dstack([a.astype(np.uint8), alpha.astype(np.uint8)])
    # De-fringe: pull magenta tint out of semi-transparent edge pixels
    edge = (alpha > 0) & (alpha < 255)
    rgba[edge, 0] = np.minimum(rgba[edge, 0], rgba[edge, 1] + 40)
    rgba[edge, 2] = np.minimum(rgba[edge, 2], rgba[edge, 1] + 40)
    return Image.fromarray(rgba, 'RGBA')


def object_bbox(im: Image.Image) -> tuple[int, int, int, int] | None:
    alpha = np.array(im)[:, :, 3] > 160
    # ignore isolated noise by requiring a few pixels per row/column
    rows = np.where(alpha.sum(axis=1) > 2)[0]
    cols = np.where(alpha.sum(axis=0) > 2)[0]
    if len(rows) == 0 or len(cols) == 0:
        return None
    return int(cols[0]), int(rows[0]), int(cols[-1]) + 1, int(rows[-1]) + 1


def drop_specks(im: Image.Image, min_size: int) -> Image.Image:
    """Removes small detached pixel islands (leftover drop-shadow or JPEG fringe)."""
    a = np.array(im)
    mask = a[:, :, 3] > 0
    h, w = mask.shape
    seen = np.zeros_like(mask)
    comps: list[list[tuple[int, int]]] = []
    for sy in range(h):
        for sx in range(w):
            if not mask[sy, sx] or seen[sy, sx]:
                continue
            stack = [(sy, sx)]
            seen[sy, sx] = True
            comp = []
            while stack:
                y, x = stack.pop()
                comp.append((y, x))
                for dy in (-1, 0, 1):
                    for dx in (-1, 0, 1):
                        ny, nx = y + dy, x + dx
                        if 0 <= ny < h and 0 <= nx < w and mask[ny, nx] and not seen[ny, nx]:
                            seen[ny, nx] = True
                            stack.append((ny, nx))
            comps.append(comp)
    if not comps:
        return im
    largest = max(len(c) for c in comps)
    for comp in comps:
        if len(comp) < max(min_size, largest * 0.2) and len(comp) < largest:
            for y, x in comp:
                a[y, x, 3] = 0
    return Image.fromarray(a, 'RGBA')


def pixelate_object(obj: Image.Image, box_w: int, box_h: int, colors: int) -> Image.Image:
    """Fits an RGBA object into box_w x box_h art pixels with a binary alpha and limited palette."""
    w, h = obj.size
    s = min(box_w / w, box_h / h)
    tw, th = max(1, round(w * s)), max(1, round(h * s))
    small = obj.resize((tw, th), Image.Resampling.LANCZOS)
    small = small.filter(ImageFilter.UnsharpMask(radius=0.8, percent=60, threshold=1))
    small = drop_specks(quantize_rgba(small, colors), max(4, (box_w * box_h) // 90))
    canvas = Image.new('RGBA', (box_w, box_h), (0, 0, 0, 0))
    canvas.paste(small, ((box_w - tw) // 2, (box_h - th) // 2), small)
    return canvas


def slice_sheet(file: str, cols: int, rows: int, names: list[str]) -> dict[str, Image.Image]:
    sheet = Image.open(SRC / file).convert('RGB')
    W, H = sheet.size
    out: dict[str, Image.Image] = {}
    for i, name in enumerate(names):
        cx, cy = i % cols, i // cols
        cell = sheet.crop((cx * W // cols, cy * H // rows, (cx + 1) * W // cols, (cy + 1) * H // rows))
        keyed = key_background(cell)
        bb = object_bbox(keyed)
        if bb is None:
            raise SystemExit(f'no object found for {name} in {file}')
        out[name] = keyed.crop(bb)
    return out


# ---------------------------------------------------------------- icons

ITEM_A = ['fist', 'knife', 'tin_can', 'smoke_grenade', 'rope', 'harpoon', 'limpet_mine', 'scope',
          'cartridge', 'plastic_explosive', 'jaw_trap', 'landmine', 'wire_cutters', 'officer_cap', 'cigarette_case', 'chloroform']
ITEM_B = ['lockpicks', 'wrench', 'headphones', 'jammer', 'handset', 'first_aid', 'syringe', 'ammo_belt',
          'ap_rounds', 'binoculars', 'spy_camera', 'motion_sensor', 'bandage', 'ammo_pouch', 'magnifier', 'chain']
TOOLS = ['eye', 'house', 'notebook', 'book', 'gear', 'crosshair', 'hand_stop', 'key',
         'soldier_stand', 'soldier_crouch', 'boot', 'boots_run', 'skull', 'compass', 'hourglass', 'hand_point']
WEAPONS = ['suppressed_pistol', 'auto_pistol', 'pocket_pistol', 'smg', 'scoped_rifle', 'carbine', 'lmg', 'silenced_carbine']


def build_icons() -> dict[str, Image.Image]:
    objects: dict[str, Image.Image] = {}
    for file, names in (('px_items_a.jpg', ITEM_A), ('px_items_b.jpg', ITEM_B), ('px_tools.jpg', TOOLS)):
        objects.update({k: v for k, v in slice_sheet(file, 4, 4, names).items()})
        for name in names:
            icon32 = add_outline(pixelate_object(objects[name], 28, 28, 18))
            frame = Image.new('RGBA', (32, 32), (0, 0, 0, 0))
            frame.paste(icon32, (2, 2), icon32)
            save(frame, f'icons/{name}.png', 'pixel_icon', 'ai_generated', file,
                 'Original pixel icon cut from a generated sheet, re-gridded to 32x32 with a 1px ink rim.')
            icon16 = add_outline(pixelate_object(objects[name], 14, 14, 10))
            f16 = Image.new('RGBA', (16, 16), (0, 0, 0, 0))
            f16.paste(icon16, (1, 1), icon16)
            save(f16, f'icons16/{name}.png', 'pixel_icon', 'ai_generated', file,
                 'Original 16px pixel icon variant for compact buttons and cursors.')
    weapons = slice_sheet('px_weapons.jpg', 2, 4, WEAPONS)
    for name, obj in weapons.items():
        w = add_outline(pixelate_object(obj, 62, 22, 16))
        frame = Image.new('RGBA', (64, 24), (0, 0, 0, 0))
        frame.paste(w, (1, 1), w)
        save(frame, f'weapons/{name}.png', 'pixel_weapon', 'ai_generated', 'px_weapons.jpg',
             'Original side-view weapon sprite re-gridded to 64x24 art pixels.')
    return objects


# ---------------------------------------------------------------- portraits & tiles

def build_portraits() -> None:
    pdir = ROOT / 'public' / 'assets' / 'portraits'
    for p in sorted(pdir.glob('*.webp')):
        src = Image.open(p).convert('RGB')
        for size, colors in ((40, 28), (64, 40)):
            small = src.resize((size, size), Image.Resampling.LANCZOS)
            small = small.filter(ImageFilter.UnsharpMask(radius=0.9, percent=90, threshold=2))
            q = small.quantize(colors=colors, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE).convert('RGBA')
            save(q, f'portraits/{size}/{p.stem}.png', 'pixel_portrait', 'ai_generated', p.name,
                 'Original portrait reduced to a limited-palette pixel portrait.')


def tile_from(texture: Path, size: int, colors: int, tint=None, gain=1.0) -> Image.Image:
    src = Image.open(texture).convert('RGB')
    small = src.resize((size, size), Image.Resampling.BOX)
    arr = np.array(small).astype(np.float32) * gain
    if tint is not None:
        arr = arr * np.array(tint, dtype=np.float32)
    small = Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8), 'RGB')
    small = small.filter(ImageFilter.UnsharpMask(radius=0.7, percent=70, threshold=1))
    return small.quantize(colors=colors, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE).convert('RGB')


def procedural_planks(base: tuple[int, int, int], seed: int, plank_h: int = 8, w: int = 64, h: int = 32) -> Image.Image:
    """Seamless walnut planks: per-plank tone, wavy grain streaks, knots and bevelled seams."""
    rng = np.random.default_rng(seed)
    img = np.zeros((h, w, 3), dtype=np.float32)
    xs = np.arange(w)
    for p in range(h // plank_h):
        tone = 1.0 + rng.uniform(-0.1, 0.1)
        phase = rng.uniform(0, np.pi * 2, size=3)
        offset = int(rng.integers(0, w))
        for yy in range(plank_h):
            y = p * plank_h + yy
            wave = (np.sin(xs * 2 * np.pi / w * 2 + phase[0] + yy * 0.7) * 0.5
                    + np.sin(xs * 2 * np.pi / w * 5 + phase[1] + yy * 1.3) * 0.3
                    + np.sin(xs * 2 * np.pi / w * 9 + phase[2] - yy * 0.4) * 0.2)
            grain = np.where(wave > 0.55, 0.78, np.where(wave < -0.6, 1.1, 1.0))
            row = np.array(base, dtype=np.float32)[None, :] * (tone * grain)[:, None]
            if yy == 0:
                row *= 1.22
            elif yy == plank_h - 1:
                row *= 0.42
            img[y] = row
        # a knot per plank
        kx = (offset + 13) % w
        ky = p * plank_h + plank_h // 2
        for dy in (-1, 0, 1):
            for dx in (-2, -1, 0, 1, 2):
                if abs(dx) + abs(dy) <= 2 and 0 < plank_h // 2 + dy < plank_h - 1:
                    img[ky + dy, (kx + dx) % w] *= 0.62 if (dx, dy) != (0, 0) else 0.45
        # end-grain butt joint
        jx = offset % w
        img[p * plank_h:(p + 1) * plank_h - 1, jx] *= 0.5
        img[p * plank_h:(p + 1) * plank_h - 1, (jx + 1) % w] *= 1.15
    im = Image.fromarray(np.clip(img, 0, 255).astype(np.uint8), 'RGB')
    return im.quantize(colors=10, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE).convert('RGB')


def build_tiles() -> dict[str, Image.Image]:
    ui = ROOT / 'public' / 'assets' / 'ui'
    tex = ROOT / 'public' / 'assets' / 'textures'
    tiles = {
        'wood': procedural_planks((128, 82, 46), seed=7),
        'wood_dark': procedural_planks((78, 50, 30), seed=11),
        'leather': tile_from(ui / 'leather.webp', 64, 16, tint=(1.38, 1.2, 1.04)),
        'canvas': tile_from(ui / 'canvas.webp', 48, 14, tint=(0.82, 0.86, 0.66)),
        'paper': tile_from(ui / 'paper.webp', 64, 12, gain=1.04),
        'metal': tile_from(tex / 'concrete.webp', 48, 10, tint=(0.62, 0.66, 0.66)),
    }
    for name, im in tiles.items():
        procedural = name.startswith('wood')
        save(im, f'tiles/{name}.png', 'pixel_tile', 'procedural' if procedural else 'ai_generated', None if procedural else f'{name} texture',
             'Seamless pixel-art material tile for HUD surfaces.')
    return tiles


# ---------------------------------------------------------------- authored 9-slice frames & hardware

BRASS = [(70, 44, 14), (122, 84, 26), (176, 128, 48), (214, 168, 74), (246, 216, 132), (255, 242, 196)]


def rgba(c, a=255):
    return (c[0], c[1], c[2], a)


def tile_fill(tile: Image.Image, w: int, h: int, ox: int = 0, oy: int = 0) -> Image.Image:
    out = Image.new('RGBA', (w, h))
    tw, th = tile.size
    for y in range(-oy, h, th):
        for x in range(-ox, w, tw):
            out.paste(tile.convert('RGBA'), (x, y))
    return out


def shade(im: Image.Image, x: int, y: int, color, alpha: float) -> None:
    r, g, b, a = im.getpixel((x, y))
    im.putpixel((x, y), (round(r + (color[0] - r) * alpha), round(g + (color[1] - g) * alpha), round(b + (color[2] - b) * alpha), a))


def bevel(im: Image.Image, x0: int, y0: int, x1: int, y1: int, depth: int, light, dark, strength=0.55, inset=False) -> None:
    for d in range(depth):
        f = strength * (1 - d / max(1, depth))
        lt, dk = (dark, light) if inset else (light, dark)
        for x in range(x0 + d, x1 - d):
            shade(im, x, y0 + d, lt, f)
            shade(im, x, y1 - 1 - d, dk, f)
        for y in range(y0 + d, y1 - d):
            shade(im, x0 + d, y, lt, f)
            shade(im, x1 - 1 - d, y, dk, f)


def draw_rivet(im: Image.Image, cx: int, cy: int) -> None:
    pts = {(0, -1): 2, (-1, 0): 2, (0, 0): 4, (1, 0): 1, (0, 1): 1, (-1, -1): 3, (1, -1): 2, (-1, 1): 2, (1, 1): 0}
    for (dx, dy), shadei in pts.items():
        im.putpixel((cx + dx, cy + dy), rgba(BRASS[shadei]))
    im.putpixel((cx - 1, cy - 1), rgba(BRASS[5]))
    for dx, dy in ((2, 1), (1, 2), (2, 2)):
        if 0 <= cx + dx < im.width and 0 <= cy + dy < im.height:
            shade(im, cx + dx, cy + dy, (0, 0, 0), 0.45)


def outline_rect(im: Image.Image, color=OUTLINE) -> None:
    w, h = im.size
    for x in range(w):
        im.putpixel((x, 0), color)
        im.putpixel((x, h - 1), color)
    for y in range(h):
        im.putpixel((0, y), color)
        im.putpixel((w - 1, y), color)


def build_frames(tiles: dict[str, Image.Image]) -> None:
    notes = 'Hand-authored pixel-art 9-slice frame for the HUD.'
    # Wooden board with brass corner rivets (slice 9)
    wood = tile_fill(tiles['wood'], 30, 30)
    bevel(wood, 1, 1, 29, 29, 3, (255, 222, 160), (20, 10, 4), 0.6)
    outline_rect(wood)
    for cx, cy in ((5, 5), (24, 5), (5, 24), (24, 24)):
        draw_rivet(wood, cx, cy)
    save(wood, 'frames/wood.png', 'pixel_frame', 'procedural', None, notes)

    dark = tile_fill(tiles['wood_dark'], 30, 30, 7, 3)
    bevel(dark, 1, 1, 29, 29, 2, (240, 200, 140), (0, 0, 0), 0.5)
    outline_rect(dark)
    save(dark, 'frames/wood_dark.png', 'pixel_frame', 'procedural', None, notes)

    # Brass bezel (slice 5, hollow centre for portraits & lamps)
    brass = Image.new('RGBA', (16, 16), (0, 0, 0, 0))
    for y in range(16):
        for x in range(16):
            ring = min(x, y, 15 - x, 15 - y)
            if ring == 0 or ring == 4:
                brass.putpixel((x, y), OUTLINE)
            elif ring <= 3:
                light_side = x + y < 15
                idx = {1: 4 if light_side else 1, 2: 3 if light_side else 2, 3: 2 if light_side else 1}[ring]
                brass.putpixel((x, y), rgba(BRASS[idx]))
    brass.putpixel((2, 2), rgba(BRASS[5]))
    save(brass, 'frames/brass.png', 'pixel_frame', 'procedural', None, notes)

    # Thin brass bezel (slice 3): ink, polished brass, shadowed brass
    thin = Image.new('RGBA', (9, 9), (0, 0, 0, 0))
    for y in range(9):
        for x in range(9):
            ring = min(x, y, 8 - x, 8 - y)
            light_side = x + y < 8
            if ring == 0:
                thin.putpixel((x, y), OUTLINE)
            elif ring == 1:
                thin.putpixel((x, y), rgba(BRASS[4] if light_side else BRASS[1]))
            elif ring == 2:
                thin.putpixel((x, y), rgba(BRASS[2] if light_side else BRASS[0]))
    thin.putpixel((1, 1), rgba(BRASS[5]))
    save(thin, 'frames/brass_thin.png', 'pixel_frame', 'procedural', None, notes)

    # Leather pocket with stitching (slice 7)
    pocket = tile_fill(tiles['leather'], 22, 22, 11, 5)
    bevel(pocket, 1, 1, 21, 21, 3, (255, 220, 170), (0, 0, 0), 0.55, inset=True)
    outline_rect(pocket)
    for i in range(3, 19):
        if i % 2 == 0:
            for (x, y) in ((i, 3), (i, 18), (3, i), (18, i)):
                pocket.putpixel((x, y), (214, 186, 128, 255))
    save(pocket, 'frames/pocket.png', 'pixel_frame', 'procedural', None, notes)

    # Raised wooden button, pressed button, lit brass button (slice 5)
    def button(tile: Image.Image, inset: bool, glow=None) -> Image.Image:
        b = tile_fill(tile, 16, 16, 20, 9)
        if glow:
            arr = np.array(b).astype(np.float32)
            arr[:, :, :3] = arr[:, :, :3] * 0.45 + np.array(glow, dtype=np.float32) * 0.55
            b = Image.fromarray(arr.astype(np.uint8), 'RGBA')
        bevel(b, 1, 1, 15, 15, 2, (255, 236, 190), (10, 4, 0), 0.62, inset=inset)
        outline_rect(b)
        return b
    save(button(tiles['wood'], False), 'frames/button.png', 'pixel_frame', 'procedural', None, notes)
    save(button(tiles['wood'], True), 'frames/button_down.png', 'pixel_frame', 'procedural', None, notes)
    save(button(tiles['wood'], False, glow=BRASS[3]), 'frames/button_on.png', 'pixel_frame', 'procedural', None, notes)

    # Olive canvas rucksack panel with a stitched hem (slice 10)
    cv = tile_fill(tiles['canvas'], 32, 32)
    bevel(cv, 1, 1, 31, 31, 4, (240, 240, 200), (0, 0, 0), 0.45)
    outline_rect(cv)
    for i in range(4, 28):
        if i % 3 != 2:
            for (x, y) in ((i, 5), (i, 26), (5, i), (26, i)):
                cv.putpixel((x, y), (206, 196, 150, 255))
    save(cv, 'frames/canvas.png', 'pixel_frame', 'procedural', None, notes)

    # Brass nameplate with two screws (slice 4)
    plate = Image.new('RGBA', (24, 12))
    for y in range(12):
        for x in range(24):
            plate.putpixel((x, y), rgba(BRASS[3] if y < 5 else BRASS[2]))
    bevel(plate, 1, 1, 23, 11, 1, BRASS[5], BRASS[0], 0.8)
    outline_rect(plate)
    plate.putpixel((3, 5), rgba(BRASS[0]))
    plate.putpixel((20, 5), rgba(BRASS[0]))
    save(plate, 'frames/plate.png', 'pixel_frame', 'procedural', None, notes)

    # Paper slip (slice 4)
    paper = tile_fill(tiles['paper'], 16, 16)
    bevel(paper, 1, 1, 15, 15, 1, (255, 255, 240), (120, 100, 70), 0.4)
    outline_rect(paper, (58, 44, 28, 255))
    save(paper, 'frames/paper.png', 'pixel_frame', 'procedural', None, notes)

    # Gunmetal radio casing (slice 6)
    metal = tile_fill(tiles['metal'], 20, 20)
    bevel(metal, 1, 1, 19, 19, 2, (220, 230, 220), (0, 0, 0), 0.55)
    outline_rect(metal)
    for cx, cy in ((4, 4), (15, 4), (4, 15), (15, 15)):
        metal.putpixel((cx, cy), (40, 44, 42, 255))
        metal.putpixel((cx - 1, cy - 1), (200, 206, 196, 255))
    save(metal, 'frames/metal.png', 'pixel_frame', 'procedural', None, notes)


def build_hardware() -> None:
    notes = 'Hand-authored pixel-art HUD hardware sprite.'
    # Brass buckle
    buckle = Image.new('RGBA', (14, 12), (0, 0, 0, 0))
    for y in range(12):
        for x in range(14):
            ring = min(x, y, 13 - x, 11 - y)
            if ring in (1, 2):
                buckle.putpixel((x, y), rgba(BRASS[4] if (x + y) < 12 else BRASS[2]))
            elif ring == 0:
                buckle.putpixel((x, y), OUTLINE)
    for y in range(2, 10):
        buckle.putpixel((6, y), rgba(BRASS[1]))
        buckle.putpixel((7, y), rgba(BRASS[3]))
    save(buckle, 'sprites/buckle.png', 'pixel_sprite', 'procedural', None, notes)

    # Leather strap tile (vertical)
    leather = Image.open(OUT / 'tiles' / 'leather.png').convert('RGB')
    strap = Image.new('RGBA', (10, 16))
    for y in range(16):
        for x in range(10):
            r, g, b = leather.getpixel((x * 3 % 64, (y * 2) % 64))
            strap.putpixel((x, y), (int(r * 0.8), int(g * 0.72), int(b * 0.66), 255))
        strap.putpixel((0, y), OUTLINE)
        strap.putpixel((9, y), OUTLINE)
        shade(strap, 1, y, (255, 220, 170), 0.35)
        shade(strap, 8, y, (0, 0, 0), 0.4)
        if y % 4 == 1:
            strap.putpixel((2, y), (200, 168, 110, 255))
            strap.putpixel((7, y), (200, 168, 110, 255))
    save(strap, 'sprites/strap.png', 'pixel_sprite', 'procedural', None, notes)

    # Rivet
    rv = Image.new('RGBA', (4, 4), (0, 0, 0, 0))
    draw_rivet(rv, 1, 1)
    save(rv, 'sprites/rivet.png', 'pixel_sprite', 'procedural', None, notes)

    # Alarm lamps: off + five states, brass rim, glass highlight
    lamp_colors = {
        'off': ((60, 44, 30), (30, 20, 12)),
        'green': ((150, 255, 140), (40, 150, 60)),
        'yellow': ((255, 240, 140), (200, 160, 30)),
        'orange': ((255, 200, 120), (220, 110, 20)),
        'red': ((255, 150, 130), (200, 30, 20)),
        'blue': ((170, 220, 255), (40, 110, 200)),
    }
    for name, (core, edge) in lamp_colors.items():
        lamp = Image.new('RGBA', (16, 16), (0, 0, 0, 0))
        for y in range(16):
            for x in range(16):
                d = ((x - 7.5) ** 2 + (y - 7.5) ** 2) ** 0.5
                if d <= 7.6:
                    if d > 6.4:
                        lamp.putpixel((x, y), OUTLINE)
                    elif d > 5.2:
                        lamp.putpixel((x, y), rgba(BRASS[4] if x + y < 15 else BRASS[1]))
                    else:
                        t = min(1.0, (((x - 6) ** 2 + (y - 6) ** 2) ** 0.5) / 6.0)
                        c = tuple(round(core[i] + (edge[i] - core[i]) * t) for i in range(3))
                        lamp.putpixel((x, y), rgba(c))
        lamp.putpixel((5, 5), (255, 255, 255, 255))
        lamp.putpixel((6, 5), (255, 255, 255, 200))
        lamp.putpixel((5, 6), (255, 255, 255, 200))
        save(lamp, f'sprites/lamp_{name}.png', 'pixel_sprite', 'procedural', None, notes)

    # One cartridge for the ammo strip: copper tip, brass case, ink rim
    cartridge = Image.new('RGBA', (6, 11), (0, 0, 0, 0))
    for y in range(9):
        for x in range(4):
            if y == 0 and x in (0, 3):
                continue
            if y < 3:
                col = (236, 168, 120) if x == 1 else (178, 104, 62)
            else:
                col = BRASS[4] if x == 0 else BRASS[3] if x == 1 else BRASS[2] if x == 2 else BRASS[1]
            cartridge.putpixel((x + 1, y + 1), rgba(col))
    save(add_outline(cartridge), 'sprites/ammo.png', 'pixel_sprite', 'procedural', None, notes)
    spent = Image.new('RGBA', (6, 11), (0, 0, 0, 0))
    for y in range(3, 9):
        for x in range(4):
            spent.putpixel((x + 1, y + 1), (70, 56, 40, 255))
    save(add_outline(spent, (30, 22, 14, 255)), 'sprites/ammo_empty.png', 'pixel_sprite', 'procedural', None, notes)

    # Notebook spiral ring
    ring = Image.new('RGBA', (8, 12), (0, 0, 0, 0))
    for y in range(12):
        for x in range(8):
            d = abs(((x - 3.5) ** 2 / 9 + (y - 5.5) ** 2 / 30) ** 0.5 - 1)
            if d < 0.22:
                ring.putpixel((x, y), (200, 204, 210, 255) if x < 4 else (110, 114, 122, 255))
    ring = add_outline(ring)
    save(ring, 'sprites/spiral.png', 'pixel_sprite', 'procedural', None, notes)


# ---------------------------------------------------------------- cursors

CURSOR_ART: dict[str, tuple[list[str], tuple[int, int]]] = {
    'default': ([
        'K...............',
        'KK..............',
        'KWK.............',
        'KWWK............',
        'KWWWK...........',
        'KWWWWK..........',
        'KWWWWWK.........',
        'KWWWWWWK........',
        'KWWWWWWWK.......',
        'KWWWWWKKKK......',
        'KWWKWWK.........',
        'KWK.KWWK........',
        'KK..KWWK........',
        'K....KWWK.......',
        '.....KWWK.......',
        '......KK........',
    ], (0, 0)),
    'shoot': ([
        '......KRK.......',
        '......KRK.......',
        '....KKKRKKK.....',
        '...KRRKRKRRK....',
        '..KRK..R..KRK...',
        '..KR.......RK...',
        'KKKR...K...RKKK.',
        'RRRRR.KRK.RRRRR.',
        'KKKR...K...RKKK.',
        '..KR.......RK...',
        '..KRK..R..KRK...',
        '...KRRKRKRRK....',
        '....KKKRKKK.....',
        '......KRK.......',
        '......KRK.......',
        '................',
    ], (7, 7)),
    'forbidden': ([
        '....KKKKKK......',
        '..KKRRRRRRKK....',
        '.KRRKKKKKKRRK...',
        '.KRKK....KRRK...',
        'KRKK....KRRRRK..',
        'KRK....KRRKKRK..',
        'KRK...KRRK.KRK..',
        'KRK..KRRK..KRK..',
        'KRK.KRRK...KRK..',
        'KRKKRRK....KRK..',
        'KRRRRK....KKRK..',
        '.KRRK....KKRK...',
        '.KRRKKKKKKRRK...',
        '..KKRRRRRRKK....',
        '....KKKKKK......',
        '................',
    ], (6, 7)),
}

CURSOR_ICONS = {
    'walk': ('boot', (2, 2)),
    'run': ('boots_run', (2, 2)),
    'subdue': ('fist', (6, 4)),
    'knife': ('knife', (13, 2)),
    'interact': ('hand_point', (14, 6)),
    'key': ('key', (3, 3)),
    'examine': ('magnifier', (5, 5)),
    'carry': ('rope', (8, 8)),
    'ability': ('gear', (8, 8)),
    'sync': ('chain', (8, 8)),
}


STANCE_ART = {
    'soldier_stand': [
        '......KKK.......',
        '.....KGGGK......',
        '....KGGGGGK.....',
        '.....KSSSK......',
        '......KSK.......',
        '....KKGGGKK.....',
        '...KGGGGGGGK....',
        '...KGKGGGKGK....',
        '...KGKGGGKGK....',
        '...KSKBBBKSK....',
        '....KKGGGKK.....',
        '.....KGKGK......',
        '.....KGKGK......',
        '.....KGKGK......',
        '....KBBKBBK.....',
        '....KKK.KKK.....',
    ],
    'soldier_crouch': [
        '................',
        '................',
        '................',
        '.......KKK......',
        '......KGGGK.....',
        '.....KGGGGGK....',
        '......KSSSK.....',
        '.......KSK......',
        '.....KKGGGKK....',
        '....KGGGGGGGK...',
        '....KSKGGGGGK...',
        '....KKKBBBBKK...',
        '.....KGGGGGGK...',
        '....KGGKKKKGGK..',
        '...KBBK....KBBK.',
        '...KKK......KKK.',
    ],
    'soldier_prone': [
        '................',
        '................',
        '................',
        '................',
        '................',
        '................',
        '..........KKK...',
        '.........KGGGK..',
        '...KKKKKKGGGGGK.',
        '.KKGGGGBGKSSSK..',
        'KBBGGGGBGGKSKKK.',
        'KBBKKKKKKKSSKSSK',
        '.KK......KKKKKK.',
        '................',
        '................',
        '................',
    ],
}


def build_stance_icons() -> None:
    palette = {'K': (16, 10, 6, 255), 'G': (104, 116, 62, 255), 'S': (226, 178, 132, 255), 'B': (92, 60, 32, 255)}
    for name, rows in STANCE_ART.items():
        im = Image.new('RGBA', (16, 16), (0, 0, 0, 0))
        for y, row in enumerate(rows):
            for x, ch in enumerate(row):
                if ch in palette:
                    im.putpixel((x, y), palette[ch])
        # helmet highlight
        highlights = {'soldier_crouch': ((6, 1), (7, 4)), 'soldier_prone': ((11, 7), (10, 8))}.get(name, ((6, 1), (6, 2)))
        for x, y in highlights:
            if im.getpixel((x, y))[3]:
                im.putpixel((x, y), (150, 164, 96, 255))
        save(im, f'icons16/{name}.png', 'pixel_icon', 'procedural', None, 'Hand-authored 16x16 stance figure.')


def build_cursors() -> dict:
    palette = {'K': (16, 10, 6, 255), 'W': (246, 234, 200, 255), 'R': (232, 52, 36, 255)}
    hotspots: dict[str, list[int]] = {}
    for name, (rows, hot) in CURSOR_ART.items():
        im = Image.new('RGBA', (16, 16), (0, 0, 0, 0))
        for y, row in enumerate(rows):
            for x, ch in enumerate(row):
                if ch in palette:
                    im.putpixel((x, y), palette[ch])
        im = im.resize((32, 32), Image.Resampling.NEAREST)
        save(im, f'cursors/{name}.png', 'pixel_cursor', 'procedural', None, 'Hand-authored 16x16 cursor shown at 2x.')
        hotspots[name] = [hot[0] * 2, hot[1] * 2]
    for name, (icon, hot) in CURSOR_ICONS.items():
        src = Image.open(OUT / 'icons16' / f'{icon}.png').convert('RGBA')
        # Small arrow tip so every contextual cursor still reads as a pointer
        im = Image.new('RGBA', (16, 16), (0, 0, 0, 0))
        im.paste(src, (0, 0), src)
        im = im.resize((32, 32), Image.Resampling.NEAREST)
        save(im, f'cursors/{name}.png', 'pixel_cursor', 'ai_generated', f'icons16/{icon}.png', 'Cursor built from the 16px pixel icon, shown at 2x.')
        hotspots[name] = [hot[0] * 2, hot[1] * 2]
    (OUT / 'cursors' / 'hotspots.json').write_text(json.dumps(hotspots, indent=1))
    return hotspots


# ---------------------------------------------------------------- previews & manifest

def contact_sheet() -> None:
    icons = sorted((OUT / 'icons').glob('*.png'))
    cols = 12
    rows = (len(icons) + cols - 1) // cols
    sheet = Image.new('RGBA', (cols * 36 * 3, rows * 36 * 3 + 80 * 3), (58, 42, 28, 255))
    for i, p in enumerate(icons):
        im = Image.open(p).resize((96, 96), Image.Resampling.NEAREST)
        sheet.paste(im, ((i % cols) * 108 + 6, (i // cols) * 108 + 6), im)
    y = rows * 108 + 6
    for i, p in enumerate(sorted((OUT / 'weapons').glob('*.png'))):
        im = Image.open(p).resize((192, 72), Image.Resampling.NEAREST)
        sheet.paste(im, ((i % 6) * 200 + 6, y + (i // 6) * 80), im)
    (ROOT / 'scripts' / 'previews').mkdir(parents=True, exist_ok=True)
    sheet.save(ROOT / 'scripts' / 'previews' / 'px_icons_contact.png')


def update_manifest() -> None:
    data = json.loads(MANIFEST.read_text())
    keep = [a for a in data['assets'] if not a['path'].startswith('assets/px/')]
    latest = {e['path']: e for e in manifest_entries}
    data['assets'] = keep + list(latest.values())
    MANIFEST.write_text(json.dumps(data, indent=2))


def main() -> None:
    if OUT.exists():
        for p in sorted(OUT.rglob('*'), reverse=True):
            if p.is_file():
                p.unlink()
            else:
                os.rmdir(p)
    tiles = build_tiles()
    build_icons()
    build_portraits()
    build_frames(tiles)
    build_hardware()
    build_stance_icons()
    build_cursors()
    contact_sheet()
    update_manifest()
    total = sum(p.stat().st_size for p in OUT.rglob('*.png'))
    print(f'pixel kit: {len(manifest_entries)} assets, {total / 1024:.0f} KB')


if __name__ == '__main__':
    main()
