"""
Ekstraktor sprite green-screen (#00FF00) -> PNG RGBA transparan kelas produksi:
- Flood-fill / border-connected background detection (melindungi pakaian/aksesori hijau/teal di dalam siluet tokoh)
- Interior enclosed green-hole removal (celah di antara lengan & pinggang yang murni #00FF00 tetap bolong bersih)
- Edge feathering halus + green spill suppression khusus di pita tepi (tidak merusak warna asli di tengah tokoh)
- Normalisasi baseline kaki (pad bawah seragam) agar pergantian ekspresi tokoh tidak melompat vertikal.

Pakai:
  python extract_sprites.py <input_dir_or_file> <output_dir> [--pad 12]
"""
import argparse
import os
import sys
import numpy as np
from PIL import Image
from scipy import ndimage


def sample_bg_green(arr: np.ndarray) -> np.ndarray:
    """Ambil median warna latar dari 4 sudut gambar (10x10 px) agar tahan variasi shade #00FF00 dari AI."""
    h, w, _ = arr.shape
    s = max(4, min(12, h // 20, w // 20))
    corners = np.concatenate(
        [
            arr[:s, :s].reshape(-1, 3),
            arr[:s, -s:].reshape(-1, 3),
            arr[-s:, :s].reshape(-1, 3),
            arr[-s:, -s:].reshape(-1, 3),
        ],
        axis=0,
    )
    med = np.median(corners, axis=0)
    # Fallback ke #00FF00 murni jika sudut tertutup objek
    if med[1] < 0.45 or (med[1] - max(med[0], med[2])) < 0.15:
        return np.array([0.0, 1.0, 0.0], dtype=np.float32)
    return med.astype(np.float32)


def extract_green_screen_sprite(
    img_path: str, out_path: str, pad: int = 12
) -> tuple[int, int]:
    img = Image.open(img_path).convert("RGBA")
    arr = np.array(img, dtype=np.float32) / 255.0
    rgb = arr[:, :, :3]
    r, g, b = rgb[:, :, 0], rgb[:, :, 1], rgb[:, :, 2]
    h, w = r.shape

    bg = sample_bg_green(rgb)
    dist_bg = np.linalg.norm(rgb - bg[None, None, :], axis=-1)
    mx = np.maximum(r, b)
    green_excess = g - mx

    # 1. Kandidat latar hijau longgar (untuk area yang terhubung ke tepi luar gambar)
    loose_green = ((dist_bg < 0.36) & (green_excess > 0.12)) | (
        (g > 0.42) & (green_excess > 0.22)
    )

    # Label komponen terhubung untuk menemukan hanya latar luar yang menyentuh border gambar
    labeled, _ = ndimage.label(loose_green)
    border_labels = np.unique(
        np.concatenate(
            [labeled[0, :], labeled[-1, :], labeled[:, 0], labeled[:, -1]]
        )
    )
    border_labels = border_labels[border_labels > 0]
    exterior_bg = np.isin(labeled, border_labels)

    # 2. Celah tertutup di dalam (mis. sela lengan-badan) hanya dihapus jika SANGAT dekat #00FF00 murni
    strict_enclosed_green = (dist_bg < 0.20) & (green_excess > 0.34) & (g > 0.55)
    is_bg = exterior_bg | strict_enclosed_green

    # 3. Soft alpha ramp + morphological anti-aliasing di pita perbatasan (2-3 px)
    fg_hard = ~is_bg
    # Bersihkan bintik noise kecil (< 16 px) di luar tokoh
    fg_labels, num_fg = ndimage.label(fg_hard)
    if num_fg > 0:
        sizes = ndimage.sum(fg_hard, fg_labels, range(1, num_fg + 1))
        keep = np.where(sizes >= 16)[0] + 1
        fg_hard = np.isin(fg_labels, keep)

    dist_to_bg = ndimage.distance_transform_edt(fg_hard)
    # Pita tepi 0..2.5 px mendapat alpha ramp lembut berdasarkan seberapa hijau pikselnya
    soft_alpha = 1.0 - np.clip((green_excess - 0.06) / 0.22, 0.0, 1.0)
    edge_blend = np.clip(dist_to_bg / 2.2, 0.0, 1.0)
    alpha = np.where(
        ~fg_hard,
        0.0,
        np.where(dist_to_bg < 2.2, np.maximum(soft_alpha, edge_blend * 0.85), 1.0),
    )
    alpha = np.clip(alpha * arr[:, :, 3], 0.0, 1.0)

    # 4. Green spill suppression HANYA di pita tepi (dist_to_bg < 5 px) agar baju hijau/teal di tengah aman!
    edge_zone = (dist_to_bg < 5.0) & (alpha > 0.005)
    spill = np.maximum(0.0, g - mx)
    spill_weight = np.clip(1.0 - (dist_to_bg / 5.0), 0.0, 1.0) * 0.90
    g_clean = np.where(edge_zone, g - spill * spill_weight, g)

    out = np.stack([r, np.clip(g_clean, 0.0, 1.0), b, alpha], axis=-1)
    out_u8 = (np.clip(out, 0.0, 1.0) * 255.0).astype(np.uint8)
    res = Image.fromarray(out_u8, mode="RGBA")

    # 5. Auto-crop horizontal & atas, dengan baseline kaki presisi di bawah (pad bawah tetap konsisten)
    alpha_ch = res.getchannel("A")
    bbox = alpha_ch.point(lambda p: 255 if p > 14 else 0).getbbox()
    if bbox:
        x0 = max(0, bbox[0] - pad)
        y0 = max(0, bbox[1] - pad)
        x1 = min(w, bbox[2] + pad)
        # Bawah dipotong tepat ke telapak kaki + 4 px supaya titik tumpu (50%, 100%) di SpriteActor akurat
        y1 = min(h, bbox[3] + 4)
        res = res.crop((x0, y0, x1, y1))

    os.makedirs(os.path.dirname(os.path.abspath(out_path)), exist_ok=True)
    res.save(out_path, "PNG")
    return res.size


def main():
    parser = argparse.ArgumentParser(description="Ekstrak sprite #00FF00 ke PNG RGBA.")
    parser.add_argument("input", help="File gambar atau folder input")
    parser.add_argument("output_dir", help="Folder output PNG RGBA")
    parser.add_argument("--pad", type=int, default=12, help="Padding tepi (default: 12)")
    args = parser.parse_args()

    os.makedirs(args.output_dir, exist_ok=True)
    exts = {".png", ".jpg", ".jpeg", ".webp"}
    if os.path.isfile(args.input):
        files = [args.input]
    else:
        files = [
            os.path.join(args.input, f)
            for f in sorted(os.listdir(args.input))
            if os.path.splitext(f)[1].lower() in exts
        ]
    if not files:
        print(f"Tidak ada file gambar ditemukan di: {args.input}")
        sys.exit(1)

    for fp in files:
        base = os.path.splitext(os.path.basename(fp))[0] + ".png"
        out_fp = os.path.join(args.output_dir, base)
        rw, rh = extract_green_screen_sprite(fp, out_fp, pad=args.pad)
        print(f"OK: {os.path.basename(fp)} -> {out_fp} ({rw}x{rh})")


if __name__ == "__main__":
    main()
