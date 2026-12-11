#!/usr/bin/env python3
"""Cuts the original generated character sprite sheets into fixed-cell game atlases.

Sheet layout (6x6 on magenta): rows 0-4 are facings (toward viewer, down-left, left, up-left, away),
columns are poses (idle, walk A, walk B, aim, prone, kneel); row 5 holds dead (col 0) and knocked out (col 1).
Every frame is scaled by one factor per sheet and pasted so its ground anchor lands on the same cell point.
"""
from __future__ import annotations

import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image

sys.path.insert(0, str(Path(__file__).resolve().parent))
from build_painted_sprites import bleed_edges, key_cell, keep_main_object, trim  # noqa: E402

ROOT = Path(__file__).resolve().parent.parent
SRC = Path('/Users/stefano/.cursor/projects/Users-stefano-Projects-black-dossier/assets')
OUT = ROOT / 'public' / 'assets' / 'sprites' / 'chars'
MANIFEST = ROOT / 'public' / 'assets' / 'manifest.json'

CELL = 96
ANCHOR = (48, 86)
# Lying bodies extend below their ground centre, so they sit higher in the cell
ANCHOR_LYING = (48, 64)
STAND_PX = 64
LYING = {(r, 4) for r in range(5)} | {(5, 0), (5, 1)}

SHEETS: dict[str, str] = {
    'op_green_beret': 'chr_green_beret_t.jpg',
    'op_marine': 'chr_marine.jpg',
    'op_sniper': 'chr_sniper.jpg',
    'op_sapper': 'chr_sapper.jpg',
    'op_spy': 'chr_spy.jpg',
    'op_engineer': 'chr_engineer.jpg',
    'op_radio_operator': 'chr_radio_operator.jpg',
    'op_medic': 'chr_medic.jpg',
    'op_weapons_specialist': 'chr_weapons_specialist.jpg',
    'op_recon': 'chr_recon.jpg',
    'wp_soldier': 'chr_wp_soldier.jpg',
    'wp_officer': 'chr_wp_officer.jpg',
    'wp_elite': 'chr_wp_elite.jpg',
    'wp_sniper': 'chr_wp_sniper.jpg',
    'stasi_agent': 'chr_stasi_agent.jpg',
    'jade_soldier': 'chr_jade_soldier.jpg',
    'jade_officer': 'chr_jade_officer.jpg',
    'jade_elite': 'chr_jade_elite.jpg',
    'jade_sniper': 'chr_jade_sniper.jpg',
    'arctic_soldier': 'chr_arctic_soldier.jpg',
    'arctic_officer': 'chr_arctic_officer.jpg',
    'arctic_elite': 'chr_arctic_elite.jpg',
    'arctic_sniper': 'chr_arctic_sniper.jpg',
    'civilian': 'chr_civilian.jpg',
    'dog': 'chr_dog.jpg',
}

SHEET_OPTS: dict[str, dict] = {
    # Drawn with three walk frames: idle, walk, walk, walk, aim, prone, kneel
    'arctic_soldier': {'cols': 7, 'colmap': [0, 1, 2, 4, 5, 6]},
    # A shepherd stands a bit over half a man's height on screen
    'dog': {'stand_px': 36},
    # Rows where the generator shifted poses one cell left (aim landed in the walk slot, prone in the aim slot)
    'op_engineer': {'rowmaps': {1: [0, 1, 0, 2, 3, 5], 2: [0, 1, 0, 2, 3, 5], 3: [0, 1, 2, 2, 3, 5], 4: [1, 1, 1, 2, 3, 5]}},
    'op_marine': {'rowmaps': {3: [0, 1, 1, 2, 4, 5]}},
}


