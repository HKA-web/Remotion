"""
Verifikator QA otomatis untuk hasil MP4 skill storytelling:
- Memeriksa resolusi, FPS, codec, durasi aktual, dan jumlah frame terbaca (ffprobe)
- Mendeteksi frame hitam tak terduga (blackdetect) & frame beku > 1.5s (freezedetect)
- Mengukur Integrated Loudness (LUFS) & True Peak (ebur128)
- Mengekspor lembar kontak QA visual (8 frame merata) ke <qa_dir>/qa_sheet.jpg.

Pakai:
  python verify_video.py <video.mp4> <qa_dir> [--expected-frames N]
"""
import argparse
import json
import os
import re
import subprocess


def run_cmd(cmd: list[str]) -> tuple[int, str, str]:
    p = subprocess.run(cmd, capture_output=True, text=True)
    return p.returncode, p.stdout, p.stderr


def verify(video_path: str, qa_dir: str, expected_frames: int = 0) -> dict:
    os.makedirs(qa_dir, exist_ok=True)
    _, out, _ = run_cmd(
        [
            "ffprobe",
            "-v",
            "error",
            "-select_streams",
            "v:0",
            "-count_frames",
            "-show_entries",
            "stream=codec_name,width,height,r_frame_rate,nb_read_frames",
            "-show_entries",
            "format=duration,size",
            "-of",
            "json",
            video_path,
        ]
    )
    meta = json.loads(out)
    st = meta["streams"][0]
    fmt = meta["format"]
    width = int(st["width"])
    height = int(st["height"])
    read_frames = int(st.get("nb_read_frames") or 0)
    duration = float(fmt["duration"])

    # Black & Freeze detection
    _, _, b_err = run_cmd(
        ["ffmpeg", "-i", video_path, "-vf", "blackdetect=d=0.12:pix_th=0.05,freezedetect=n=-58dB:d=1.6", "-an", "-f", "null", "-"]
    )
    blacks = re.findall(r"black_start:([0-9.]+)\s+black_end:([0-9.]+)", b_err)
    freezes = re.findall(r"lavfi\.freezedetect\.freeze_start:\s*([0-9.]+)", b_err)

    # Loudness check (jika ada stream audio)
    _, a_out, _ = run_cmd(
        ["ffprobe", "-v", "error", "-select_streams", "a:0", "-show_entries", "stream=codec_name", "-of", "csv=p=0", video_path]
    )
    has_audio = bool(a_out.strip())
    lufs, true_peak = None, None
    if has_audio:
        _, _, e_err = run_cmd(
            ["ffmpeg", "-nostats", "-i", video_path, "-filter_complex", "ebur128=peak=true", "-f", "null", "-"]
        )
        m_i = re.findall(r"I:\s*(-?[0-9.]+)\s*LUFS", e_err)
        m_tp = re.findall(r"Peak:\s*(-?[0-9.]+)\s*dBFS", e_err)
        if m_i:
            lufs = float(m_i[-1])
        if m_tp:
            true_peak = float(m_tp[-1])

    # Buat 8-frame QA Contact Sheet
    portrait = height > width
    cols, rows = (4, 2) if portrait else (2, 4)
    step = max(1, read_frames // 8)
    sheet_path = os.path.join(qa_dir, "qa_sheet.jpg")
    run_cmd(
        [
            "ffmpeg",
            "-y",
            "-v",
            "error",
            "-i",
            video_path,
            "-vf",
            f"select='not(mod(n\\,{step}))',scale={270 if portrait else 480}:-1,tile={cols}x{rows}:padding=4:color=black",
            "-frames:v",
            "1",
            sheet_path,
        ]
    )

    issues = []
    if expected_frames > 0 and abs(read_frames - expected_frames) > 1:
        issues.append(f"frame_mismatch({read_frames}!={expected_frames})")
    for bs, be in blacks:
        bs_f, be_f = float(bs), float(be)
        # Abaikan fade pembuka/penutup < 0.8s di awal/akhir
        if bs_f > 0.8 and be_f < duration - 0.8:
            issues.append(f"mid_black({bs_f:.2f}-{be_f:.2f}s)")
    for fs in freezes:
        issues.append(f"freeze_at({float(fs):.2f}s)")
    if true_peak is not None and true_peak > -0.1:
        issues.append(f"audio_clipping({true_peak}dBFS)")

    report = {
        "video": os.path.abspath(video_path),
        "resolution": f"{width}x{height}",
        "fps": st.get("r_frame_rate"),
        "frames": read_frames,
        "duration_sec": round(duration, 3),
        "size_mb": round(int(fmt["size"]) / (1024 * 1024), 2),
        "has_audio": has_audio,
        "integrated_LUFS": lufs,
        "true_peak_dBFS": true_peak,
        "qa_sheet": os.path.abspath(sheet_path),
        "issues": issues,
        "passed": len(issues) == 0,
    }
    with open(os.path.join(qa_dir, "qa_report.json"), "w", encoding="utf-8") as f:
        json.dump(report, f, indent=2)
    print(json.dumps(report, indent=2))
    return report


def main():
    parser = argparse.ArgumentParser(description="QA otomatis MP4 storytelling.")
    parser.add_argument("video", help="Path file MP4")
    parser.add_argument("qa_dir", help="Folder output laporan & lembar kontak QA")
    parser.add_argument("--expected-frames", type=int, default=0, help="Target jumlah frame (opsional)")
    args = parser.parse_args()
    verify(args.video, args.qa_dir, args.expected_frames)


if __name__ == "__main__":
    main()
