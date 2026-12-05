import collections
import glob
import json
import re
from pathlib import Path

from fontTools.ttLib import TTFont

SRC_ROOT = Path(r"E:\我的文件\arcaea_7.3.1c")
ASSETS_ROOT = SRC_ROOT / "assets"
OUT_ROOT = Path(r"C:\Users\yan62\.gemini\antigravity\brain\d55baac0-96c7-4a6a-92b3-d4acf6309168\scratch\Arcaea-Broadcast-Research")
SHADERS_JSON = OUT_ROOT / "research" / "parsed" / "shaders_parsed.json"
FONTS_JSON = OUT_ROOT / "research" / "parsed" / "fonts_parsed.json"
NATIVE_JSON = OUT_ROOT / "research" / "parsed" / "native_refs.json"
REFS_JSON = OUT_ROOT / "research" / "RESOURCE_REFERENCES.json"
CSB_JSON = OUT_ROOT / "research" / "parsed" / "csb_parsed.json"
ATLAS_JSON = OUT_ROOT / "research" / "parsed" / "atlases_parsed.json"


def parse_shaders():
    files = sorted(
        list(ASSETS_ROOT.rglob("*.fsh")) + list(ASSETS_ROOT.rglob("*.vsh")),
        key=lambda p: p.as_posix(),
    )
    items = []
    for p in files:
        rel = f"assets/{p.relative_to(ASSETS_ROOT).as_posix()}"
        src = p.read_text(encoding="utf-8", errors="replace")
        lines = src.splitlines()
        uniforms = re.findall(r"uniform\s+([A-Za-z0-9_]+)\s+([A-Za-z0-9_\[\]]+)\s*;", src)
        varyings = re.findall(r"varying\s+([A-Za-z0-9_]+)\s+([A-Za-z0-9_]+)\s*;", src)
        attrs = re.findall(r"attribute\s+([A-Za-z0-9_]+)\s+([A-Za-z0-9_]+)\s*;", src)
        consts = re.findall(r"const\s+([A-Za-z0-9_]+)\s+([A-Za-z0-9_]+)\s*=\s*([^;]+);", src)
        name = p.name.lower()
        if "transition" in name or "gate" in name:
            cat = "transition_or_gate"
        elif "mask" in name:
            cat = "masking"
        elif "glitch" in name or "chromatic" in name or "ssr" in name:
            cat = "glitch_chromatic_postfx"
        elif "text" in name:
            cat = "typography_effect"
        elif "undying_macula" in name or "deinos" in name:
            cat = "special_story_or_boss_fx"
        else:
            cat = "utility"
        items.append({
            "relpath": rel,
            "shader_type": "vertex" if p.suffix == ".vsh" else "fragment",
            "category": cat,
            "line_count": len(lines),
            "uniforms": [{"type": t, "name": n} for t, n in uniforms],
            "varyings": [{"type": t, "name": n} for t, n in varyings],
            "attributes": [{"type": t, "name": n} for t, n in attrs],
            "consts": [{"type": t, "name": n, "value": v.strip()} for t, n, v in consts],
            "uses_cc_time": "CC_Time" in src,
            "source_preview": "\n".join(lines[:120]),
        })
    SHADERS_JSON.parent.mkdir(parents=True, exist_ok=True)
    SHADERS_JSON.write_text(json.dumps({"total": len(items), "shaders": items}, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    return items


def parse_fonts():
    files = sorted((ASSETS_ROOT / "Fonts").iterdir(), key=lambda p: p.name.lower())
    out = []
    for p in files:
        tt = TTFont(p)
        names = {}
        for r in tt["name"].names:
            if r.nameID in (1, 2, 4, 6, 8, 9, 10, 13, 14) and r.platformID in (3, 1):
                try:
                    val = r.toUnicode()
                except Exception:
                    continue
                if r.nameID not in names or r.platformID == 3:
                    names[r.nameID] = val
        os2 = tt["OS/2"] if "OS/2" in tt else None
        head = tt["head"] if "head" in tt else None
        hhea = tt["hhea"] if "hhea" in tt else None
        cmap = tt.getBestCmap() or {}
        has_latin = any(0x41 <= cp <= 0x5A for cp in cmap)
        has_digits = any(0x30 <= cp <= 0x39 for cp in cmap)
        has_cjk = any(0x4E00 <= cp <= 0x9FFF for cp in cmap)
        has_hiragana = any(0x3040 <= cp <= 0x309F for cp in cmap)
        has_hangul = any(0xAC00 <= cp <= 0xD7AF for cp in cmap)
        out.append({
            "relpath": f"assets/Fonts/{p.name}",
            "file_name": p.name,
            "size_bytes": p.stat().st_size,
            "family": names.get(1, ""),
            "subfamily": names.get(2, ""),
            "full_name": names.get(4, ""),
            "postscript_name": names.get(6, ""),
            "designer": names.get(9, ""),
            "copyright": names.get(0, "") or names.get(10, ""),
            "license_notice": names.get(13, ""),
            "license_url": names.get(14, ""),
            "weight_class": getattr(os2, "usWeightClass", None),
            "units_per_em": getattr(head, "unitsPerEm", None),
            "ascender": getattr(hhea, "ascent", None),
            "descender": getattr(hhea, "descent", None),
            "glyph_count": len(tt.getGlyphOrder()),
            "cmap_codepoints": len(cmap),
            "coverage": {
                "latin": has_latin,
                "digits": has_digits,
                "cjk_unified": has_cjk,
                "japanese_kana": has_hiragana,
                "hangul": has_hangul,
            },
        })
    FONTS_JSON.write_text(json.dumps({"total": len(out), "fonts": out}, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    return out


def parse_native_strings():
    so_path = SRC_ROOT / "lib" / "arm64-v8a" / "libcocos2dcpp.so"
    data = so_path.read_bytes()
    raw_strings = [m.decode("ascii", "ignore") for m in re.findall(rb"[ -~]{4,240}", data)]

    asset_refs = sorted({
        s for s in raw_strings
        if re.search(r"(?:^|/)(?:layouts|img|startup|particle|Fonts|app-data|Default)/|\.(?:csb|fsh|vsh|plist|ttf|otf|svg)$", s)
    })
    shader_uniforms = sorted({
        s for s in raw_strings
        if re.match(r"^u_[A-Za-z0-9_]+$", s)
    })
    ui_scene_symbols = sorted({
        s for s in raw_strings
        if re.search(r"(?:Scene|Layer|Transition|Shutter|BeamTransition|SongSelect|Result|Multiplayer|LinkPlay|Loading|MainMenu|PackSelect|Course|Dialog|Potential|World|Difficulty|Score|Grade|ClearType|TweenType)", s)
        and len(s) <= 96
        and " " not in s
    })
    # Also grab easing strings if present
    easing_symbols = sorted({
        s for s in raw_strings
        if re.search(r"(?:Ease|Tween|Cubic|Sine|Quad|Quart|Quint|Expo)", s) and len(s) <= 72
    })

    out = {
        "binary_relpath": "lib/arm64-v8a/libcocos2dcpp.so",
        "size_bytes": len(data),
        "total_ascii_strings_extracted": len(raw_strings),
        "asset_path_refs_count": len(asset_refs),
        "asset_path_refs": asset_refs,
        "shader_uniform_strings": shader_uniforms,
        "ui_scene_symbols_count": len(ui_scene_symbols),
        "ui_scene_symbols": ui_scene_symbols[:600],
        "easing_symbols": easing_symbols[:200],
    }
    NATIVE_JSON.write_text(json.dumps(out, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    return out


def build_resource_references(shaders, fonts, native):
    csb_data = json.loads(CSB_JSON.read_text(encoding="utf-8"))
    atlas_data = json.loads(ATLAS_JSON.read_text(encoding="utf-8"))

    layout_to_assets = {}
    layout_to_fonts = {}
    asset_to_layouts = collections.defaultdict(list)
    font_to_layouts = collections.defaultdict(list)

    for doc in csb_data["files"]:
        lp = doc["rel_path"]
        imgs = [r if r.startswith("assets/") else f"assets/{r}" for r in doc["assets_referenced"]]
        fnts = [r if r.startswith("assets/") else f"assets/{r}" for r in doc["fonts_referenced"]]
        layout_to_assets[lp] = imgs
        layout_to_fonts[lp] = fnts
        for im in imgs:
            asset_to_layouts[im].append(lp)
        for fn in fnts:
            font_to_layouts[fn].append(lp)

    # Native asset refs normalized to assets/...
    native_norm = set()
    for s in native["asset_path_refs"]:
        norm = s.lstrip("/")
        if not norm.startswith("assets/"):
            norm = f"assets/{norm}"
        native_norm.add(norm)

    # Base <-> 1080 pairs across assets/layouts & assets/img
    all_assets = set()
    for sub in ("layouts", "img"):
        for p in (ASSETS_ROOT / sub).rglob("*"):
            if p.is_file() and p.suffix.lower() in {".png", ".jpg", ".jpeg", ".webp"}:
                all_assets.add(f"assets/{p.relative_to(ASSETS_ROOT).as_posix()}")

    base_to_1080 = {}
    for p in sorted(all_assets):
        if p.startswith("assets/layouts/") and not p.startswith("assets/layouts/1080/"):
            cand = "assets/layouts/1080/" + p[len("assets/layouts/"):]
            if cand in all_assets:
                base_to_1080[p] = cand
        elif p.startswith("assets/img/") and not p.startswith("assets/img/1080/"):
            cand = "assets/img/1080/" + p[len("assets/img/"):]
            if cand in all_assets:
                base_to_1080[p] = cand

    # Also propagate CSB layout refs to paired base/1080 counterpart
    effective_asset_refs = {k: list(v) for k, v in asset_to_layouts.items()}
    for base_p, hd_p in base_to_1080.items():
        combined = sorted(set(asset_to_layouts.get(base_p, []) + asset_to_layouts.get(hd_p, [])))
        if combined:
            effective_asset_refs[base_p] = combined
            effective_asset_refs[hd_p] = combined

    native_matched_existing = sorted(p for p in native_norm if (SRC_ROOT / p).exists())

    refs = {
        "schema_version": "1.0",
        "stats": {
            "csb_layouts": len(csb_data["files"]),
            "unique_assets_referenced_by_csb": len(asset_to_layouts),
            "unique_fonts_referenced_by_csb": len(font_to_layouts),
            "base_to_1080_pairs": len(base_to_1080),
            "native_matched_existing_assets": len(native_matched_existing),
            "shaders_count": len(shaders),
            "fonts_count": len(fonts),
        },
        "layout_to_assets": layout_to_assets,
        "layout_to_fonts": layout_to_fonts,
        "asset_to_layouts": dict(sorted(effective_asset_refs.items())),
        "font_to_layouts": dict(sorted(font_to_layouts.items())),
        "atlas_to_sprites": {
            atlas_data["ingame_atlas"]["plist_relpath"]: atlas_data["ingame_atlas"]["frames"]
        },
        "native_matched_assets": native_matched_existing,
        "native_to_shaders": [s["relpath"] for s in shaders if s["relpath"] in native_norm or Path(s["relpath"]).name in " ".join(native["asset_path_refs"])],
        "base_to_1080_pairs": base_to_1080,
    }
    REFS_JSON.write_text(json.dumps(refs, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    return refs


def main():
    shaders = parse_shaders()
    fonts = parse_fonts()
    native = parse_native_strings()
    refs = build_resource_references(shaders, fonts, native)
    print("Shaders:", len(shaders), "| Fonts:", len(fonts))
    print("Native asset path refs:", native["asset_path_refs_count"], "| matched existing:", refs["stats"]["native_matched_existing_assets"])
    print("CSB->asset refs:", refs["stats"]["unique_assets_referenced_by_csb"], "| 1080 pairs:", refs["stats"]["base_to_1080_pairs"])


if __name__ == "__main__":
    main()
