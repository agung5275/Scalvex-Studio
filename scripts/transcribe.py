"""Generate word-level captions JSON (Remotion-compatible) and SRT using faster-whisper."""

import argparse
import json
import re
from pathlib import Path

DEFAULT_PROMPT = (
    "Dupoin, Scalvex, XAU/USD, DXY, FOMC, CPI, NFP, trader, suku bunga, "
    "likuiditas, Bank Sentral, volatilitas, whipsaw, stop loss, support, resistance, "
    "Desember, Senin, Selasa, Rabu, Kamis, Jumat."
)

EXACT_WORD_FIXES = {
    "teradar": "trader",
    "bumia": "bunga",
    "liquiditas": "likuiditas",
    "december": "Desember",
    "desember": "Desember",
    "senin": "Senin",
    "selasa": "Selasa",
    "rabu": "Rabu",
    "kamis": "Kamis",
    "jumat": "Jumat",
    "sabtu": "Sabtu",
    "central": "Sentral",
}


def format_srt_time(seconds: float) -> str:
    ms = int(round(seconds * 1000))
    hrs, rem = divmod(ms, 3_600_000)
    mins, rem = divmod(rem, 60_000)
    secs, ms = divmod(rem, 1000)
    return f"{hrs:02d}:{mins:02d}:{secs:02d},{ms:03d}"


def normalize_word_text(text: str) -> str:
    m = re.match(r"^([^A-Za-z0-9]*)([A-Za-z0-9\-]+)([^A-Za-z0-9]*)$", text)
    if not m:
        return text
    pre, core, post = m.groups()
    fixed = EXACT_WORD_FIXES.get(core.lower())
    if fixed:
        return f"{pre}{fixed}{post}"
    return text


def clean_and_merge_words(raw_words: list[dict]) -> list[dict]:
    """Merge split numeric tokens and fix known Whisper Indonesian/finance typos."""
    merged: list[dict] = []
    i = 0
    while i < len(raw_words):
        cur = dict(raw_words[i])
        text = cur["text"].strip()
        if not text:
            i += 1
            continue

        # Merge "Follow" + "the" + "point" -> "Follow" + "Dupoin"
        if (
            i + 2 < len(raw_words)
            and text.lower() == "follow"
            and raw_words[i + 1]["text"].strip().lower() == "the"
            and raw_words[i + 2]["text"].strip().lower().startswith("point")
        ):
            merged.append(cur | {"text": "Follow"})
            end_ms = raw_words[i + 2]["endMs"]
            punc = re.sub(r"(?i)^point", "", raw_words[i + 2]["text"].strip())
            merged.append(
                {
                    "text": f"Dupoin{punc}",
                    "startMs": raw_words[i + 1]["startMs"],
                    "endMs": end_ms,
                    "confidence": min(
                        raw_words[i + 1].get("confidence", 1.0),
                        raw_words[i + 2].get("confidence", 1.0),
                    ),
                }
            )
            i += 3
            continue

        # Split "kemana" -> "ke" + "mana"
        if re.match(r"^kemana([.,?!]*)$", text, re.IGNORECASE):
            punc = re.match(r"^kemana([.,?!]*)$", text, re.IGNORECASE).group(1)
            mid = (cur["startMs"] + cur["endMs"]) // 2
            merged.append({**cur, "text": "ke", "endMs": mid})
            merged.append({**cur, "text": f"mana{punc}", "startMs": mid})
            i += 1
            continue

        # Merge split numeric tokens like "3" + ".800an" or "4" + ",25"
        if i + 1 < len(raw_words) and re.match(r"^\d+$", text):
            nxt = raw_words[i + 1]
            nxt_text = nxt["text"].strip()
            if re.match(r"^[.,]\d+", nxt_text):
                combined = text + nxt_text
                combined = re.sub(r"(\d\.\d{3})an\b", r"\1-an", combined)
                merged.append(
                    {
                        "text": combined,
                        "startMs": cur["startMs"],
                        "endMs": nxt["endMs"],
                        "confidence": min(cur.get("confidence", 1.0), nxt.get("confidence", 1.0)),
                    }
                )
                i += 2
                continue

        cur["text"] = normalize_word_text(text)
        merged.append(cur)
        i += 1

    return merged


