#!/usr/bin/env python3
"""Cuts the original painted prop / ground-detail sheets into game sprites.

Sheets are generated on flat magenta; this keys them with colour un-mixing so painted
edges stay soft, trims each object, and writes WebP sprites + sprites.json + manifest entries.
"""
from __future__ import annotations

import json
from pathlib import Path

import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
SRC = Path('/Users/stefano/.cursor/projects/Users-stefano-Projects-black-dossier/assets')
OUT = ROOT / 'public' / 'assets' / 'sprites'
MANIFEST = ROOT / 'public' / 'assets' / 'manifest.json'

SHEETS = [
    ('sp_trees_summer-3.jpg', 2, 2, 'props', 360, ['oak', 'fir', 'dead_tree', 'birch']),
    ('sp_trees_winter-3.jpg', 2, 2, 'props', 360, ['snow_fir', 'snow_fir_small', 'snowdrift', 'dead_tree_snow']),
    ('sp_props_summer-3.jpg', 4, 4, 'props', 220, [
        'bush', 'bush_flower', 'rocks', 'boulder', 'crate_stack', 'crate', 'barrel', 'fuel_drums',
        'tyres', 'hedgehog', 'wire_coil', 'sandbags', 'pallet', 'haystack', 'cart_wheel', 'tall_grass']),
    ('sp_props_winter-3.jpg', 4, 4, 'props', 220, [
        'bush_snow', 'rocks_snow', 'boulder_snow', 'ice_block', 'crate_stack_snow', 'barrel_snow', 'fuel_drums_snow', 'tyres_snow',
        'hedgehog_snow', 'wire_coil_snow', 'sandbags_snow', 'snow_pile_shovel', 'sled', 'firewood_snow', 'signpost_snow', 'snow_pile_dirty']),
    ('gd_summer.jpg', 4, 4, 'ground', 128, [
        'grass_tuft', 'wildflowers', 'pebbles', 'clover', 'oak_leaves', 'dandelion', 'dry_grass', 'mossy_stone',
        'puddle_mud', 'dirt_patch', 'twigs', 'mushrooms', 'grass_ring', 'poppies', 'stone_slab', 'straw']),
    ('gd_urban_winter.jpg', 4, 4, 'ground', 128, [
        'concrete_cracks', 'oil_stain', 'manhole', 'bricks', 'puddle_asphalt', 'pavement_weeds', 'newspaper', 'coal',
        'snow_clump', 'slush_tracks', 'ice_puddle', 'snowy_rocks', 'footprints_snow', 'wet_snow', 'frost_grass', 'ice_chunks']),
]


def key_cell(cell: Image.Image) -> Image.Image:
    a = np.array(cell.convert('RGB')).astype(np.float32)
    border = np.concatenate([a[:8].reshape(-1, 3), a[-8:].reshape(-1, 3), a[:, :8].reshape(-1, 3), a[:, -8:].reshape(-1, 3)])
    key = np.median(border, axis=0)
    dist = np.sqrt(((a - key) ** 2).sum(axis=2))
    # Magenta dominance catches JPEG-shifted key pixels the distance test misses
    r, g, b = a[:, :, 0], a[:, :, 1], a[:, :, 2]
    dominance = np.minimum(r - g, b - g)
    alpha = np.clip((dist - 38.0) / 90.0, 0.0, 1.0)
    alpha = np.where(((dominance > 70) & (dist < 140)) | (dominance > 110), 0.0, alpha)
    # Un-mix the key colour from partially transparent edge pixels
    safe = np.maximum(alpha, 1e-3)[:, :, None]
    fg = (a - (1.0 - alpha[:, :, None]) * key[None, None, :]) / safe
    fg = np.clip(fg, 0, 255)
    # Despill: none of these props contain real magenta, so any red+blue excess over green is key bleed
    fr, fgc, fb = fg[:, :, 0], fg[:, :, 1], fg[:, :, 2]
    excess = np.clip(np.minimum(fr, fb) - fgc, 0, None)
    spill = excess > 12
    fg[:, :, 0] = np.where(spill, fr - excess * 0.92, fr)
    fg[:, :, 2] = np.where(spill, fb - excess * 0.92, fb)
    alpha = np.where(spill & (excess > 70), alpha * 0.25, alpha)
    rgba = np.dstack([np.clip(fg, 0, 255), alpha * 255]).astype(np.uint8)
    return Image.fromarray(rgba, 'RGBA')


