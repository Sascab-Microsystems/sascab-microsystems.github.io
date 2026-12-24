"""Export Sascab chip layouts (GDS) to a compact web format for the site's GDS viewer.

For each chip this writes, under assets/gds/<ID>/:
  manifest.json   die size, grid, layer table (name, GDS layer, color, z, counts, byte offsets)
  layout.bin.gz   gzip stream of every drawn layer, as unsigned LEB128 varints in grid units:
                  rectangles sorted by (y0, x0) as [zigzag(dx0), dy0, width, height] deltas from the
                  previous rectangle, then polygons as [vertex count, zigzag deltas of x, y per vertex]
  tex/<layer>.webp  per-layer raster (transparent) used by the 3D stacked view and teardown
  tex/composite.webp  all layers blended, used as the die texture on the home hero

Usage (Python with gdstk and Pillow, e.g. the biorle1 conda env):
  python tools/gds_export.py --workspace "<path to Silicon-Startup>" [--only SC-A01] [--tex 2048]
"""
import argparse
import gzip
import json
import math
import pathlib
import struct
import sys

import gdstk
from PIL import Image, ImageDraw

ROOT = pathlib.Path(__file__).resolve().parents[1]

# Layer tables: (name, label, gds layer, datatype, color, z order, kind)
SKY130 = [
    ("nwell", "N-well", 64, 20, "#3A3F3C", 0, "well"),
    ("diff", "Diffusion", 65, 20, "#6F7D57", 1, "device"),
    ("poly", "Polysilicon", 66, 20, "#B4553D", 2, "device"),
    ("licon", "Local contact", 66, 44, "#E3D7B8", 3, "via"),
    ("li1", "Local interconnect", 67, 20, "#8C9094", 4, "metal"),
    ("mcon", "Metal contact", 67, 44, "#EDE3C8", 5, "via"),
    ("met1", "Metal 1", 68, 20, "#B89656", 6, "metal"),
    ("via1", "Via 1", 68, 44, "#F1E7CC", 7, "via"),
    ("met2", "Metal 2", 69, 20, "#CDB173", 8, "metal"),
    ("via2", "Via 2", 69, 44, "#F1E7CC", 9, "via"),
    ("met3", "Metal 3", 70, 20, "#A3874A", 10, "metal"),
    ("via3", "Via 3", 70, 44, "#F1E7CC", 11, "via"),
    ("met4", "Metal 4", 71, 20, "#DCC690", 12, "metal"),
    ("via4", "Via 4", 71, 44, "#F1E7CC", 13, "via"),
    ("met5", "Metal 5", 72, 20, "#EADDB6", 14, "metal"),
]
GF180 = [
    ("nwell", "N-well", 21, 0, "#3A3F3C", 0, "well"),
    ("comp", "Active (COMP)", 22, 0, "#6F7D57", 1, "device"),
    ("poly", "Polysilicon", 30, 0, "#B4553D", 2, "device"),
    ("contact", "Contact", 33, 0, "#E3D7B8", 3, "via"),
    ("met1", "Metal 1", 34, 0, "#B89656", 4, "metal"),
    ("via1", "Via 1", 35, 0, "#F1E7CC", 5, "via"),
    ("met2", "Metal 2", 36, 0, "#CDB173", 6, "metal"),
    ("via2", "Via 2", 38, 0, "#F1E7CC", 7, "via"),
    ("met3", "Metal 3", 42, 0, "#A3874A", 8, "metal"),
    ("via3", "Via 3", 40, 0, "#F1E7CC", 9, "via"),
    ("met4", "Metal 4", 46, 0, "#DCC690", 10, "metal"),
    ("via4", "Via 4", 41, 0, "#F1E7CC", 11, "via"),
    ("met5", "Metal 5", 81, 0, "#EADDB6", 12, "metal"),
]
IHP = [
    ("nwell", "N-well", 31, 0, "#3A3F3C", 0, "well"),
    ("activ", "Active", 1, 0, "#6F7D57", 1, "device"),
    ("poly", "Gate poly", 5, 0, "#B4553D", 2, "device"),
    ("cont", "Contact", 6, 0, "#E3D7B8", 3, "via"),
    ("met1", "Metal 1", 8, 0, "#B89656", 4, "metal"),
    ("via1", "Via 1", 19, 0, "#F1E7CC", 5, "via"),
    ("met2", "Metal 2", 10, 0, "#CDB173", 6, "metal"),
    ("via2", "Via 2", 29, 0, "#F1E7CC", 7, "via"),
    ("met3", "Metal 3", 30, 0, "#A3874A", 8, "metal"),
    ("via3", "Via 3", 49, 0, "#F1E7CC", 9, "via"),
    ("met4", "Metal 4", 50, 0, "#DCC690", 10, "metal"),
    ("via4", "Via 4", 66, 0, "#F1E7CC", 11, "via"),
    ("met5", "Metal 5", 67, 0, "#E2CF9C", 12, "metal"),
    ("topvia1", "Top via 1", 125, 0, "#F1E7CC", 13, "via"),
    ("topmet1", "Top metal 1", 126, 0, "#EADDB6", 14, "metal"),
    ("topvia2", "Top via 2", 133, 0, "#F1E7CC", 15, "via"),
    ("topmet2", "Top metal 2", 134, 0, "#F2E8CC", 16, "metal"),
]

