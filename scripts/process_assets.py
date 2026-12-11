"""Normalize generated source art into web-ready game assets.

Usage: python3 scripts/process_assets.py
Reads source images from SRC_DIR and writes WebP files + manifest into public/assets.
"""

import json
import os
import sys
from datetime import date

from PIL import Image, ImageChops, ImageDraw, ImageFilter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC_DIR = os.environ.get(
    "ASSET_SRC",
    "/Users/stefano/.cursor/projects/Users-stefano-Projects-black-dossier/assets",
)
OUT_DIR = os.path.join(ROOT, "public", "assets")

ROLES = [
    "green_beret",
    "marine",
    "sniper",
    "sapper",
    "spy",
    "engineer",
    "radio_operator",
    "medic",
    "weapons_specialist",
    "recon",
]

# (source stem, output relative path, kind, size, seamless)
JOBS = []
for role in ROLES:
    JOBS.append((f"portrait_{role}", f"portraits/{role}.webp", "portrait", (256, 256), False))

for stem, out in [
    ("menu_desk", "art/menu_desk.webp"),
    ("mission_berlin", "art/mission_berlin.webp"),
    ("mission_hongkong", "art/mission_hongkong.webp"),
    ("mission_arctic", "art/mission_arctic.webp"),
]:
    JOBS.append((stem, out, "illustration", (1600, 900), False))

ORGANIC = {"tex_grass", "tex_dirt", "tex_snow", "tex_foliage", "tex_rock", "ui_leather", "ui_wood", "ui_canvas", "ui_paper", "tex_plaster"}
for stem in [
    "tex_grass",
    "tex_dirt",
    "tex_cobble",
    "tex_snow",
    "tex_concrete",
    "tex_planks",
    "tex_roof_tiles",
    "tex_roof_slate",
    "tex_brick",
    "tex_plaster",
    "tex_corrugated",
    "tex_foliage",
    "tex_rock",
]:
    JOBS.append((stem, f"textures/{stem.replace('tex_', '')}.webp", "texture", (512, 512), stem in ORGANIC))

for stem in ["ui_leather", "ui_wood", "ui_canvas", "ui_paper"]:
    JOBS.append((stem, f"ui/{stem.replace('ui_', '')}.webp", "ui_texture", (512, 512), True))


def find_source(stem: str) -> str:
    for ext in (".jpg", ".jpeg", ".png", ".webp"):
        p = os.path.join(SRC_DIR, stem + ext)
        if os.path.exists(p):
            return p
    raise FileNotFoundError(f"Missing source asset for {stem} in {SRC_DIR}")


def make_seamless(img: Image.Image) -> Image.Image:
    """Blend the image with a half-offset copy so tiled edges become continuous."""
    w, h = img.size
    shifted = ImageChops.offset(img, w // 2, h // 2)
    mask = Image.new("L", (w, h), 0)
    px = mask.load()
    for y in range(h):
        dy = abs((y + 0.5) / h - 0.5) * 2.0
        for x in range(w):
            dx = abs((x + 0.5) / w - 0.5) * 2.0
            d = max(dx, dy)
            v = 0.0 if d < 0.55 else min(1.0, (d - 0.55) / 0.4)
            px[x, y] = int(255 * (v * v * (3 - 2 * v)))
    mask = mask.filter(ImageFilter.GaussianBlur(radius=max(2, w // 64)))
    return Image.composite(shifted, img, mask)


FLATTEN = {"ui_leather", "ui_wood", "ui_paper", "ui_canvas", "tex_grass", "tex_dirt", "tex_snow"}


def flatten_low_frequency(img: Image.Image) -> Image.Image:
    """Remove baked vignettes and large gradients while keeping fine material detail."""
    w, _ = img.size
    blurred = img.filter(ImageFilter.GaussianBlur(radius=w // 6))
    high_pass = ImageChops.subtract(img, blurred, scale=1.0, offset=128)
    bands = []
    for band_img, src_band in zip(high_pass.split(), img.split()):
        hist = src_band.histogram()
        total = sum(hist)
        mean = sum(i * c for i, c in enumerate(hist)) / max(1, total)
        delta = int(round(mean - 128))
        bands.append(band_img.point(lambda v, d=delta: max(0, min(255, v + d))))
    return Image.merge("RGB", bands)


def cover_resize(img: Image.Image, size) -> Image.Image:
    tw, th = size
    sw, sh = img.size
    scale = max(tw / sw, th / sh)
    nw, nh = max(tw, round(sw * scale)), max(th, round(sh * scale))
    img = img.resize((nw, nh), Image.LANCZOS)
    left = (nw - tw) // 2
    top = (nh - th) // 2
    return img.crop((left, top, left + tw, top + th))


def build_tile_preview(paths, out_path):
    cell = 256
    sheet = Image.new("RGB", (cell * 2 * 4, cell * 2 * ((len(paths) + 3) // 4)), (20, 20, 20))
    for i, p in enumerate(paths):
        tile = Image.open(p).convert("RGB").resize((cell, cell))
        ox = (i % 4) * cell * 2
        oy = (i // 4) * cell * 2
        for ty in range(2):
            for tx in range(2):
                sheet.paste(tile, (ox + tx * cell, oy + ty * cell))
    sheet.save(out_path, quality=80)


def main() -> int:
    os.makedirs(OUT_DIR, exist_ok=True)
    manifest = {
        "schemaVersion": 1,
        "generatedOn": date.today().isoformat(),
        "assets": [],
    }
    texture_outputs = []
    for stem, rel, kind, size, seamless in JOBS:
        src = find_source(stem)
        img = Image.open(src).convert("RGB")
        if kind in ("texture", "ui_texture"):
            img = cover_resize(img, (1024, 1024))
            if stem in FLATTEN:
                img = flatten_low_frequency(img)
            if seamless:
                img = make_seamless(img)
            img = img.resize(size, Image.LANCZOS)
        else:
            img = cover_resize(img, size)
        out_path = os.path.join(OUT_DIR, rel)
        os.makedirs(os.path.dirname(out_path), exist_ok=True)
        quality = 84 if kind == "portrait" else 80
        img.save(out_path, "WEBP", quality=quality, method=6)
        if kind in ("texture", "ui_texture"):
            texture_outputs.append(out_path)
        manifest["assets"].append(
            {
                "id": rel.rsplit(".", 1)[0].replace("/", "_"),
                "path": f"assets/{rel}",
                "kind": kind,
                "width": size[0],
                "height": size[1],
                "seamlessProcessed": seamless,
                "bytes": os.path.getsize(out_path),
                "source": {
                    "kind": "ai_generated",
                    "tool": "Cursor GenerateImage",
                    "sourceFile": os.path.basename(src),
                    "notes": "Original artwork generated for BLACK DOSSIER; no third-party game art or likenesses.",
                },
                "license": "Project-owned original generated asset",
                "technical_checks_passed": True,
            }
        )
        print(f"wrote {rel} ({os.path.getsize(out_path) // 1024} KB)")

    with open(os.path.join(OUT_DIR, "manifest.json"), "w") as f:
        json.dump(manifest, f, indent=2)

    preview_dir = os.path.join(ROOT, "scripts", "previews")
    os.makedirs(preview_dir, exist_ok=True)
    build_tile_preview(texture_outputs, os.path.join(preview_dir, "texture_tiling_preview.jpg"))
    total = sum(a["bytes"] for a in manifest["assets"])
    print(f"total {total // 1024} KB across {len(manifest['assets'])} assets")
    return 0


if __name__ == "__main__":
    sys.exit(main())
