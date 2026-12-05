import json
import os
import re
import subprocess
from collections import Counter
from pathlib import Path

REF_REPO = Path(r"C:\Users\yan62\.gemini\antigravity\brain\d55baac0-96c7-4a6a-92b3-d4acf6309168\scratch\ref_repo")
OUT_JSON = Path(r"C:\Users\yan62\.gemini\antigravity\brain\d55baac0-96c7-4a6a-92b3-d4acf6309168\scratch\Arcaea-Broadcast-Research\research\parsed\repo_analysis.json")


def run_git(args):
    res = subprocess.run(["git", "-C", str(REF_REPO), *args], capture_output=True, text=True, check=True)
    return res.stdout.strip()


def read_text(rel_path):
    return (REF_REPO / rel_path).read_text(encoding="utf-8", errors="replace")


def main():
    branch = run_git(["rev-parse", "--abbrev-ref", "HEAD"])
    commit_sha = run_git(["rev-parse", "HEAD"])
    commit_date = run_git(["show", "-s", "--format=%cI", "HEAD"])

    all_files = []
    top_counts = Counter()
    ext_counts = Counter()
    for dp, _, fs in os.walk(REF_REPO):
        if ".git" in Path(dp).parts:
            continue
        for fn in fs:
            p = Path(dp) / fn
            rel = p.relative_to(REF_REPO).as_posix()
            all_files.append(rel)
            top = rel.split("/")[0] if "/" in rel else "<root>"
            top_counts[top] += 1
            ext_counts[p.suffix.lower() or "<none>"] += 1

    pkg = json.loads(read_text("package.json"))

    # Parse server.js routes & socket events
    server_src = read_text("server.js")
    http_routes = re.findall(r"app\.(get|post|put|delete)\(\s*'([^']+)'", server_src)
    namespaces = re.findall(r"io\.of\(\s*'([^']+)'\s*\)", server_src)
    socket_events = sorted(set(re.findall(r"\.(?:emit|on)\(\s*'([^']+)'", server_src)))

    # Parse scenes from public/js/common.js
    common_src = read_text("public/js/common.js")
    scenes = re.findall(r"\['([a-z0-9-]+)',\s*'([^']*)',\s*'([^']*)'\]", common_src)

    # Parse action types from lib/tournament.js
    tourn_src = read_text("lib/tournament.js")
    action_cases = re.findall(r"case\s+'([^']+)':", tourn_src)

    # Parse selection-roulette.js constants
    roulette_src = read_text("public/js/selection-roulette.js")
    roulette_consts = re.findall(r"const\s+([A-Z0-9_]+)\s*=\s*([^;\n]+)", roulette_src)

    # Parse final-announcement.js and final-sequence.js
    fa_src = read_text("public/js/final-announcement.js")
    fa_consts = re.findall(r"const\s+([A-Z0-9_]+)\s*=\s*([^;\n]+)", fa_src)
    fs_src = read_text("public/js/final-sequence.js")
    fs_consts = re.findall(r"const\s+([A-Z0-9_]+)\s*=\s*([^;\n]+)", fs_src)

    # Parse overlay HTML entrypoints
    overlay_htmls = sorted(f for f in all_files if f.startswith("public/overlay/") and f.endswith(".html"))

    # Parse manifests
    manifests = {}
    for mrel in [
        "public/assets/bgm/manifest.json",
        "public/assets/sfx/manifest.json",
        "public/assets/display/manifest.json",
        "public/assets/broadcast-videos/manifest.json",
        "test/manual-saves/manifest.json",
    ]:
        if (REF_REPO / mrel).exists():
            data = json.loads(read_text(mrel))
            if isinstance(data, dict):
                manifests[mrel] = {k: (len(v) if isinstance(v, (dict, list)) else v) for k, v in data.items()}

    # Tests categorization
    js_tests = sorted(f for f in all_files if f.startswith("test/") and f.endswith(".test.js"))
    py_tests = sorted(f for f in all_files if f.startswith("test/") and f.endswith(".py"))
    manual_saves = sorted(f for f in all_files if f.startswith("test/manual-saves/") and f.endswith(".json") and not f.endswith("manifest.json"))

    # UI CSS files
    ui_css_files = sorted(f for f in all_files if f.endswith(".css"))

    result = {
        "repository": {
            "url": "https://github.com/VivoWalker/ACAHKU-Phigros-Competition-2026",
            "branch": branch,
            "commit_sha": commit_sha,
            "commit_date": commit_date,
            "total_files": len(all_files),
            "top_dir_counts": dict(top_counts.most_common()),
            "extension_counts": dict(ext_counts.most_common()),
        },
        "tech_stack": {
            "name": pkg.get("name"),
            "engines": pkg.get("engines"),
            "dependencies": pkg.get("dependencies"),
            "devDependencies": pkg.get("devDependencies"),
            "scripts": pkg.get("scripts"),
            "frontend_architecture": "Zero-framework vanilla HTML5/CSS3/ES6+ IIFE modules using Web Animations API (WAAPI), inline SVG masks, and Socket.IO client.",
            "testing_stack": {
                "node_tests_count": len(js_tests),
                "python_chromium_tests_count": len(py_tests),
                "manual_rehearsal_saves_count": len(manual_saves),
                "js_tests": js_tests,
                "py_tests": py_tests,
            },
        },
        "server_and_sync": {
            "http_routes": [{"method": m.upper(), "path": p} for m, p in http_routes],
            "socket_namespaces": namespaces,
            "socket_events": socket_events,
            "auth_model": "Three separate 6-digit pairing PINs (control, scorekeeper, host) exchanged at POST /api/session for HMAC-SHA256 bearer tokens; role-isolated Socket.IO namespaces and REST endpoints.",
            "state_persistence": "Atomic temp-file + fs.renameSync to data/match-state.json; up to 500 revision snapshots in data/backups/ scanned off-thread via Node Worker; single-instance filesystem lock via data/.server-lock/.",
            "optimistic_concurrency": "expectedRevision checked via store.assertRevision(); STALE (409 / state emit) returned on conflict.",
            "obs_adapter": "lib/obs-adapter.js is a stub EventEmitter emitting sceneChanged; no active OBS WebSocket connection in this version.",
        },
        "scenes": [{"id": sid, "en": en, "zh": zh} for sid, en, zh in scenes],
        "tournament_action_types": action_cases,
        "overlay_html_files": overlay_htmls,
        "obs_capture_geometry_1920x1080": {
            "single_view_4_3_webcam": {
                "qualifier_3p": [[64, 300, 576, 432], [672, 300, 576, 432], [1280, 300, 576, 432]],
                "double_elim_2p": [[64, 280, 872, 654], [984, 280, 872, 654]],
            },
            "dual_view_16_9_plus_handcam": {
                "qualifier_capture": [[64, 300, 576, 324], [672, 300, 576, 324], [1280, 300, 576, 324]],
                "qualifier_handcam": [[64, 800, 240, 135], [672, 800, 240, 135], [1280, 800, 240, 135]],
                "double_elim_capture": [[64, 280, 872, 490.5], [984, 280, 872, 490.5]],
                "double_elim_handcam": [[64, 846, 224, 126], [1632, 846, 224, 126]],
            },
            "mask_mechanism": "SVG <mask id='capture-mask'> inside persistent .broadcast-backdrop renders white fill with black <rect data-aperture-key> cutouts clipped inside fixed <svg data-aperture-window> containers.",
        },
        "animation_and_transition_parameters": {
            "motion_js": {
                "DURATION_ms": 550,
                "LOGO_DURATION_ms": 760,
                "ENTRY_DURATION_ms": 560,
                "STAGGER_ms": 65,
                "EASING": "cubic-bezier(.45, 0, .55, 1)",
                "phases": ["exit (560ms left-shift -36px + fade, aperture slide-left + border clip)", "move (760ms persistent branding plane travel)", "enter (560ms right-to-left +36px->0 with linear mask-size reveal, 65ms stagger)"],
                "interruption_policy": "Immediate live DOM commit; active Web Animations cancelled, epoch incremented, outgoing snapshots & apertures freeze in place and start new phase cleanly; reduced-motion settles immediately.",
            },
            "countdown_js": {
                "ENTRY_DURATION_ms": 650,
                "COUNTDOWN_DURATION_ms": 3700,
                "EXIT_DURATION_ms": 650,
                "TOTAL_DURATION_ms": 5000,
                "SWEEP_EASE": "cubic-bezier(.65, 0, .35, 1)",
                "EASE": "cubic-bezier(.22, 1, .36, 1)",
                "clock_sync": "Server-anchored RTT-minimized clock sampling via countdown-sync (3 samples at 40ms, refresh every 30s); startTime aligned to document.timeline.currentTime.",
            },
            "roulette_consts": dict(roulette_consts),
            "final_announcement_consts": dict(fa_consts),
            "final_sequence_consts": dict(fs_consts),
        },
        "manifests_summary": manifests,
        "ui_css_files": ui_css_files,
    }

    OUT_JSON.parent.mkdir(parents=True, exist_ok=True)
    OUT_JSON.write_text(json.dumps(result, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print("Wrote:", OUT_JSON)
    print("Branch:", branch, "SHA:", commit_sha)
    print("Scenes:", len(scenes), "Actions:", len(action_cases), "Tests (JS/Py):", len(js_tests), len(py_tests))


if __name__ == "__main__":
    main()
