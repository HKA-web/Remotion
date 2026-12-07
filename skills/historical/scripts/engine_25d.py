"""
Reusable 30 FPS 2.5D Compositor: Green-Screen Sprite Extraction, Physical Props,
Overhead Callouts, Auto-Fit Subtitles, and S-Curve 2.5D Camera Engine.
"""
import math
import cv2
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

W, H = 720, 1280
OV_W, OV_H = 900, 1600
FPS = 30
SR = 44100


def smoothstep(t: float) -> float:
    t = max(0.0, min(1.0, t))
    return t * t * (3.0 - 2.0 * t)


def smootherstep(t: float) -> float:
    t = max(0.0, min(1.0, t))
    return t * t * t * (t * (t * 6.0 - 15.0) + 10.0)


def spring_pop(t: float, dur: float = 0.38) -> float:
    if t <= 0.0:
        return 0.0
    u = t / dur
    if u >= 1.0:
        return 1.0
    if u < 0.55:
        return 1.16 * smoothstep(u / 0.55)
    elif u < 0.82:
        return 1.16 - 0.20 * smoothstep((u - 0.55) / 0.27)
    return 0.96 + 0.04 * smoothstep((u - 0.82) / 0.18)


def parabolic_hop(t: float, t0: float, t1: float, p0: tuple, p1: tuple, hop_height: float = 48.0):
    if t <= t0:
        return p0[0], p0[1], 0.0, 0.0
    if t >= t1:
        return p1[0], p1[1], 0.0, 0.0
    u = smootherstep((t - t0) / max(1e-4, t1 - t0))
    x = p0[0] + (p1[0] - p0[0]) * u
    y_linear = p0[1] + (p1[1] - p0[1]) * u
    lift = math.sin(u * math.pi) * hop_height
    tilt = math.sin(u * math.pi * 2.0) * 8.5
    return x, y_linear - lift, lift, tilt


def extract_green_screen_sprite(img_path: str, out_png_path: str, target_max_dim: int = 420) -> Image.Image:
    """Primary extractor: extracts an isolated #00FF00 green-screen sprite with green-spill suppression."""
    bgr = cv2.imread(img_path)
    hsv = cv2.cvtColor(bgr, cv2.COLOR_BGR2HSV)
    green_mask = cv2.inRange(hsv, np.array([32, 65, 65]), np.array([90, 255, 255]))
    fg_mask = cv2.bitwise_not(green_mask)
    fg_mask[:8, :] = fg_mask[-8:, :] = fg_mask[:, :8] = fg_mask[:, -8:] = 0

    kernel = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (5, 5))
    fg_mask = cv2.morphologyEx(fg_mask, cv2.MORPH_OPEN, kernel, iterations=1)
    fg_mask = cv2.morphologyEx(fg_mask, cv2.MORPH_CLOSE, kernel, iterations=2)
    fg_mask = cv2.erode(fg_mask, np.ones((3, 3), np.uint8), iterations=1)
    alpha = cv2.GaussianBlur(fg_mask, (3, 3), 0)

    rgb = cv2.cvtColor(bgr, cv2.COLOR_BGR2RGB).astype(np.float32)
    r, g, b = rgb[:, :, 0], rgb[:, :, 1], rgb[:, :, 2]
    spill = np.maximum(0.0, g - np.maximum(r, b))
    rgb[:, :, 1] = g - spill * 0.80
    rgba = np.dstack([np.clip(rgb, 0, 255).astype(np.uint8), alpha])

    ys, xs = np.where(alpha > 20)
    if len(xs) > 0 and len(ys) > 0:
        h, w = fg_mask.shape
        rgba = rgba[max(0, int(ys.min()) - 4):min(h, int(ys.max()) + 5),
                    max(0, int(xs.min()) - 4):min(w, int(xs.max()) + 5)]

    pil_sp = Image.fromarray(rgba, mode="RGBA")
    if max(pil_sp.size) > target_max_dim:
        sc = target_max_dim / float(max(pil_sp.size))
        pil_sp = pil_sp.resize((max(8, int(pil_sp.size[0] * sc)), max(8, int(pil_sp.size[1] * sc))), Image.Resampling.LANCZOS)
    pil_sp.save(out_png_path)
    return pil_sp