# Chip ID -> GDS path relative to the workspace (SC-H01 comes from the tt-biorle2 CI artifact).
def find_gds(workspace: pathlib.Path, chip_id: str) -> pathlib.Path:
    if chip_id == "SC-H01":
        p = ROOT / ".cache/gds/SC-H01/tt_submission/tt_um_biorle2.gds"
        if not p.exists():
            sys.exit("SC-H01: download the tt_submission artifact of Julio-Azuara/tt-biorle2 run 47563788146 "
                     "into .cache/gds/SC-H01 first (gh run download).")
        return p
    folders = sorted((workspace / "phase2_development/chips").glob(chip_id + "-*"))
    if not folders:
        sys.exit(f"{chip_id}: no chip folder")
    gds = [g for g in (folders[0] / "gds").glob("*.gds")]
    if not gds:
        sys.exit(f"{chip_id}: no GDS in {folders[0] / 'gds'}")
    return gds[0]


def export(chip_id: str, gds_path: pathlib.Path, tex_px: int) -> dict:
    lib = gdstk.read_gds(str(gds_path))
    top = lib.top_level()[0]
    (bx0, by0), (bx1, by1) = top.bounding_box()
    # Third-party silicon art (logo cells) stays on the chip but is left out of the site renders.
    for ref in [r for r in top.references if "logo" in getattr(r.cell, "name", "").lower()]:
        print(f"{chip_id}: leaving out {ref.cell.name}")
        top.remove(ref)
    polys = top.get_polygons()
    keys = {(p.layer, p.datatype) for p in polys}
    if (68, 20) in keys:
        table, pdk = SKY130, "sky130A"
    elif (8, 0) in keys and (1, 0) in keys:
        table, pdk = IHP, "ihp-sg13g2"
    else:
        table, pdk = GF180, "gf180mcuD"

    w_um, h_um = bx1 - bx0, by1 - by0
    # Grid in nanometres so that the die fits in uint16.
    grid_nm = max(1, math.ceil(max(w_um, h_um) * 1000 / 65000))
    scale = 1000 / grid_nm

    def q(v, o):
        return min(65535, max(0, int(round((v - o) * scale))))

    by_layer = {(l, d): [] for (_, _, l, d, *_ ) in table}
    for p in polys:
        k = (p.layer, p.datatype)
        if k in by_layer:
            by_layer[k].append(p.points)

    out = bytearray()
    layers = []
    for name, label, l, d, color, z, kind in table:
        pts_list = by_layer[(l, d)]
        rects, others = [], []
        for pts in pts_list:
            xs, ys = pts[:, 0], pts[:, 1]
            if len(pts) == 4 and len(set(map(float, xs))) == 2 and len(set(map(float, ys))) == 2:
                rects.append((q(xs.min(), bx0), q(ys.min(), by0), q(xs.max(), bx0), q(ys.max(), by0)))
            else:
                others.append([(q(x, bx0), q(y, by0)) for x, y in pts])
        if not rects and not others:
            continue
        rects.sort(key=lambda r: (r[1], r[0]))
        start = len(out)
        px = py = 0
        for x0, y0, x1, y1 in rects:
            out += uv(zz(x0 - px)) + uv(y0 - py) + uv(x1 - x0) + uv(y1 - y0)
            px, py = x0, y0
        poly_start = len(out)
        for poly in others:
            out += uv(len(poly))
            lx = ly = 0
            for x, y in poly:
                out += uv(zz(x - lx)) + uv(zz(y - ly))
                lx, ly = x, y
        layers.append({
            "id": name, "label": label, "gds": [l, d], "color": color, "z": z, "kind": kind,
            "rects": len(rects), "polys": len(others),
            "rectOffset": start, "polyOffset": poly_start, "end": len(out),
        })
        render_texture(chip_id, name, rects, others, color, tex_px, w_um, h_um, scale)

    dest = ROOT / "assets/gds" / chip_id
    dest.mkdir(parents=True, exist_ok=True)
    with gzip.open(dest / "layout.bin.gz", "wb", compresslevel=9) as f:
        f.write(bytes(out))
    composite(chip_id, layers, tex_px, w_um, h_um)
    manifest = {
        "id": chip_id, "top": top.name, "pdk": pdk, "source": gds_path.name,
        "die_um": [round(w_um, 3), round(h_um, 3)], "grid_nm": grid_nm,
        "bytes": len(out), "encoding": "leb128-delta-v1", "layers": layers,
    }
    (dest / "manifest.json").write_text(json.dumps(manifest, indent=1))
    gz = (dest / "layout.bin.gz").stat().st_size
    print(f"{chip_id}: {pdk} {w_um:.2f}x{h_um:.2f} um, {sum(x['rects'] + x['polys'] for x in layers)} shapes, "
          f"raw {len(out) / 1e6:.2f} MB, gz {gz / 1e6:.2f} MB")
    return manifest


