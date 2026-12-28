"""Pre-render QA validator for captions JSON, Remotion VoSyncedReveal timing, FPS, and AE transition rules."""

import argparse
import json
import re
import sys
from pathlib import Path

SUSPICIOUS_TOKENS = {
    "teradar": "trader",
    "bumia": "bunga",
    "liquiditas": "likuiditas",
    "december": "Desember",
    "central": "Sentral",
    "kemana": "ke mana",
    "dimana": "di mana",
    "disini": "di sini",
    "senin": "Senin",
    "selasa": "Selasa",
    "rabu": "Rabu",
    "kamis": "Kamis",
    "jumat": "Jumat",
    "sabtu": "Sabtu",
}

BANNED_PPT_PATTERNS = [
    (r"@remotion/transitions/slide", "Preset PPT @remotion/transitions/slide dilarang pada episode baru"),
    (r"@remotion/transitions/wipe", "Preset PPT @remotion/transitions/wipe dilarang pada episode baru"),
    (r"@remotion/transitions/flip", "Preset PPT @remotion/transitions/flip dilarang pada episode baru"),
    (r"@remotion/transitions/clock-wipe", "Preset PPT @remotion/transitions/clock-wipe dilarang pada episode baru"),
    (r"\blinearTiming\s*\(", "linearTiming() dilarang pada episode baru; gunakan springTiming()"),
]


def detect_fps_from_root(episode_path: Path) -> int:
    root_path = episode_path.parent.parent / "Root.tsx"
    if not root_path.exists():
        return 30
    root_text = root_path.read_text(encoding="utf-8")
    ep_stem = episode_path.stem  # e.g. Scalvex_13
    m = re.search(
        rf'component=\{{{re.escape(ep_stem)}\}}[\s\S]{{0,200}}?fps=\{{(\d+)\}}',
        root_text,
    )
    if m:
        return int(m.group(1))
    return 30


def check_captions(captions_path: Path) -> list[str]:
    issues: list[str] = []
    words = json.loads(captions_path.read_text(encoding="utf-8"))
    for idx, w in enumerate(words):
        txt = w["text"].strip()
        raw_core = re.sub(r"^[^A-Za-z0-9]+|[^A-Za-z0-9]+$", "", txt)
        core = raw_core.lower()
        if core in SUSPICIOUS_TOKENS and raw_core != SUSPICIOUS_TOKENS[core]:
            issues.append(f"Caption[{idx}]@{w['startMs']}ms: '{txt}' -> seharusnya '{SUSPICIOUS_TOKENS[core]}'")
        if idx + 1 < len(words):
            nxt = words[idx + 1]["text"].strip()
            if re.match(r"^\d+$", txt) and re.match(r"^[.,]\d*", nxt):
                issues.append(f"Caption[{idx}]@{w['startMs']}ms: angka terpecah '{txt}' + '{nxt}'")
            if txt.lower() == "the" and nxt.lower().startswith("point"):
                issues.append(f"Caption[{idx}]@{w['startMs']}ms: kemungkinan salah dengar 'Follow Dupoin' -> '{txt} {nxt}'")
        if idx > 0:
            prev = words[idx - 1]["text"].strip()
            if prev.endswith((".", "?", "!")) and re.match(r"^[a-z]", txt):
                issues.append(f"Caption[{idx}]@{w['startMs']}ms: huruf kecil setelah akhir kalimat: '{prev} {txt}'")
    return issues