def extract_sprite_and_inpaint_bg(pil_img, bbox_norm, width=W, height=H):
    """
    Legacy fallback only (when clean Layer 0 plates are unavailable):
    Extracts a sprite from `pil_img` within `bbox_norm` and inpaints the background via OpenCV Telea.
    """
    rgb = np.array(pil_img)
    x0, y0, x1, y1 = [
        int(bbox_norm[0] * width),
        int(bbox_norm[1] * height),
        int(bbox_norm[2] * width),
        int(bbox_norm[3] * height),
    ]
    patch = rgb[y0:y1, x0:x1].copy()
    ph, pw = patch.shape[:2]

    border_pixels = np.concatenate(
        [
            patch[0:4, :, :].reshape(-1, 3),
            patch[-4:, :, :].reshape(-1, 3),
            patch[:, 0:4, :].reshape(-1, 3),
            patch[:, -4:, :].reshape(-1, 3),
        ],
        axis=0,
    ).astype(np.float32)
    bg_med = np.median(border_pixels, axis=0)

    diff = np.linalg.norm(patch.astype(np.float32) - bg_med, axis=2)
    gray = cv2.cvtColor(patch, cv2.COLOR_RGB2GRAY)
    dark_outline = gray < 65

    raw_mask = ((diff > 26.0) | dark_outline).astype(np.uint8) * 255
    raw_mask[:2, :] = raw_mask[-2:, :] = raw_mask[:, :2] = raw_mask[:, -2:] = 0

    kernel = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (9, 9))
    closed = cv2.morphologyEx(raw_mask, cv2.MORPH_CLOSE, kernel, iterations=2)
    contours, _ = cv2.findContours(closed, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
    filled = np.zeros_like(closed)
    for cnt in contours:
        if cv2.contourArea(cnt) > 180:
            cv2.drawContours(filled, [cnt], -1, 255, thickness=cv2.FILLED)

    full_mask = np.zeros((height, width), dtype=np.uint8)
    dil_k = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (11, 11))
    full_mask[y0:y1, x0:x1] = cv2.dilate(filled, dil_k, iterations=1)
    inpainted_rgb = cv2.inpaint(rgb, full_mask, 7, cv2.INPAINT_TELEA)

    alpha = cv2.GaussianBlur(filled, (5, 5), 0)
    sprite_rgba = np.dstack([patch, alpha])
    return Image.fromarray(inpainted_rgb), Image.fromarray(sprite_rgba), (x0, y0, pw, ph)


def paste_moving_sprite(canvas_rgba, sprite_pil, base_rect, dx=0.0, dy=0.0, scale=1.0, angle_deg=0.0, shadow=True):
    """Composites an independent moving sprite (with soft drop shadow) onto `canvas_rgba`."""
    if scale <= 0.02:
        return
    x0, y0, pw, ph = base_rect
    nw, nh = max(2, int(pw * scale)), max(2, int(ph * scale))
    sp = sprite_pil.resize((nw, nh), Image.Resampling.BICUBIC)
    if abs(angle_deg) > 0.2:
        sp = sp.rotate(angle_deg, resample=Image.Resampling.BICUBIC, expand=True)

    sw, sh = sp.size
    cx = x0 + pw * 0.5 + dx
    cy = y0 + ph * 0.5 + dy
    px = int(cx - sw * 0.5)
    py = int(cy - sh * 0.5)

    if shadow:
        alpha_ch = sp.split()[3]
        shd = Image.new("RGBA", (sw, sh), (0, 0, 0, 0))
        shd.putalpha(alpha_ch.point(lambda a: int(a * 0.35)))
        shd = shd.filter(ImageFilter.GaussianBlur(radius=6))
        canvas_rgba.alpha_composite(shd, dest=(px + 6, py + 8))

    canvas_rgba.alpha_composite(sp, dest=(px, py))


