"""
Pemotong otomatis Sprite Sheet #00FF00 (Walk Cycle 2x3 / Pose Sheet 2x4 / 3x4)
menjadi PNG RGBA transparan individual, dengan opsi --align-head agar titik
tengah kepala & telapak kaki terkunci seragam (anti-jitter saat walk cycle).

Pakai:
  python slice_sheet.py <sheet_path> <out_dir> --prefix <nama> --rows 2 --cols 3 [--align-head]
"""
import argparse
import os
import sys
import tempfile
import numpy as np
from PIL import Image
from scipy import ndimage

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from extract_sprites import extract_green_screen_sprite


def align_frames_by_head(paths: list[str], pad_bottom: int = 12):
    """Samakan ukuran kanvas semua frame dengan pusat X kepala & telapak kaki terkunci."""
    infos = []
    max_left, max_right, max_h = 0, 0, 0
    for p in paths:
        im = Image.open(p).convert("RGBA")
        arr = np.array(im)
        alpha = arr[:, :, 3] > 30
        ys, xs = np.where(alpha)
        if len(xs) == 0:
            continue
        y_min, y_max = int(ys.min()), int(ys.max())
        head_mask = alpha & (
            np.arange(arr.shape[0])[:, None] <= y_min + (y_max - y_min) * 0.18
        )
        _, hxs = np.where(head_mask)
        head_cx = int(np.mean(hxs)) if len(hxs) > 0 else im.width // 2
        max_left = max(max_left, head_cx)
        max_right = max(max_right, im.width - head_cx)
        max_h = max(max_h, y_max - y_min + 1)
        infos.append((p, im, head_cx, y_max))

    if not infos:
        return
    canvas_w = max_left + max_right + 16
    canvas_h = max_h + pad_bottom * 2
    center_x = max_left + 8

    for p, im, head_cx, y_max in infos:
        canvas = Image.new("RGBA", (canvas_w, canvas_h), (0, 0, 0, 0))
        paste_x = center_x - head_cx
        paste_y = (canvas_h - pad_bottom) - y_max
        canvas.paste(im, (paste_x, paste_y))
        canvas.save(p)


def slice_sprite_sheet(
    sheet_path: str,
    out_dir: str,
    prefix: str,
    rows: int,
    cols: int,
    align_head: bool = False,
    pad: int = 8,
) -> list[str]:
    img = Image.open(sheet_path).convert("RGB")
    arr = np.array(img, dtype=np.float32) / 255.0
    r, g, b = arr[:, :, 0], arr[:, :, 1], arr[:, :, 2]

    is_fg = ~((g > 0.45) & ((g - np.maximum(r, b)) > 0.18))
    is_fg = ndimage.binary_dilation(is_fg, iterations=3)
    labeled, num = ndimage.label(is_fg)

    h, w = r.shape
    min_area = max(400, (h * w) // 800)
    boxes = []
    for i in range(1, num + 1):
        ys, xs = np.where(labeled == i)
        if len(xs) < min_area:
            continue
        y0, y1, x0, x1 = int(ys.min()), int(ys.max()), int(xs.min()), int(xs.max())
        boxes.append((x0, y0, x1, y1, (y0 + y1) / 2.0, (x0 + x1) / 2.0))

    # Urutkan per baris (top-to-bottom), lalu kiri-ke-kanan dalam tiap baris
    boxes.sort(key=lambda b: b[4])
    row_groups = []
    if len(boxes) == rows * cols:
        for r_idx in range(rows):
            grp = sorted(boxes[r_idx * cols : (r_idx + 1) * cols], key=lambda b: b[5])
            row_groups.extend(grp)
    else:
        print(
            f"[slice_sheet] PERINGATAN: ditemukan {len(boxes)} objek (target {rows}x{cols}={rows*cols}). Mengurutkan otomatis.",
            file=sys.stderr,
        )
        row_h = h / max(1, rows)
        for r_idx in range(rows):
            grp = [b for b in boxes if r_idx * row_h <= b[4] < (r_idx + 1) * row_h]
            grp.sort(key=lambda b: b[5])
            row_groups.extend(grp)

    os.makedirs(out_dir, exist_ok=True)
    out_paths: list[str] = []
    with tempfile.TemporaryDirectory() as tmpdir:
        for idx, box in enumerate(row_groups, 1):
            x0 = max(0, box[0] - pad)
            y0 = max(0, box[1] - pad)
            x1 = min(w, box[2] + pad)
            y1 = min(h, box[3] + pad)
            raw_crop = os.path.join(tmpdir, f"{prefix}_{idx}.png")
            img.crop((x0, y0, x1, y1)).save(raw_crop)
            out_png = os.path.join(out_dir, f"{prefix}_{idx}.png")
            ew, eh = extract_green_screen_sprite(raw_crop, out_png, pad=6)
            out_paths.append(out_png)
            print(f"OK: {prefix}_{idx}.png ({ew}x{eh})")

    if align_head and out_paths:
        align_frames_by_head(out_paths)
        print(f"Aligned {len(out_paths)} frames by head center & foot baseline.")

    return out_paths


def slice_plate_sheet(
    sheet_path: str,
    out_dir: str,
    prefix: str,
    rows: int,
    cols: int,
    trim_ratio: float = 0.015,
) -> list[str]:
    """Potong Stage Plate Sheet (grid latar Layer 0 tanpa chroma-key) menjadi file PNG individual."""
    img = Image.open(sheet_path).convert("RGB")
    w, h = img.size
    cell_w = w / max(1, cols)
    cell_h = h / max(1, rows)
    os.makedirs(out_dir, exist_ok=True)
    out_paths: list[str] = []
    idx = 1
    for r in range(rows):
        for c in range(cols):
            x0 = int(round(c * cell_w))
            y0 = int(round(r * cell_h))
            x1 = int(round((c + 1) * cell_w))
            y1 = int(round((r + 1) * cell_h))
            tx = max(2, int((x1 - x0) * trim_ratio))
            ty = max(2, int((y1 - y0) * trim_ratio))
            crop = img.crop((x0 + tx, y0 + ty, x1 - tx, y1 - ty))
            out_png = os.path.join(out_dir, f"{prefix}_{idx:02d}.png")
            crop.save(out_png)
            out_paths.append(out_png)
            print(f"OK: {prefix}_{idx:02d}.png ({crop.width}x{crop.height})")
            idx += 1
    return out_paths


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("sheet_path", help="Path gambar sprite sheet #00FF00 atau stage plate sheet")
    ap.add_argument("out_dir", help="Folder output PNG")
    ap.add_argument("--prefix", required=True, help="Awalan nama file output (mis. raka_walk atau stage)")
    ap.add_argument("--rows", type=int, default=2)
    ap.add_argument("--cols", type=int, default=4)
    ap.add_argument("--align-head", action="store_true", help="Kunci pusat kepala & telapak kaki (wajib untuk walk cycle)")
    ap.add_argument("--plates", action="store_true", help="Mode potong Stage Plate Sheet (tanpa hapus #00FF00)")
    ap.add_argument("--pad", type=int, default=8)
    args = ap.parse_args()

    if args.plates:
        slice_plate_sheet(
            args.sheet_path,
            args.out_dir,
            args.prefix,
            args.rows,
            args.cols,
        )
    else:
        slice_sprite_sheet(
            args.sheet_path,
            args.out_dir,
            args.prefix,
            args.rows,
            args.cols,
            align_head=args.align_head,
            pad=args.pad,
        )


if __name__ == "__main__":
    main()
