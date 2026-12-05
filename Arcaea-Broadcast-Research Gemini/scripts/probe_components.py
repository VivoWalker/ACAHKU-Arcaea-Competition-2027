import json
from pathlib import Path

ROOT = Path(r"C:\Users\yan62\.gemini\antigravity\brain\d55baac0-96c7-4a6a-92b3-d4acf6309168\scratch\Arcaea-Broadcast-Research\research\parsed")
csb = json.loads((ROOT / "csb_parsed.json").read_text(encoding="utf-8"))
by_path = {d["rel_path"]: d for d in csb["files"]}

TARGETS = [
    "assets/startup/StartScreen.csb",
    "assets/layouts/mainmenu/MainMenu.csb",
    "assets/layouts/topbar/TopBar.csb",
    "assets/layouts/songselect/SongSelectionCell.csb",
    "assets/layouts/songselect/DifficultySelector.csb",
    "assets/layouts/songselect/PackSelectCell.csb",
    "assets/layouts/songselect/ScoreHeader.csb",
    "assets/layouts/mainmenu/card/CardLayer.csb",
    "assets/layouts/ingame/IngameUILeft.csb",
    "assets/layouts/ingame/IngameUIRight.csb",
    "assets/layouts/ingame/HpBar.csb",
    "assets/layouts/ingame/PauseOverlay.csb",
    "assets/layouts/ingame/end/GameEnd.csb",
    "assets/layouts/results/Results.csb",
    "assets/layouts/results/RatingChange.csb",
    "assets/layouts/results/Reward.csb",
    "assets/layouts/multiplayer/MultiplayerLobbyBanner.csb",
    "assets/layouts/multiplayer/MultiplayerReadyUpLayer.csb",
    "assets/layouts/multiplayer/MultiplayerInGameLayer.csb",
    "assets/layouts/multiplayer/MultiplayerResultsContent.csb",
    "assets/layouts/dialog/LoadingOverlay.csb",
    "assets/layouts/dialog/Dialog.csb",
    "assets/layouts/dialog/side/SideDialog.csb",
    "assets/layouts/results/AnomalyUnlock.csb",
    "assets/layouts/results/AlterEgoUnlock.csb",
    "assets/layouts/finale/FinaleMajorNodeLayer.csb",
]


def summarize_nodes(node, out, depth=0):
    w = node.get("widget") or {}
    p = node.get("props") or {}
    if depth <= 3:
        rec = f"{'  '*depth}{node['classname']}:{w.get('name','')} pos={w.get('position')} sz={w.get('size')} a={w.get('alpha')}"
        if p.get("file_data"):
            rec += f" img={p['file_data']['path']}"
        if p.get("normal_data"):
            rec += f" btn={p['normal_data']['path']}"
        if node["classname"] == "Text":
            rec += f" font={p.get('font')}@{p.get('font_size')} txt={p.get('text')!r} col={w.get('color',{}).get('hex')}"
        out.append(rec)
    for ch in node.get("children", []):
        summarize_nodes(ch, out, depth + 1)


lines = []
for t in TARGETS:
    doc = by_path.get(t)
    if not doc:
        lines.append(f"MISSING {t}")
        continue
    act = doc.get("action") or {}
    lines.append(f"=== {t} | refs={len(doc['assets_referenced'])} | fonts={doc['fonts_referenced']} | anims={doc['animations']} | dur={act.get('duration_frames')} spd={act.get('speed')} tls={act.get('timeline_count')} ===")
    nlines = []
    if doc.get("node_tree"):
        summarize_nodes(doc["node_tree"], nlines)
    lines.extend(nlines[:18])
    if act.get("timelines"):
        by_n = {}
        for tl in act["timelines"]:
            frs = tl["frames"]
            if frs:
                by_n.setdefault(tl["target_name"], []).append(
                    f"{tl['property']}({frs[0]['frame_index']}->{frs[-1]['frame_index']}:{frs[-1]['easing']['type_name']})"
                )
        for nm, items in list(by_n.items())[:8]:
            lines.append(f"  TL[{nm}]: {', '.join(items[:5])}")

out_p = ROOT / "component_probe.txt"
out_p.write_text("\n".join(lines), encoding="utf-8")
print("Wrote", out_p, "lines:", len(lines))
