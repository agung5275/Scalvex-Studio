"""Trigger parallel GitHub Actions Remotion renders for Scalvex, download MP4s, and verify streams."""

import argparse
import json
import os
import re
import shutil
import subprocess
import time
import urllib.request
import zipfile
from pathlib import Path

from qa_check import check_static_files_case

ROOT = Path(__file__).resolve().parent.parent
STUDIO = ROOT / "studio"
FFPROBE_BUNDLED = STUDIO / "node_modules" / "@remotion" / "compositor-win32-x64-msvc" / "ffprobe.exe"
FFPROBE = str(FFPROBE_BUNDLED) if FFPROBE_BUNDLED.exists() else (shutil.which("ffprobe") or "ffprobe")


def git_env() -> dict[str, str]:
    env = os.environ.copy()
    env["GCM_INTERACTIVE"] = "never"
    env["GIT_TERMINAL_PROMPT"] = "0"
    return env


def detect_github_repo(default: str = "agung5275/Scalvex-Studio") -> str:
    try:
        res = subprocess.run(
            ["git", "remote", "get-url", "origin"],
            cwd=ROOT, capture_output=True, text=True, env=git_env(), check=True,
        )
        url = res.stdout.strip()
        m = re.search(r"github\.com[:/]([^/]+/[^/.]+)(?:\.git)?$", url)
        if m:
            return m.group(1)
    except subprocess.SubprocessError:
        pass
    return default


def get_github_token() -> str:
    res = subprocess.run(
        ["git", "credential-manager", "get"],
        input="protocol=https\nhost=github.com\n\n",
        text=True, capture_output=True, env=git_env(), check=True,
    )
    for line in res.stdout.splitlines():
        if line.startswith("password="):
            return line.split("=", 1)[1].strip()
    raise RuntimeError("GitHub token not found in git credential-manager.")


class StripAuthRedirectHandler(urllib.request.HTTPRedirectHandler):
    """Strip GitHub Bearer auth on 302 redirects to signed Azure Blob artifact URLs."""

    def redirect_request(self, req, fp, code, msg, headers, newurl):
        new_req = super().redirect_request(req, fp, code, msg, headers, newurl)
        if new_req is not None:
            new_req.remove_header("Authorization")
        return new_req


def download_artifact_zip(url: str, token: str, dest: Path) -> None:
    opener = urllib.request.build_opener(StripAuthRedirectHandler)
    req = urllib.request.Request(
        url,
        headers={"User-Agent": "ScalvexCloudRender", "Authorization": f"Bearer {token}"},
    )
    with opener.open(req, timeout=180) as resp, open(dest, "wb") as f:
        shutil.copyfileobj(resp, f)


def gh_api(url: str, token: str):
    req = urllib.request.Request(
        url,
        headers={"User-Agent": "ScalvexCloudRender", "Authorization": f"Bearer {token}"},
    )
    with urllib.request.urlopen(req, timeout=30) as resp:
        return json.loads(resp.read().decode("utf-8"))


def episode_stem(ep_id: str) -> str:
    # Normalize e.g. Scalvex23 -> Scalvex_23
    return re.sub(r"^(Scalvex)(\d+)$", r"\1_\2", ep_id)


def collect_static_files(episodes: list[str]) -> list[Path]:
    files: list[Path] = []
    for ep in episodes:
        stem = episode_stem(ep)
        num = re.sub(r"\D+", "", ep)
        files.append(STUDIO / "src" / "episodes" / f"{stem}.tsx")
        if num:
            files.append(STUDIO / "src" / "components" / f"Scalvex{num}Scenes.tsx")
    return files