def zz(v):
    return (v << 1) if v >= 0 else ((-v << 1) - 1)


def uv(v):
    b = bytearray()
    while True:
        byte = v & 0x7F
        v >>= 7
        if v:
            b.append(byte | 0x80)
        else:
            b.append(byte)
            return b


def tex_size(px, w_um, h_um):
    if w_um >= h_um:
        return px, max(1, round(px * h_um / w_um))
    return max(1, round(px * w_um / h_um)), px


def render_texture(chip_id, name, rects, others, color, px, w_um, h_um, scale):
    tw, th = tex_size(px, w_um, h_um)
    k = tw / (w_um * scale)
    img = Image.new("RGBA", (tw, th), (0, 0, 0, 0))
    dr = ImageDraw.Draw(img)
    rgb = tuple(int(color[i:i + 2], 16) for i in (1, 3, 5))
    fill = rgb + (235,)
    for x0, y0, x1, y1 in rects:
        dr.rectangle([x0 * k, th - y1 * k, max(x0 * k, x1 * k - 0.5), th - y0 * k], fill=fill)
    for poly in others:
        dr.polygon([(x * k, th - y * k) for x, y in poly], fill=fill)
    dest = ROOT / "assets/gds" / chip_id / "tex"
    dest.mkdir(parents=True, exist_ok=True)
    img.save(dest / f"{name}.webp", "WEBP", quality=82, method=6)


def composite(chip_id, layers, px, w_um, h_um):
    tw, th = tex_size(px, w_um, h_um)
    base = Image.new("RGBA", (tw, th), (22, 25, 26, 255))
    dest = ROOT / "assets/gds" / chip_id / "tex"
    dest.mkdir(parents=True, exist_ok=True)
    for layer in sorted(layers, key=lambda x: x["z"]):
        if layer["kind"] == "via":
            continue
        im = Image.open(dest / f"{layer['id']}.webp").convert("RGBA")
        alpha = {"well": 0.35, "device": 0.55, "metal": 0.62}[layer["kind"]]
        im.putalpha(im.getchannel("A").point(lambda a: int(a * alpha)))
        base.alpha_composite(im)
    big = base.convert("RGB")
    big.thumbnail((1600, 1600))
    big.save(dest / "composite.webp", "WEBP", quality=78, method=6)
    small = base.convert("RGB")
    small.thumbnail((640, 640))
    small.save(dest / "thumb.webp", "WEBP", quality=80, method=6)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--workspace", required=True)
    ap.add_argument("--only", nargs="*")
    ap.add_argument("--tex", type=int, default=2048)
    a = ap.parse_args()
    ws = pathlib.Path(a.workspace)
    ids = a.only or [f"SC-H{i:02d}" for i in range(1, 11)] + [f"SC-A{i:02d}" for i in range(1, 11)]
    index = {}
    for cid in ids:
        m = export(cid, find_gds(ws, cid), a.tex)
        index[cid] = {"pdk": m["pdk"], "die_um": m["die_um"], "bytes": m["bytes"]}
    idx_path = ROOT / "assets/gds/index.json"
    old = json.loads(idx_path.read_text()) if idx_path.exists() else {}
    old.update(index)
    idx_path.write_text(json.dumps(dict(sorted(old.items())), indent=1))


if __name__ == "__main__":
    main()