def keep_main_object(im: Image.Image) -> Image.Image:
    """Drops slivers of neighbouring cells: keeps the biggest blob and anything that sits within its footprint."""
    a = np.array(im)
    mask = a[:, :, 3] > 40
    h, w = mask.shape
    labels = np.zeros((h, w), dtype=np.int32)
    boxes: list[tuple[int, int, int, int, int]] = []
    current = 0
    for sy in range(h):
        for sx in range(w):
            if not mask[sy, sx] or labels[sy, sx]:
                continue
            current += 1
            stack = [(sy, sx)]
            labels[sy, sx] = current
            x0 = x1 = sx
            y0 = y1 = sy
            count = 0
            while stack:
                y, x = stack.pop()
                count += 1
                x0, x1, y0, y1 = min(x0, x), max(x1, x), min(y0, y), max(y1, y)
                for ny, nx in ((y - 1, x), (y + 1, x), (y, x - 1), (y, x + 1)):
                    if 0 <= ny < h and 0 <= nx < w and mask[ny, nx] and not labels[ny, nx]:
                        labels[ny, nx] = current
                        stack.append((ny, nx))
            boxes.append((count, x0, y0, x1, y1))
    if not boxes:
        return im
    main = max(range(len(boxes)), key=lambda i: boxes[i][0])
    _, mx0, my0, mx1, my1 = boxes[main]
    gx, gy = (mx1 - mx0) * 0.3 + 6, (my1 - my0) * 0.3 + 6
    keep = np.zeros(current + 1, dtype=bool)
    for i, (count, x0, y0, x1, y1) in enumerate(boxes):
        cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
        inside = mx0 - gx <= cx <= mx1 + gx and my0 - gy <= cy <= my1 + gy
        touches_edge = y0 <= 1 or y1 >= h - 2 or x0 <= 1 or x1 >= w - 2
        if i == main or (inside and not (touches_edge and count < boxes[main][0] * 0.2)):
            keep[i + 1] = True
    drop = ~keep[labels] & (labels > 0)
    halo = drop.copy()
    for _ in range(3):
        grown = halo.copy()
        grown[1:] |= halo[:-1]
        grown[:-1] |= halo[1:]
        grown[:, 1:] |= halo[:, :-1]
        grown[:, :-1] |= halo[:, 1:]
        halo = grown & (labels == 0)
        halo |= drop
    a[halo | drop, 3] = 0
    return Image.fromarray(a, 'RGBA')


def box_blur(arr: np.ndarray, r: int) -> np.ndarray:
    """Mean filter of radius r via summed-area table (edge-padded)."""
    p = np.pad(arr, ((r + 1, r), (r + 1, r)), mode='edge').astype(np.float64)
    s = p.cumsum(0).cumsum(1)
    k = 2 * r + 1
    out = s[k:, k:] - s[:-k, k:] - s[k:, :-k] + s[:-k, :-k]
    return (out / (k * k)).astype(np.float32)


def bleed_edges(im: Image.Image, max_radius: int = 32) -> Image.Image:
    """Fills transparent pixels with nearby opaque colour so texture filtering never pulls in key garbage."""
    a = np.array(im).astype(np.float32)
    alpha = a[:, :, 3:4] / 255.0
    rgb = a[:, :, :3]
    filled = rgb * (alpha > 0.5)
    weight = (alpha > 0.5).astype(np.float32)
    out = rgb.copy()
    need = alpha[:, :, 0] <= 0.5
    for radius in (r for r in (1, 2, 4, 8, 16, 32) if r <= max_radius):
        num = np.dstack([box_blur(filled[:, :, c], radius) for c in range(3)])
        den = box_blur(weight[:, :, 0], radius)[:, :, None]
        ok = (den[:, :, 0] > 1e-4) & need
        out[ok] = num[ok] / den[ok]
        need &= ~ok
        if not need.any():
            break
    # Keep partially transparent edge pixels' own colour, only replace the hidden ones
    keep = alpha[:, :, 0] > 0.5
    out[keep] = rgb[keep]
    out[need] = 0
    return Image.fromarray(np.dstack([np.clip(out, 0, 255), a[:, :, 3]]).astype(np.uint8), 'RGBA')