def check_scenes(episode_path: Path, scenes_path: Path, fps: int) -> list[str]:
    """Verify VoSyncedReveal timing, sceneStartMs props, and ban PPT transitions on new episodes."""
    issues: list[str] = []
    ep_text = episode_path.read_text(encoding="utf-8")
    sc_text = scenes_path.read_text(encoding="utf-8")

    # Enforce no PPT presets / linearTiming on Scalvex_13+
    ep_num_m = re.search(r"Scalvex_(\d+)", episode_path.stem)
    is_new_ep = not ep_num_m or int(ep_num_m.group(1)) >= 13
    if is_new_ep:
        for pat, msg in BANNED_PPT_PATTERNS:
            if re.search(pat, ep_text) or re.search(pat, sc_text):
                issues.append(msg)

    seq_durations: dict[str, int] = {}
    seq_starts_ms: dict[str, int] = {}
    comp_passed_start_ms: dict[str, int] = {}

    # 1) Parse <Sequence from={...} durationInFrames={...}><Comp ... /></Sequence>
    seq_std = re.compile(
        r"<Sequence\s+from=\{(\d+)\}\s+durationInFrames=\{(\d+)\}>\s*<(\w+)([^>]*)/>",
        re.MULTILINE,
    )
    for from_s, dur_s, comp_name, attrs in seq_std.findall(ep_text):
        from_f = int(from_s)
        dur_f = int(dur_s)
        seq_durations[comp_name] = dur_f
        seq_starts_ms[comp_name] = round(from_f / fps * 1000)
        sm = re.search(r"sceneStartMs=\{(\d+)\}", attrs)
        if sm:
            comp_passed_start_ms[comp_name] = int(sm.group(1))

    # 2) Fallback: Parse <TransitionSeries.Sequence durationInFrames={...}>
    if not seq_durations:
        seq_ts = re.compile(
            r"<TransitionSeries\.Sequence\s+durationInFrames=\{(\d+)\}>\s*<(\w+)([^>]*)/>",
            re.MULTILINE,
        )
        trans_durs = [
            int(m.group(1))
            for m in re.finditer(r"durationInFrames:\s*(\d+)", ep_text)
        ]
        cursor = 0
        for idx, (dur_str, comp_name, attrs) in enumerate(seq_ts.findall(ep_text)):
            dur = int(dur_str)
            seq_durations[comp_name] = dur
            seq_starts_ms[comp_name] = round(cursor / fps * 1000)
            sm = re.search(r"sceneStartMs=\{(\d+)\}", attrs)
            if sm:
                comp_passed_start_ms[comp_name] = int(sm.group(1))
            overlap = trans_durs[idx] if idx < len(trans_durs) else 12
            cursor += dur - overlap

    if not seq_durations:
        return issues

    # Split scenes file by `export const <CompName>`
    parts = re.split(r"(export const \w+\s*:?\s*React\.FC\b)", sc_text)
    for p_idx in range(1, len(parts), 2):
        header = parts[p_idx]
        body = parts[p_idx + 1] if p_idx + 1 < len(parts) else ""
        comp_match = re.search(r"export const (\w+)", header)
        if not comp_match:
            continue
        comp_name = comp_match.group(1)
        if comp_name not in seq_durations:
            continue

        seq_dur_frames = seq_durations[comp_name]
        seq_dur_ms = round(seq_dur_frames / fps * 1000)
        expected_start_ms = seq_starts_ms[comp_name]

        # Check if <Comp sceneStartMs={...} /> passed from Episode matches Sequence start
        if comp_name in comp_passed_start_ms:
            passed = comp_passed_start_ms[comp_name]
            if abs(passed - expected_start_ms) > 400:
                issues.append(
                    f"{comp_name}: sceneStartMs={{{passed}}} di Episode selisih jauh dari Sequence from ({expected_start_ms}ms @ {fps}fps)"
                )

        for m in re.finditer(r"<VoSyncedReveal\b([^>]*)>", body):
            attrs = m.group(1)
            trig_m = re.search(r"triggerMs=\{([^}]+)\}", attrs)
            start_m = re.search(r"sceneStartMs=\{([^}]+)\}", attrs)
            if expected_start_ms > 500 and not start_m:
                issues.append(
                    f"{comp_name}: VoSyncedReveal triggerMs={{{trig_m.group(1) if trig_m else '?'}}} "
                    f"TIDAK punya sceneStartMs={{{expected_start_ms}}}!"
                )
            elif trig_m and start_m:
                try:
                    trig_val = int(trig_m.group(1))
                    start_val = int(start_m.group(1))
                    rel_ms = trig_val - start_val
                    if rel_ms < 0 or rel_ms >= seq_dur_ms:
                        issues.append(
                            f"{comp_name}: VoSyncedReveal relatif {rel_ms}ms di luar durasi scene ({seq_dur_ms}ms)"
                        )
                except ValueError:
                    pass
    return issues