def ground_anchor(im: Image.Image, lying: bool) -> tuple[float, float]:
    a = np.array(im)[:, :, 3] > 60
    h, w = a.shape
    rows = np.where(a.any(axis=1))[0]
    if len(rows) == 0:
        return w / 2, h
    bottom = rows[-1]
    if lying:
        cols = np.where(a.any(axis=0))[0]
        return (cols[0] + cols[-1]) / 2, bottom - (bottom - rows[0]) * 0.38
    # Upright: centre between the feet, taken from the lowest tenth of the figure
    band = a[max(rows[0], bottom - max(3, (bottom - rows[0]) // 10)) : bottom + 1]
    cols = np.where(band.any(axis=0))[0]
    return (cols[0] + cols[-1]) / 2, bottom + 0.5


def is_lying(im: Image.Image) -> bool:
    return im.width > im.height * 1.15


def patch_lying_frames(name: str, frames: dict[tuple[int, int], Image.Image]) -> None:
    """Lying cells render as ground quads, so a generator slip that drew an upright figure there must be replaced."""
    for r in range(5):
        if is_lying(frames[(r, 4)]):
            continue
        donor = next((d for d in sorted(range(5), key=lambda d: abs(d - r)) if is_lying(frames[(d, 4)])), None)
        if donor is not None:
            frames[(r, 4)] = frames[(donor, 4)]
            print(f'  {name}: prone r{r} borrowed from r{donor}')
    for c, other in ((0, 1), (1, 0)):
        if not is_lying(frames[(5, c)]) and is_lying(frames[(5, other)]):
            frames[(5, c)] = frames[(5, other)].transpose(Image.Transpose.FLIP_LEFT_RIGHT)
            print(f'  {name}: body c{c} borrowed from c{other}')


def cut_sheet(name: str, file: str, opts: dict) -> dict:
    sheet = Image.open(SRC / file).convert('RGB')
    W, H = sheet.size
    cols = opts.get('cols', 6)
    colmap = opts.get('colmap', list(range(6)))
    ch = H / 6
    frames: dict[tuple[int, int], Image.Image] = {}
    for r in range(6):
        # The body row keeps the six-column spacing even when a sheet has extra pose columns
        row_cols = 6 if r == 5 else cols
        cw = W / row_cols
        row_map = opts.get('rowmaps', {}).get(r, colmap)
        for c in range(6):
            if r == 5 and c > 1:
                continue
            src_c = c if r == 5 else row_map[c]
            pad = 2
            cell = sheet.crop((round(src_c * cw) + pad, round(r * ch) + pad, round((src_c + 1) * cw) - pad, round((r + 1) * ch) - pad))
            keyed = keep_main_object(key_cell(cell))
            if (np.array(keyed)[:, :, 3] > 60).sum() < 200:
                raise SystemExit(f'{name}: empty cell r{r} c{c}')
            frames[(r, c)] = trim(keyed)
    patch_lying_frames(name, frames)
    stand_heights = sorted(frames[(r, 0)].height for r in range(5))
    scale = opts.get('stand_px', STAND_PX) / stand_heights[len(stand_heights) // 2]
    atlas = Image.new('RGBA', (CELL * 6, CELL * 6), (0, 0, 0, 0))
    clipped = []
    for (r, c), im in frames.items():
        im = im.resize((max(1, round(im.width * scale)), max(1, round(im.height * scale))), Image.Resampling.LANCZOS)
        lying = (r, c) in LYING
        ax, ay = ground_anchor(im, lying)
        anchor = ANCHOR_LYING if lying else ANCHOR
        x0 = round(c * CELL + anchor[0] - ax)
        y0 = round(r * CELL + anchor[1] - ay)
        cell_box = (c * CELL, r * CELL, (c + 1) * CELL, (r + 1) * CELL)
        if x0 < cell_box[0] or y0 < cell_box[1] or x0 + im.width > cell_box[2] or y0 + im.height > cell_box[3]:
            clipped.append(f'r{r}c{c}')
        tile = Image.new('RGBA', (CELL, CELL), (0, 0, 0, 0))
        tile.paste(im, (x0 - cell_box[0], y0 - cell_box[1]), im)
        atlas.alpha_composite(tile, (cell_box[0], cell_box[1]))
    # Sprites are minified about 2-3x in game, so a few pixels of bleed covers the mip levels actually sampled
    atlas = bleed_edges(atlas, max_radius=4)
    OUT.mkdir(parents=True, exist_ok=True)
    path = OUT / f'{name}.webp'
    # Lossy colour keeps painted sheets small; alpha stays exact so the alpha-test edge is crisp
    atlas.save(path, 'WEBP', quality=92, method=6, exact=True, alpha_quality=100)
    if clipped:
        print(f'  {name}: clipped frames {clipped}')
    return {
        'id': f'char_{name}',
        'path': f'assets/sprites/chars/{name}.webp',
        'kind': 'character_sprite_atlas',
        'width': atlas.width,
        'height': atlas.height,
        'seamlessProcessed': False,
        'bytes': path.stat().st_size,
        'source': {
            'kind': 'ai_generated',
            'tool': 'Cursor GenerateImage + scripts/build_character_sprites.py',
            'sourceFile': file,
            'notes': 'Original character sprite sheet generated for BLACK DOSSIER; no third-party game art.',
        },
        'license': 'Project-owned original asset',
        'technical_checks_passed': not clipped,
    }


def main() -> None:
    only = set(sys.argv[1:])
    entries = []
    for name, file in SHEETS.items():
        if only and name not in only:
            continue
        if not (SRC / file).exists():
            print(f'  missing source for {name}: {file}')
            continue
        entries.append(cut_sheet(name, file, SHEET_OPTS.get(name, {})))
        print(f'{name}: ok')
    data = json.loads(MANIFEST.read_text())
    paths = {e['path'] for e in entries}
    # Drop replaced entries and any atlas whose file no longer exists
    data['assets'] = [
        a
        for a in data['assets']
        if a['path'] not in paths and not (a['path'].startswith('assets/sprites/chars/') and not (ROOT / 'public' / a['path']).exists())
    ] + entries
    MANIFEST.write_text(json.dumps(data, indent=2))
    (OUT / 'index.json').write_text(
        json.dumps(
            {'cell': CELL, 'anchor': list(ANCHOR), 'anchorLying': list(ANCHOR_LYING), 'standPx': STAND_PX, 'sheets': sorted(p.stem for p in OUT.glob('*.webp'))},
            indent=1,
        )
    )

    # Contact sheet over grass for eyeballing direction and anchor consistency
    atlases = sorted(OUT.glob('*.webp'))
    if atlases:
        preview = Image.new('RGBA', (CELL * 6 * min(4, len(atlases)), CELL * 6 * ((len(atlases) + 3) // 4)), (86, 104, 58, 255))
        for i, p in enumerate(atlases):
            im = Image.open(p).convert('RGBA')
            preview.alpha_composite(im, ((i % 4) * CELL * 6, (i // 4) * CELL * 6))
        for x in range(0, preview.width, CELL):
            for y in range(0, preview.height, CELL):
                lying = (y // CELL) % 6 == 5 or (x // CELL) % 6 == 4
                ax, ay = ANCHOR_LYING if lying else ANCHOR
                preview.putpixel((x + ax, y + ay), (255, 0, 0, 255))
        (ROOT / 'scripts' / 'previews').mkdir(parents=True, exist_ok=True)
        preview.convert('RGB').save(ROOT / 'scripts' / 'previews' / 'character_atlases.png')


if __name__ == '__main__':
    main()