def main() -> None:
    parser = argparse.ArgumentParser(description="Push Scalvex batch to GitHub Actions, wait, download MP4s, and verify.")
    parser.add_argument("episodes", nargs="+", help="Composition IDs e.g. Scalvex23 Scalvex24")
    parser.add_argument("--branch", default="render/scalvex-batch", help="Git branch under render/**")
    parser.add_argument("--out-dir", default=str(ROOT / "output"), help="Output directory for MP4s (default: output/)")
    parser.add_argument("--repo", default=detect_github_repo(), help="GitHub owner/repo")
    args = parser.parse_args()

    # 0. Verify case-sensitive staticFile(...) references before committing/pushing to Linux runners
    case_issues = check_static_files_case(STUDIO, collect_static_files(args.episodes))
    if case_issues:
        raise RuntimeError("Case-sensitive staticFile check failed:\n" + "\n".join(f" - {x}" for x in case_issues))

    # 1. Update render_queue.json & run local tsc
    queue_path = STUDIO / "render_queue.json"
    queue_path.write_text(json.dumps({"episodes": args.episodes}, indent=2) + "\n", encoding="utf-8")
    subprocess.run(["npx", "tsc", "--noEmit"], cwd=STUDIO, shell=True, check=True)

    # 2. Stage relevant studio files + push cleanly (non-interactive git)
    env = git_env()
    subprocess.run(["git", "checkout", "-B", args.branch], cwd=ROOT, env=env, check=True)
    add_targets = [
        ".gitignore",
        ".github/workflows/render-remotion.yml",
        "studio/render_queue.json",
        "studio/package.json",
        "studio/package-lock.json",
        "studio/remotion.config.ts",
        "studio/tsconfig.json",
        "studio/src",
        "studio/public/brands",
        "studio/public/fonts",
        "studio/public/sfx",
    ]
    if (STUDIO / "public" / "music").exists():
        add_targets.append("studio/public/music")

    ep_targets: list[str] = []
    for ep in args.episodes:
        stem = episode_stem(ep)
        for cand in (
            STUDIO / "public" / "vo" / f"{stem}_vo.mp3",
            STUDIO / "public" / "vo" / f"{stem}_vo.wav",
            STUDIO / "public" / "vo" / f"{stem}.mp3",
            STUDIO / "public" / "vo" / f"{stem}.wav",
            STUDIO / "public" / "episodes" / stem,
        ):
            if cand.exists():
                ep_targets.append(str(cand.relative_to(ROOT)).replace("\\", "/"))

    subprocess.run(["git", "add", *add_targets], cwd=ROOT, env=env, check=True)
    if ep_targets:
        subprocess.run(["git", "add", "-f", *ep_targets], cwd=ROOT, env=env, check=True)
    subprocess.run(
        ["git", "commit", "--allow-empty", "-m", f"Cloud render: {', '.join(args.episodes)}"],
        cwd=ROOT, env=env, check=True,
    )
    subprocess.run(
        [
            "git",
            "-c", "credential.helper=",
            "-c", "credential.helper=manager",
            "-c", "http.postBuffer=524288000",
            "push", "-u", "origin", args.branch, "--force",
        ],
        cwd=ROOT, env=env, check=True,
    )

    # 3. Poll GitHub Actions run
    token = get_github_token()
    time.sleep(6)
    runs = gh_api(
        f"https://api.github.com/repos/{args.repo}/actions/runs?branch={args.branch}&per_page=1",
        token,
    )["workflow_runs"]
    if not runs:
        raise RuntimeError(f"No workflow run found for branch {args.branch} on {args.repo}")
    run_id = runs[0]["id"]
    print(f"Started GitHub Actions Run {run_id}: {runs[0]['html_url']}", flush=True)

    while True:
        run_info = gh_api(f"https://api.github.com/repos/{args.repo}/actions/runs/{run_id}", token)
        if run_info["status"] == "completed":
            print(f"Run {run_id} finished: conclusion={run_info['conclusion']}", flush=True)
            if run_info["conclusion"] != "success":
                raise RuntimeError(f"GitHub Actions Run {run_id} failed ({run_info['conclusion']}).")
            break
        time.sleep(20)

    # 4. Download & extract MP4 artifacts + ffprobe
    out_dir = Path(args.out_dir)
    out_dir.mkdir(parents=True, exist_ok=True)
    arts = gh_api(f"https://api.github.com/repos/{args.repo}/actions/runs/{run_id}/artifacts", token)["artifacts"]
    for a in arts:
        zip_path = out_dir / f"{a['name']}.zip"
        download_artifact_zip(a["archive_download_url"], token, zip_path)
        with zipfile.ZipFile(zip_path, "r") as zf:
            zf.extractall(out_dir)
        zip_path.unlink()

    for ep in args.episodes:
        mp4 = out_dir / f"{ep}.mp4"
        if not mp4.exists():
            raise RuntimeError(f"Missing rendered MP4: {mp4}")
        dur = subprocess.check_output(
            [FFPROBE, "-v", "error", "-show_entries", "format=duration", "-of", "default=noprint_wrappers=1:nokey=1", str(mp4)],
            text=True,
        ).strip()
        print(f"[VERIFIED] {mp4.name}: {mp4.stat().st_size / (1024 * 1024):.2f} MB, {float(dur):.2f}s")


if __name__ == "__main__":
    main()