def main() -> None:
    parser = argparse.ArgumentParser(description="Transcribe video/audio to word-level JSON + SRT.")
    parser.add_argument("input", help="Path to input video or audio file")
    parser.add_argument("--out", default="studio/src/data/captions.json", help="Output JSON path")
    parser.add_argument("--srt", default=None, help="Optional SRT output path")
    parser.add_argument("--model", default="small", help="Whisper model size (tiny, base, small, medium, large-v3)")
    parser.add_argument("--language", default=None, help="Language code e.g. 'id', 'en' (auto-detect if omitted)")
    parser.add_argument("--prompt", default=DEFAULT_PROMPT, help="Domain initial prompt for Whisper")
    args = parser.parse_args()

    import io
    import shutil
    import subprocess
    import wave
    import numpy as np
    from faster_whisper import WhisperModel

    ffmpeg_bin = shutil.which("ffmpeg") or str(
        Path(__file__).resolve().parent.parent
        / "studio/node_modules/@remotion/compositor-win32-x64-msvc/ffmpeg.exe"
    )
    ff_res = subprocess.run(
        [
            ffmpeg_bin, "-v", "error", "-i", args.input,
            "-ar", "16000", "-ac", "1", "-acodec", "pcm_s16le", "-f", "wav", "-",
        ],
        capture_output=True,
    )
    if ff_res.returncode != 0 or not ff_res.stdout:
        raise RuntimeError(f"ffmpeg decode failed ({ff_res.returncode}): {ff_res.stderr.decode(errors='replace')}")
    with wave.open(io.BytesIO(ff_res.stdout), "rb") as wf:
        pcm = wf.readframes(wf.getnframes())
    audio_input = np.frombuffer(pcm, dtype=np.int16).astype(np.float32) / 32768.0

    model = WhisperModel(args.model, device="auto", compute_type="int8")
    segments, info = model.transcribe(
        audio_input,
        language=args.language,
        initial_prompt=args.prompt,
        word_timestamps=True,
        vad_filter=True,
    )

    raw_words = []
    srt_lines = []
    idx = 1
    for seg in segments:
        text = seg.text.strip()
        if text:
            srt_lines.append(f"{idx}\n{format_srt_time(seg.start)} --> {format_srt_time(seg.end)}\n{text}\n")
            idx += 1
        if seg.words:
            for w in seg.words:
                raw_words.append({
                    "text": w.word,
                    "startMs": int(round(w.start * 1000)),
                    "endMs": int(round(w.end * 1000)),
                    "confidence": round(float(w.probability), 3),
                })

    words_out = clean_and_merge_words(raw_words)
    low_conf = [w for w in words_out if w.get("confidence", 1.0) < 0.75]

    out_path = Path(args.out)
    out_path.parent.mkdir(parents=True, exist_ok=True)
    out_path.write_text(json.dumps(words_out, indent=2, ensure_ascii=False), encoding="utf-8")

    srt_path = Path(args.srt) if args.srt else out_path.with_suffix(".srt")
    srt_path.write_text("\n".join(srt_lines), encoding="utf-8")

    print(json.dumps({
        "language": info.language,
        "language_probability": round(info.language_probability, 3),
        "words_count": len(words_out),
        "low_confidence_count": len(low_conf),
        "low_confidence_words": [f"{w['text']}@{w['startMs']}ms" for w in low_conf[:20]],
        "json": str(out_path),
        "srt": str(srt_path),
    }, indent=2, ensure_ascii=False))


if __name__ == "__main__":
    main()