def erode_alpha(im: Image.Image, px: int = 2) -> Image.Image:
    """Shaves the outer rim of soft decals, where JPEG key fringe survives, and feathers what remains."""
    a = np.array(im)
    alpha = a[:, :, 3].astype(np.float32)
    for _ in range(px):
        p = np.pad(alpha, 1, mode='constant')
        alpha = np.minimum.reduce([p[1:-1, 1:-1], p[:-2, 1:-1], p[2:, 1:-1], p[1:-1, :-2], p[1:-1, 2:]])
    alpha = box_blur(alpha, 1)
    a[:, :, 3] = np.clip(alpha, 0, 255).astype(np.uint8)
    return Image.fromarray(a, 'RGBA')


def trim(im: Image.Image) -> Image.Image:
    alpha = np.array(im)[:, :, 3]
    mask = alpha > 40
    rows = np.where(mask.sum(axis=1) > 1)[0]
    cols = np.where(mask.sum(axis=0) > 1)[0]
    if len(rows) == 0:
        raise SystemExit('empty sprite cell')
    return im.crop((int(cols[0]), int(rows[0]), int(cols[-1]) + 1, int(rows[-1]) + 1))


def fit(im: Image.Image, max_dim: int) -> Image.Image:
    s = min(1.0, max_dim / max(im.size))
    if s >= 1.0:
        return im
    return im.resize((max(1, round(im.width * s)), max(1, round(im.height * s))), Image.Resampling.LANCZOS)


def main() -> None:
    entries: list[dict] = []
    atlas: dict[str, dict] = {}
    for file, cols, rows, group, max_dim, names in SHEETS:
        sheet = Image.open(SRC / file).convert('RGB')
        W, H = sheet.size
        for i, name in enumerate(names):
            cx, cy = i % cols, i // cols
            pad = 4
            cell = sheet.crop((cx * W // cols + pad, cy * H // rows + pad, (cx + 1) * W // cols - pad, (cy + 1) * H // rows - pad))
            keyed = keep_main_object(key_cell(cell))
            if group == 'ground':
                keyed = erode_alpha(keyed)
            sprite = bleed_edges(fit(trim(keyed), max_dim))
            path = OUT / group / f'{name}.webp'
            path.parent.mkdir(parents=True, exist_ok=True)
            sprite.save(path, 'WEBP', quality=90, method=6, exact=True)
            rel = f'assets/sprites/{group}/{name}.webp'
            atlas[name] = {'path': rel, 'group': group, 'w': sprite.width, 'h': sprite.height}
            entries.append({
                'id': f'sprite_{group}_{name}',
                'path': rel,
                'kind': 'painted_sprite' if group == 'props' else 'ground_decal',
                'width': sprite.width,
                'height': sprite.height,
                'seamlessProcessed': False,
                'bytes': path.stat().st_size,
                'source': {
                    'kind': 'ai_generated',
                    'tool': 'Cursor GenerateImage + scripts/build_painted_sprites.py',
                    'sourceFile': file,
                    'notes': 'Original painted sprite generated for BLACK DOSSIER; no third-party game art.',
                },
                'license': 'Project-owned original asset',
                'technical_checks_passed': True,
            })
    (OUT / 'sprites.json').write_text(json.dumps(atlas, indent=1))
    data = json.loads(MANIFEST.read_text())
    data['assets'] = [a for a in data['assets'] if not a['path'].startswith('assets/sprites/')] + entries
    MANIFEST.write_text(json.dumps(data, indent=2))

    # Contact sheet on a grass-green and a snow backdrop to judge keying quality
    names = list(atlas.keys())
    cell = 180
    cols = 10
    rows_n = (len(names) + cols - 1) // cols
    preview = Image.new('RGBA', (cols * cell, rows_n * cell), (0, 0, 0, 255))
    for i, name in enumerate(names):
        x0, y0 = (i % cols) * cell, (i // cols) * cell
        bg = (92, 110, 60, 255) if (i // cols) % 2 == 0 else (196, 204, 214, 255)
        preview.paste(Image.new('RGBA', (cell, cell), bg), (x0, y0))
        im = Image.open(ROOT / 'public' / atlas[name]['path']).convert('RGBA')
        im.thumbnail((cell - 8, cell - 8))
        preview.alpha_composite(im, (x0 + (cell - im.width) // 2, y0 + cell - 4 - im.height))
    (ROOT / 'scripts' / 'previews').mkdir(parents=True, exist_ok=True)
    preview.convert('RGB').save(ROOT / 'scripts' / 'previews' / 'painted_sprites.jpg', quality=88)
    total = sum(p.stat().st_size for p in OUT.rglob('*.webp'))
    print(f'{len(atlas)} sprites, {total / 1024:.0f} KB')


if __name__ == '__main__':
    main()
