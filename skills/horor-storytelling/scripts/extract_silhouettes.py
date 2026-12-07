"""Extract clean transparent noir silhouette PNGs from Referensi Motion Graphic.mp4."""

import os
import subprocess
import sys
import numpy as np
from PIL import Image, ImageFilter

SKILL_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
REF_VIDEO = os.path.join(SKILL_DIR, "references", "Referensi Motion Graphic.mp4")
OUT_DIR = os.path.join(SKILL_DIR, "assets", "siluet")

# Character crop regions (x0, y0, x1, y1) in 600x900 lineup frame at t=7.5s
CHARACTERS = [
    ("siluet_01_pria_besar.png", (42, 325, 148, 635)),
    ("siluet_02_wanita_topeng.png", (152, 330, 264, 650)),
    ("siluet_03_pria_jas.png", (266, 300, 366, 650)),
    ("siluet_04_remaja_topi.png", (366, 388, 448, 630)),
    ("siluet_05_ibu_tas.png", (454, 355, 578, 630)),
]


def extract_frame(video_path: str, out_png: str, timestamp: float = 7.5) -> None:
    cmd = [
        "ffmpeg",
        "-y",
        "-v",
        "error",
        "-ss",
        str(timestamp),
        "-i",
        video_path,
        "-frames:v",
        "1",
        out_png,
    ]
    subprocess.run(cmd, check=True)


def key_crimson_background(crop_rgb: np.ndarray) -> Image.Image:
    r = crop_rgb[:, :, 0].astype(np.float32)
    g = crop_rgb[:, :, 1].astype(np.float32)
    b = crop_rgb[:, :, 2].astype(np.float32)

    # White accents (collar, mask/glasses, purse, pocket) have high G & B
    is_white = (g > 72) & (b > 72)

    # Dark silhouette body has low R compared to bright crimson spotlight (~125-190)
    # Use smooth threshold around R=78..94
    dark_alpha = np.clip((92.0 - r) / 18.0, 0.0, 1.0)
    alpha = np.where(is_white, 1.0, dark_alpha)

    # Suppress isolated 1-2px horizontal lineup lines:
    # A genuine silhouette pixel has vertical neighbors that are also foreground
    alpha_bin = (alpha > 0.45).astype(np.uint8)
    mask_img = Image.fromarray(alpha_bin * 255, mode="L")
    # Morphological open vertically (erode then dilate with 3x3) removes 1px horizontal lines
    opened = mask_img.filter(ImageFilter.MinFilter(3)).filter(ImageFilter.MaxFilter(3))
    # Smooth edges slightly
    opened_arr = np.array(opened, dtype=np.float32) / 255.0
    final_alpha = np.where(is_white, 1.0, np.minimum(alpha, np.clip(opened_arr * 1.15, 0.0, 1.0)))

    # Pure noir coloring: keep white accents crisp, darken body to deep charcoal/black
    lum = (0.299 * r + 0.587 * g + 0.114 * b)
    body_shade = np.clip(lum * 0.35, 6, 28)
    out_r = np.where(is_white, r, body_shade)
    out_g = np.where(is_white, g, body_shade)
    out_b = np.where(is_white, b, body_shade)

    rgba = np.dstack([
        np.clip(out_r, 0, 255).astype(np.uint8),
        np.clip(out_g, 0, 255).astype(np.uint8),
        np.clip(out_b, 0, 255).astype(np.uint8),
        np.clip(final_alpha * 255.0, 0, 255).astype(np.uint8),
    ])
    return Image.fromarray(rgba, mode="RGBA")


def trim_transparent(im: Image.Image, pad: int = 8) -> Image.Image:
    alpha = np.array(im.split()[-1])
    ys, xs = np.where(alpha > 15)
    if len(xs) == 0 or len(ys) == 0:
        return im
    x0 = max(0, int(xs.min()) - pad)
    y0 = max(0, int(ys.min()) - pad)
    x1 = min(im.width, int(xs.max()) + pad + 1)
    y1 = min(im.height, int(ys.max()) + pad + 1)
    return im.crop((x0, y0, x1, y1))


def main() -> int:
    if not os.path.exists(REF_VIDEO):
        print(f"ERROR: Reference video not found: {REF_VIDEO}", file=sys.stderr)
        return 1

    os.makedirs(OUT_DIR, exist_ok=True)
    tmp_frame = os.path.join(OUT_DIR, "_lineup_tmp.png")
    extract_frame(REF_VIDEO, tmp_frame, timestamp=7.5)

    full = Image.open(tmp_frame).convert("RGB")
    full_arr = np.array(full)

    for filename, (x0, y0, x1, y1) in CHARACTERS:
        crop = full_arr[y0:y1, x0:x1]
        keyed = key_crimson_background(crop)
        trimmed = trim_transparent(keyed, pad=8)
        out_path = os.path.join(OUT_DIR, filename)
        trimmed.save(out_path, "PNG")
        print(f"Saved {filename}: {trimmed.size[0]}x{trimmed.size[1]}")

    if os.path.exists(tmp_frame):
        os.remove(tmp_frame)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