def draw_flame_cluster(canvas_pil: Image.Image, cx: float, cy: float, t: float, intensity: float = 1.0, seed: int = 0):
    """Alpha-composited soft fire glow + animated tongues + rising embers (never overwrites canvas alpha)."""
    if intensity <= 0.02:
        return
    s = intensity
    pad = int(max(90, 115 * s))
    patch = Image.new("RGBA", (pad * 2, pad * 2), (0, 0, 0, 0))
    pd = ImageDraw.Draw(patch, "RGBA")
    pc = pad
    for mult, alpha_v in [(1.0, 26), (0.72, 42), (0.45, 65)]:
        gr = int(76 * s * mult * (0.94 + 0.06 * math.sin(t * 13.0 + seed)))
        pd.ellipse([pc - gr, pc - gr, pc + gr, pc + gr], fill=(255, 110, 20, int(alpha_v * min(1.0, s))))
    for k in range(5):
        ph = t * (10.0 + k * 2.1) + seed * 1.7 + k * 1.3
        ox = (k - 2) * 14 * s + math.sin(ph) * 5 * s
        fh = (44 + (k % 3) * 18) * s * (0.85 + 0.22 * abs(math.sin(ph)))
        fw = (15 + (k % 2) * 5) * s
        pd.polygon([
            (pc + ox - fw, pc + 8 * s),
            (pc + ox - fw * 0.6, pc - fh * 0.45),
            (pc + ox + math.sin(ph * 1.3) * 7 * s, pc - fh),
            (pc + ox + fw * 0.6, pc - fh * 0.45),
            (pc + ox + fw, pc + 8 * s),
        ], fill=(242, 82, 18, int(225 * min(1.0, s))))
        pd.polygon([
            (pc + ox - fw * 0.48, pc + 5 * s),
            (pc + ox + math.sin(ph * 1.3) * 4 * s, pc - fh * 0.62),
            (pc + ox + fw * 0.48, pc + 5 * s),
        ], fill=(255, 226, 92, int(240 * min(1.0, s))))
    for e in range(5):
        ep = (t * 1.1 + seed * 0.23 + e * 0.21) % 1.0
        ex = pc + math.sin(ep * 6.0 + e * 2.0 + seed) * 28 * s - ep * 20 * s
        ey = pc - 18 * s - ep * (pad - 12)
        er = max(2, int((1.0 - ep) * 4.5 * s))
        pd.ellipse([ex - er, ey - er, ex + er, ey + er], fill=(255, 210, 85, int((1.0 - ep) * 230)))
    canvas_pil.alpha_composite(patch, (int(cx - pad), int(cy - pad)))


