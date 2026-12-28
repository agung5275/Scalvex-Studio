"""Render a pixel-exact Remotion storyboard contact sheet (IN -> MID -> END per scene).

Uses `npx remotion still` directly against the live Remotion composition so proportions,
colors, typography, watermark, and mid-scene motion progression match the final render 1:1.
"""

import argparse
import re
import subprocess
import tempfile
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont


def detect_fps(root_path: Path, composition_id: str, default_fps: int = 30) -> int:
    if not root_path.exists():
        return default_fps
    text = root_path.read_text(encoding="utf-8")
    m = re.search(
        rf'id="{re.escape(composition_id)}"[\s\S]{{0,300}}?fps=\{{(\d+)\}}',
        text,
    )
    return int(m.group(1)) if m else default_fps


def parse_sequences(episode_path: Path) -> list[tuple[str, int, int]]:
    """Return list of (SceneName, from_frame, duration_frames) from <Sequence> blocks."""
    text = episode_path.read_text(encoding="utf-8")
    pattern = re.compile(
        r"<Sequence\s+from=\{(\d+)\}\s+durationInFrames=\{(\d+)\}>\s*<(\w+)\b",
        re.MULTILINE,
    )
    out: list[tuple[str, int, int]] = []
    for from_s, dur_s, name in pattern.findall(text):
        out.append((name, int(from_s), int(dur_s)))
    return out


def capture_still(studio_dir: Path, comp_id: str, frame: int, out_png: Path) -> None:
    cmd = [
        "npx",
        "remotion",
        "still",
        comp_id,
        str(out_png),
        f"--frame={frame}",
    ]
    res = subprocess.run(cmd, cwd=str(studio_dir), shell=True, capture_output=True, text=True)
    if res.returncode != 0 or not out_png.exists():
        raise RuntimeError(f"remotion still failed at frame {frame}:\n{res.stderr}\n{res.stdout}")


def main() -> None:
    parser = argparse.ArgumentParser(description="Capture 3-frame (IN->MID->END) Remotion storyboard.")
    parser.add_argument("composition", help="Remotion composition ID, e.g. Scalvex13")
    parser.add_argument("--episode", required=True, help="Path to studio/src/episodes/Scalvex_13.tsx")
    parser.add_argument("--out", required=True, help="Output contact sheet PNG path")
    parser.add_argument("--fps", type=int, default=0, help="Override FPS (auto-detected from Root.tsx)")
    parser.add_argument("--thumb-width", type=int, default=360, help="Thumbnail width per frame")
    args = parser.parse_args()

    repo_root = Path(__file__).resolve().parent.parent
    studio_dir = repo_root / "studio"
    episode_path = Path(args.episode)
    if not episode_path.is_absolute():
        episode_path = repo_root / episode_path

    fps = args.fps or detect_fps(studio_dir / "src" / "Root.tsx", args.composition, 30)
    scenes = parse_sequences(episode_path)
    if not scenes:
        raise RuntimeError(f"No <Sequence from={{...}} durationInFrames={{...}}> found in {episode_path}")

    thumb_w = args.thumb_width
    thumb_h = int(round(thumb_w * 16 / 9))
    pad = 24
    header_h = 44
    row_h = header_h + thumb_h + pad
    sheet_w = pad + 3 * (thumb_w + pad)
    sheet_h = pad + len(scenes) * row_h

    sheet = Image.new("RGB", (sheet_w, sheet_h), (6, 11, 24))
    draw = ImageDraw.Draw(sheet)
    font = ImageFont.load_default()

    with tempfile.TemporaryDirectory() as tmpdir:
        tmp = Path(tmpdir)
        for row_idx, (name, start_f, dur_f) in enumerate(scenes):
            f_in = start_f + max(1, int(dur_f * 0.15))
            f_mid = start_f + max(2, int(dur_f * 0.50))
            f_end = start_f + max(3, int(dur_f * 0.85))
            tags = [("IN", f_in), ("MID", f_mid), ("END", f_end)]

            y0 = pad + row_idx * row_h
            draw.text(
                (pad, y0 + 12),
                f"{row_idx + 1}. {name}  ({start_f / fps:.2f}s - {(start_f + dur_f) / fps:.2f}s | {fps}fps)",
                fill=(191, 219, 254),
                font=font,
            )

            for col_idx, (label, frame_no) in enumerate(tags):
                still_path = tmp / f"{row_idx}_{label}.png"
                capture_still(studio_dir, args.composition, frame_no, still_path)
                img = Image.open(still_path).convert("RGB").resize((thumb_w, thumb_h), Image.Resampling.LANCZOS)
                x0 = pad + col_idx * (thumb_w + pad)
                y_img = y0 + header_h
                sheet.paste(img, (x0, y_img))
                draw.rectangle([x0 + 8, y_img + 8, x0 + 128, y_img + 30], fill=(15, 23, 42))
                draw.text((x0 + 14, y_img + 13), f"{label} f={frame_no}", fill=(255, 255, 255), font=font)

    out_path = Path(args.out)
    if not out_path.is_absolute():
        out_path = repo_root / out_path
    out_path.parent.mkdir(parents=True, exist_ok=True)
    sheet.save(out_path)
    print(f"STORYBOARD SAVED: {out_path} ({len(scenes)} scenes x 3 frames @ {fps}fps)")


if __name__ == "__main__":
    main()