def check_static_files_case(studio_root: Path, tsx_files: list[Path]) -> list[str]:
    """Verify every staticFile('...') path matches exact case on disk for Linux CI runners."""
    issues: list[str] = []
    public_dir = studio_root / "public"
    if not public_dir.exists():
        return issues

    shared_components = [
        studio_root / "src" / "components" / "ScalvexBrandLayer.tsx",
        studio_root / "src" / "components" / "FontLoader.tsx",
        studio_root / "src" / "components" / "SfxRig.tsx",
    ]
    all_files = list(tsx_files)
    for comp in shared_components:
        if comp.exists() and comp not in all_files:
            all_files.append(comp)

    def verify_rel_path(source_name: str, rel_raw: str) -> None:
        rel = rel_raw.strip("/")
        cur = public_dir
        exact_ok = True
        for part in rel.split("/"):
            if not cur.is_dir():
                exact_ok = False
                break
            children = {c.name: c for c in cur.iterdir()}
            if part not in children:
                exact_ok = False
                ci_match = next((c for k, c in children.items() if k.lower() == part.lower()), None)
                hint = f" (di disk: '{ci_match.name}')" if ci_match else " (file tidak ada!)"
                issues.append(f"{source_name}: staticFile('{rel}') gagal case-sensitive di '{part}'{hint}")
                break
            cur = children[part]
        if exact_ok and not cur.exists():
            issues.append(f"{source_name}: staticFile('{rel}') tidak ditemukan di studio/public/")

    for f in all_files:
        if not f.exists():
            continue
        text = f.read_text(encoding="utf-8")
        for m in re.finditer(r'staticFile\(\s*["\']([^"\']+)["\']\s*\)', text):
            verify_rel_path(f.name, m.group(1))
        if f.name == "SfxRig.tsx":
            for m in re.finditer(r'["\'](sfx/[^"\']+)["\']', text):
                verify_rel_path(f.name, m.group(1))
    return issues


def main() -> None:
    parser = argparse.ArgumentParser(description="Validate captions, FPS, transitions, and scene trigger timing.")
    parser.add_argument("captions", help="Path to *_captions.json")
    parser.add_argument("--episode", help="Optional path to studio/src/episodes/*.tsx")
    parser.add_argument("--scenes", help="Optional path to studio/src/components/*Scenes.tsx")
    parser.add_argument("--fps", type=int, default=0, help="Override FPS (auto-detected from Root.tsx if omitted)")
    args = parser.parse_args()

    cap_path = Path(args.captions)
    if not cap_path.exists():
        print(f"ERROR: captions not found: {cap_path}", file=sys.stderr)
        sys.exit(2)

    issues = check_captions(cap_path)
    if args.episode and args.scenes:
        ep_path = Path(args.episode)
        sc_path = Path(args.scenes)
        fps = args.fps or detect_fps_from_root(ep_path)
        issues.extend(check_scenes(ep_path, sc_path, fps))
        studio_root = ep_path.resolve().parents[2]
        issues.extend(check_static_files_case(studio_root, [ep_path, sc_path]))

    if issues:
        print("QA CHECK FAILED:")
        for item in issues:
            print(f"  - {item}")
        sys.exit(1)

    words = json.loads(cap_path.read_text(encoding="utf-8"))
    print(f"QA CHECK PASSED ({len(words)} words).")
    print("Full Caption Preview:")
    print(" ".join(w["text"].strip() for w in words))


if __name__ == "__main__":
    main()