def draw_overhead_message(canvas_rgba, cx, cy, text, prog_in, font, style="cloud", width=W, height=H):
    """Draws a compact overhead thought cloud or pill badge above a character's head."""
    if prog_in <= 0.02:
        return
    scale = (prog_in / 0.65 * 1.12) if prog_in < 0.65 else (1.12 - 0.12 * ((prog_in - 0.65) / 0.35))
    layer = Image.new("RGBA", (width, height), (0, 0, 0, 0))
    draw = ImageDraw.Draw(layer)
    bbox = draw.multiline_textbbox((0, 0), text, font=font, align="center", spacing=3)
    tw, th = bbox[2] - bbox[0], bbox[3] - bbox[1]

    pad_x, pad_y = 16, 10
    bw = int((tw + pad_x * 2) * scale)
    bh = int((th + pad_y * 2) * scale)
    x0 = int(np.clip(cx - bw // 2, 14, width - bw - 14))
    y0 = int(np.clip(cy - bh // 2, 14, height - bh - 14))
    x1, y1 = x0 + bw, y0 + bh

    if style == "cloud":
        draw.ellipse([cx - 6, y1 + 4, cx + 6, y1 + 14], fill=(255, 255, 255, 240), outline=(25, 25, 25, 240), width=2)
        draw.ellipse([cx - 4, y1 + 17, cx + 4, y1 + 24], fill=(255, 255, 255, 230), outline=(25, 25, 25, 230), width=2)

    draw.rounded_rectangle([x0 + 3, y0 + 4, x1 + 3, y1 + 4], radius=16, fill=(0, 0, 0, 105))
    bg_col = (255, 253, 245, 246) if style == "cloud" else (25, 52, 135, 242)
    fg_col = (22, 20, 18, 255) if style == "cloud" else (255, 255, 255, 255)
    border_col = (28, 24, 20, 255) if style == "cloud" else (255, 215, 60, 255)
    draw.rounded_rectangle([x0, y0, x1, y1], radius=16, fill=bg_col, outline=border_col, width=3)

    if scale > 0.70:
        tx = x0 + (bw - tw) // 2
        ty = y0 + (bh - th) // 2 - 1
        draw.multiline_text((tx, ty), text, font=font, fill=fg_col, align="center", spacing=3)

    canvas_rgba.alpha_composite(layer)


def draw_curved_stick_arm(canvas_rgba, shoulder_xy, hand_xy, bend_y: float = 16.0, width: int = 5, glove_r: int = 9):
    """Draws a smooth 12-segment quadratic Bezier stick-arm with a white cartoon glove."""
    draw = ImageDraw.Draw(canvas_rgba, "RGBA")
    sx, sy = shoulder_xy
    hx, hy = hand_xy
    cx = (sx + hx) * 0.5
    cy = (sy + hy) * 0.5 + bend_y
    pts = []
    steps = 12
    for i in range(steps + 1):
        u = i / float(steps)
        inv = 1.0 - u
        px = inv * inv * sx + 2.0 * inv * u * cx + u * u * hx
        py = inv * inv * sy + 2.0 * inv * u * cy + u * u * hy
        pts.append((px, py))
    draw.line(pts, fill=(22, 18, 16, 255), width=width, joint="curve")
    draw.ellipse(
        [hx - glove_r, hy - glove_r, hx + glove_r, hy + glove_r],
        fill=(252, 252, 252, 255),
        outline=(22, 18, 16, 255),
        width=3,
    )


def draw_autofit_subtitle(canvas_rgba, text, font_path, y_ratio=0.84, width=W, height=H, style="stroke"):
    """Draws lower-third 2-4 word captions, auto-fitting text width so captions never clip."""
    if not text:
        return
    layer = Image.new("RGBA", (width, height), (0, 0, 0, 0))
    draw = ImageDraw.Draw(layer)
    chosen_font = None
    tw = th = 0
    sizes = (42, 38, 34, 30, 26) if style == "stroke" else (34, 31, 28, 24)
    for pt in sizes:
        try:
            fnt = ImageFont.truetype(font_path, pt)
        except OSError:
            fnt = ImageFont.load_default()
        bbox = draw.textbbox((0, 0), text, font=fnt)
        tw, th = bbox[2] - bbox[0], bbox[3] - bbox[1]
        chosen_font = fnt
        if tw <= width - 56:
            break

    tx = (width - tw) // 2
    ty = int(height * y_ratio) - th // 2
    if style == "pill":
        pad_x, pad_y = 18, 10
        draw.rounded_rectangle(
            [tx - pad_x, ty - pad_y, tx + tw + pad_x, ty + th + pad_y],
            radius=14,
            fill=(15, 18, 24, 205),
        )
        draw.text((tx + 2, ty + 2), text, font=chosen_font, fill=(0, 0, 0, 220))
        draw.text((tx, ty), text, font=chosen_font, fill=(255, 255, 255, 255))
    else:
        draw.text((tx + 3, ty + 4), text, font=chosen_font, fill=(0, 0, 0, 175))
        draw.text(
            (tx, ty),
            text,
            font=chosen_font,
            fill=(255, 255, 255, 255),
            stroke_width=5,
            stroke_fill=(12, 12, 14, 255),
        )
    canvas_rgba.alpha_composite(layer)


def apply_25d_camera(canvas_rgba, zoom, pan_x, pan_y, tilt_deg, transition_blur=0.0, width=W, height=H):
    """Applies smooth 2.5D camera zoom, pan, perspective tilt, and whip-pan motion blur."""
    cw, ch = canvas_rgba.size
    crop_w = cw / zoom
    crop_h = ch / zoom
    cx = (cw * 0.5) + pan_x * cw
    cy = (ch * 0.5) + pan_y * ch

    left = np.clip(cx - crop_w * 0.5, 0, cw - crop_w)
    top = np.clip(cy - crop_h * 0.5, 0, ch - crop_h)
    cropped = canvas_rgba.crop((left, top, left + crop_w, top + crop_h)).resize((width, height), Image.Resampling.BILINEAR)

    if abs(tilt_deg) > 0.15:
        cropped = cropped.rotate(tilt_deg * 0.35, resample=Image.Resampling.BILINEAR, expand=False)

    if transition_blur > 0.05:
        ksize = max(3, int(transition_blur * 21) | 1)
        arr = np.array(cropped)
        kernel = np.zeros((ksize, ksize), dtype=np.float32)
        kernel[ksize // 2, :] = 1.0 / ksize
        arr[:, :, :3] = cv2.filter2D(arr[:, :, :3], -1, kernel)
        cropped = Image.fromarray(arr)

    return cropped
