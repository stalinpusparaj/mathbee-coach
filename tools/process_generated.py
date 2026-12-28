#!/usr/bin/env python3
"""Turn raw generated images (art-generated/raw) into app assets.

- sprites: remove the flat magenta background (only colour regions connected to the
  image border, so pink/purple details inside the subject survive), soften the edge,
  remove magenta fringing, trim, resize to <=360 px, save transparent WebP.
- `"defringe": 7` in a raw image's .json also cleans thin gold or brown parts such as chains, that many pixels in.
- `"trim": 4` in a raw image's .json takes that many pixels off the edge: for a white or pale subject (a plate)
  whose outline keeps a rim of the key colour.
- backgrounds / banners: resize (<=1600 px wide) and save WebP.
- writes src/assets/generated.json (id, file, size, kind, alt, provenance).
- `--only id1,id2`: process just these and merge them into the manifest; other files stay byte for byte.

Requires Python 3 with pillow, numpy, scipy (same as tools/extract_assets.py).
"""
import glob
import json
import os
import sys

import numpy as np
from PIL import Image
from scipy import ndimage

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RAW = os.path.join(ROOT, "art-generated", "raw")
OUT = os.path.join(ROOT, "public", "assets", "generated")
MANIFEST = os.path.join(ROOT, "src", "assets", "generated.json")
BRIEF = json.load(open(os.path.join(ROOT, "tools", "art-brief.json")))
BY_ID = {a["id"]: a for a in BRIEF["assets"]}

KEY = np.array([255, 0, 255], dtype=np.float32)
T_IN, T_OUT = 70.0, 150.0  # colour distance: <=T_IN fully background, >=T_OUT fully subject


def key_sprite(img: Image.Image, defringe: int = 0, trim: int = 0) -> Image.Image:
    # A PNG that already has real transparency (e.g. from ChatGPT) is kept as is, just trimmed.
    if img.mode in ("RGBA", "LA") or (img.mode == "P" and "transparency" in img.info):
        rgba = img.convert("RGBA")
        if np.array(rgba)[..., 3].min() < 250:
            bbox = rgba.getchannel("A").point(lambda a: 255 if a > 16 else 0).getbbox()
            return rgba.crop(bbox) if bbox else rgba
    rgb = np.array(img.convert("RGB")).astype(np.float32)
    dist = np.sqrt(((rgb - KEY) ** 2).sum(axis=2))
    near = dist < T_OUT
    labels, _ = ndimage.label(near)
    border = set(np.unique(np.concatenate([labels[0], labels[-1], labels[:, 0], labels[:, -1]]))) - {0}
    bg_region = np.isin(labels, list(border))
    # pockets of pure key colour enclosed by the subject (e.g. between a hand and the face)
    # are background too; subjects never use magenta, so this cannot eat real detail
    pocket = ndimage.binary_dilation(dist < T_IN, iterations=2)
    bg_region = bg_region | pocket
    alpha = np.clip((dist - T_IN) / (T_OUT - T_IN), 0, 1)
    alpha = np.where(bg_region, alpha, 1.0)
    # despill: pull magenta tint out of semi-transparent edge pixels
    r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]
    spill = np.clip(np.minimum(r, b) - g, 0, None) * np.sqrt(1 - alpha)
    rgb[..., 0] = r - spill
    rgb[..., 2] = b - spill
    if defringe:
        # thin gold or brown parts (chains, outlines) are mixed with the key colour all the way through:
        # near an edge, take out as much magenta as is needed to bring blue down to half of green
        edge = ndimage.binary_dilation(alpha < 0.5, iterations=defringe)
        r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]
        m = np.where(edge & (r - g > 35), np.clip((b - 0.5 * g) / 255, 0, 0.7), 0)[..., None]
        rgb = np.clip((rgb - m * KEY) / (1 - m), 0, 255)
    if trim:
        # a pale edge mixed with the key colour cannot be un-mixed: cut it off and soften the new edge
        inner = ndimage.binary_erosion(alpha > 0.5, iterations=trim)
        alpha = np.minimum(alpha, np.clip(ndimage.gaussian_filter(inner.astype(np.float32), 0.9) * 1.25, 0, 1))
    # keep only the main subject: drop small detached specks (e.g. a corner sparkle mark)
    solid, n = ndimage.label(alpha > 0.5)
    if n >= 1:
        sizes = ndimage.sum(np.ones_like(alpha), solid, range(1, n + 1))
        keep = np.isin(solid, [i + 1 for i, sz in enumerate(sizes) if sz >= 0.02 * sizes.max()])
        alpha = np.where(ndimage.binary_dilation(keep, iterations=3), alpha, 0.0)
    out = np.dstack([np.clip(rgb, 0, 255), alpha * 255]).astype(np.uint8)
    im = Image.fromarray(out, "RGBA")
    bbox = im.getchannel("A").point(lambda a: 255 if a > 16 else 0).getbbox()
    return im.crop(bbox) if bbox else im


def main():
    os.makedirs(OUT, exist_ok=True)
    only = set(sys.argv[sys.argv.index("--only") + 1].split(",")) if "--only" in sys.argv else None
    records = [r for r in json.load(open(MANIFEST)) if r["id"] not in only] if only else []
    for path in sorted(glob.glob(os.path.join(RAW, "*"))):
        stem, ext = os.path.splitext(os.path.basename(path))
        if ext.lower() not in (".png", ".jpg", ".jpeg", ".webp") or stem not in BY_ID:
            continue
        if only and stem not in only:
            continue
        a = BY_ID[stem]
        meta_path = os.path.join(RAW, stem + ".json")
        meta = json.load(open(meta_path)) if os.path.exists(meta_path) else {}
        img = Image.open(path)
        if meta.get("mirror"):
            img = img.transpose(Image.FLIP_LEFT_RIGHT)
        if a["kind"] == "sprite":
            img = key_sprite(img, int(meta.get("defringe", 0)), int(meta.get("trim", 0)))
            img.thumbnail((360, 360), Image.LANCZOS)
            img.save(os.path.join(OUT, stem + ".webp"), "WEBP", quality=88, method=4)
        else:
            img = img.convert("RGB")
            img.thumbnail((1600, 1600), Image.LANCZOS)
            img.save(os.path.join(OUT, stem + ".webp"), "WEBP", quality=78, method=4)
        records.append({
            "id": stem,
            "file": f"assets/generated/{stem}.webp",
            "width": img.width,
            "height": img.height,
            "kind": a["kind"],
            "alt": a.get("alt", ""),
            "source": f"generated: {meta.get('model', 'unknown model')} ({meta.get('generatedAt', 'unknown date')})",
            "sourceRect": [],
        })
        print(f"ok   {stem} ({a['kind']}, {img.width}x{img.height})")
    records.sort(key=lambda r: r["id"])
    with open(MANIFEST, "w") as fh:
        json.dump(records, fh, indent=1)
    print(f"wrote {len(records)} assets to src/assets/generated.json")


if __name__ == "__main__":
    main()
