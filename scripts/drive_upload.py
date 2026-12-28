"""Upload rendered Scalvex MP4 files to Google Drive with automatic 403 rate-limit backoff."""

import argparse
import shutil
import subprocess
import time
from pathlib import Path

DEFAULT_SCALVEX_DRIVE_PARENT = "1bU8GmlJ4kHkd3LgN1Ja7rfvysm7TN0zL"


def upload_with_retry(file_path: Path, parent_id: str, max_retries: int = 5) -> str:
    gdrive_bin = shutil.which("gdrive") or "gdrive"
    use_shell = gdrive_bin.lower().endswith((".cmd", ".bat"))
    cmd = (
        f'"{gdrive_bin}" mutate upload "{file_path}" --parent "{parent_id}"'
        if use_shell
        else [gdrive_bin, "mutate", "upload", str(file_path), "--parent", parent_id]
    )
    for attempt in range(1, max_retries + 1):
        res = subprocess.run(
            cmd,
            shell=use_shell,
            capture_output=True, text=True, encoding="utf-8", errors="replace",
        )
        out = (res.stdout or "") + "\n" + (res.stderr or "")
        if res.returncode == 0 and "Uploaded:" in out:
            return out.strip()
        if "RATE_LIMIT_EXCEEDED" in out or "rateLimitExceeded" in out or "403" in out:
            wait_sec = 65
            print(f"[RATE LIMIT] {file_path.name} (attempt {attempt}/{max_retries}) — waiting {wait_sec}s...", flush=True)
            time.sleep(wait_sec)
            continue
        raise RuntimeError(f"Upload failed for {file_path.name}:\n{out}")
    raise RuntimeError(f"Exceeded max retries uploading {file_path.name}")


def main() -> None:
    parser = argparse.ArgumentParser(description="Upload Scalvex MP4s to Google Drive with rate-limit retry.")
    parser.add_argument("files", nargs="+", help="Local MP4 file paths")
    parser.add_argument("--parent", default=DEFAULT_SCALVEX_DRIVE_PARENT, help="Google Drive parent folder ID (default: Scalvex)")
    parser.add_argument("--spacing", type=int, default=45, help="Cooldown seconds between uploads (default: 45)")
    args = parser.parse_args()

    for idx, f in enumerate(args.files):
        p = Path(f)
        if not p.exists():
            raise FileNotFoundError(f"Missing file: {p}")
        if idx > 0 and args.spacing > 0:
            time.sleep(args.spacing)
        msg = upload_with_retry(p, args.parent)
        print(msg, flush=True)


if __name__ == "__main__":
    main()
