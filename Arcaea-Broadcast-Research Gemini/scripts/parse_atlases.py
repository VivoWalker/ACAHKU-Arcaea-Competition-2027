import json
import os
import plistlib
import re
from pathlib import Path
from xml.etree import ElementTree as ET

from PIL import Image, ImageDraw

ASSETS_ROOT = Path(r"E:\我的文件\arcaea_7.3.1c\assets")
OUT_ROOT = Path(r"C:\Users\yan62\.gemini\antigravity\brain\d55baac0-96c7-4a6a-92b3-d4acf6309168\scratch\Arcaea-Broadcast-Research")
EXTRACTED_DIR = OUT_ROOT / "research" / "extracted_sprites"
OUT_JSON = OUT_ROOT / "research" / "parsed" / "atlases_parsed.json"


def parse_brace_nums(s: str):
    return [int(x) for x in re.findall(r"-?\d+", s)]


def extract_ingame_atlas():
    plist_path = ASSETS_ROOT / "img" / "ingame.plist"
    pl = plistlib.loads(plist_path.read_bytes())
    meta = pl["metadata"]
    tex_name = meta.get("realTextureFileName") or meta.get("textureFileName")
    sheet_path = plist_path.parent / tex_name
    sheet = Image.open(sheet_path).convert("RGBA")
    out_dir = EXTRACTED_DIR / "ingame"
    out_dir.mkdir(parents=True, exist_ok=True)

    frames_out = []
    for fname, fmeta in pl["frames"].items():
        # TexturePacker format 3
        tx, ty, tw, th = parse_brace_nums(fmeta["textureRect"])
        ox, oy = parse_brace_nums(fmeta["spriteOffset"])
        sw, sh = parse_brace_nums(fmeta["spriteSourceSize"])
        rotated = bool(fmeta.get("textureRotated", False))

        cw, ch = (th, tw) if rotated else (tw, th)
        crop = sheet.crop((tx, ty, tx + cw, ty + ch))
        if rotated:
            crop = crop.rotate(90, expand=True)

        canvas = Image.new("RGBA", (sw, sh), (0, 0, 0, 0))
        paste_x = int(round((sw - tw) / 2.0 + ox))
        paste_y = int(round((sh - th) / 2.0 - oy))
        canvas.paste(crop, (paste_x, paste_y))

        dest = out_dir / fname
        canvas.save(dest, "PNG")
        # Verify saved PNG opens cleanly
        with Image.open(dest) as chk:
            assert chk.size == (sw, sh)

        frames_out.append({
            "frame_name": fname,
            "extracted_relpath": dest.relative_to(OUT_ROOT).as_posix(),
            "texture_rect": [tx, ty, tw, th],
            "sprite_offset": [ox, oy],
            "sprite_source_size": [sw, sh],
            "rotated": rotated,
        })

    return {
        "plist_relpath": "assets/img/ingame.plist",
        "texture_relpath": f"assets/img/{tex_name}",
        "sheet_size": list(sheet.size),
        "format": meta.get("format"),
        "pixel_format": meta.get("pixelFormat"),
        "frame_count": len(frames_out),
        "frames": frames_out,
    }


def parse_particle_plists():
    plists = [
        "Default/defaultParticle.plist",
        "particle/particle_arc.plist",
        "particle/particle_arc_mirai_light.plist",
        "particle/particle_arc_mirai_conflict.plist",
    ]
    out = []
    for rel in plists:
        p = ASSETS_ROOT / rel
        data = plistlib.loads(p.read_bytes())
        out.append({
            "relpath": f"assets/{rel}",
            "emitter_type": data.get("emitterType"),
            "duration": data.get("duration"),
            "max_particles": data.get("maxParticles"),
            "particle_lifespan": data.get("particleLifespan"),
            "particle_lifespan_var": data.get("particleLifespanVariance"),
            "angle": data.get("angle"),
            "angle_var": data.get("angleVariance"),
            "speed": data.get("speed"),
            "speed_var": data.get("speedVariance"),
            "start_size": data.get("startParticleSize"),
            "finish_size": data.get("finishParticleSize"),
            "start_color": [data.get("startColorRed"), data.get("startColorGreen"), data.get("startColorBlue"), data.get("startColorAlpha")],
            "finish_color": [data.get("finishColorRed"), data.get("finishColorGreen"), data.get("finishColorBlue"), data.get("finishColorAlpha")],
            "blend_func_src": data.get("blendFuncSource"),
            "blend_func_dst": data.get("blendFuncDestination"),
            "texture_file_name": data.get("textureFileName", ""),
            "has_embedded_texture_data": "textureImageData" in data,
        })
    return out


def parse_spine_atlases():
    atlases = [
        "models/char/102/Amiya_Arcaea.atlas",
        "models/char/102u/Amiya_Arcaea.atlas",
    ]
    out = []
    for rel in atlases:
        txt = (ASSETS_ROOT / rel).read_text(encoding="utf-8", errors="replace").splitlines()
        pages = []
        region_count = 0
        for ln in txt:
            if ln.endswith(".png"):
                pages.append(ln.strip())
            elif ln and not ln.startswith(" ") and ":" not in ln:
                region_count += 1
        out.append({
            "relpath": f"assets/{rel}",
            "priority": "P2",
            "pages": pages,
            "region_count": region_count,
        })
    return out


def parse_shape_mask_svg():
    rel = "img/multiplayer/shape-mask.svg"
    p = ASSETS_ROOT / rel
    raw = p.read_text(encoding="utf-8")
    security = {
        "has_script_tag": "<script" in raw.lower(),
        "has_event_handler": bool(re.search(r"\bon[a-z]+\s*=", raw, re.I)),
        "has_external_url": bool(re.search(r"https?://", re.sub(r'xmlns(?::[a-z0-9_-]+)?="http://www\.w3\.org/[^"]*"', "", raw, flags=re.I), re.I)),
    }
    root = ET.fromstring(raw)
    w = float(root.attrib.get("width", "0"))
    h = float(root.attrib.get("height", "0"))
    viewbox = root.attrib.get("viewBox", "")
    # Parse exact polygon path: M2.531,700.369l1054.4,0L1118.14,588.3,959.2,314l-956.667,0V700.369Z
    # Translate(-2.531 -314)
    # Vertices in viewBox coords:
    pts = [
        (0.0, 386.369),
        (1054.4, 386.369),
        (1118.14 - 2.531, 588.3 - 314.0),
        (959.2 - 2.531, 0.0),
        (0.0, 0.0),
    ]
    import math
    edge_angles = []
    for i in range(len(pts)):
        x1, y1 = pts[i]
        x2, y2 = pts[(i + 1) % len(pts)]
        dx, dy = x2 - x1, y2 - y1
        ang = math.degrees(math.atan2(dy, dx))
        edge_angles.append({"from": [round(x1, 3), round(y1, 3)], "to": [round(x2, 3), round(y2, 3)], "angle_deg": round(ang, 2)})

    # Rasterize preview PNG (exact 1:1 rounded pixel canvas)
    prev_dir = EXTRACTED_DIR / "svg_previews"
    prev_dir.mkdir(parents=True, exist_ok=True)
    prev_path = prev_dir / "shape-mask.png"
    cw, ch = int(round(w)), int(round(h))
    img = Image.new("RGBA", (cw, ch), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)
    draw.polygon(pts, fill=(76, 69, 85, 255))
    img.save(prev_path, "PNG")

    return {
        "relpath": f"assets/{rel}",
        "width": w,
        "height": h,
        "viewBox": viewbox,
        "fill_hex": "#4C4555",
        "vertices": [[round(x, 3), round(y, 3)] for x, y in pts],
        "edge_angles": edge_angles,
        "security_check": security,
        "preview_png_relpath": prev_path.relative_to(OUT_ROOT).as_posix(),
    }


def main():
    res = {
        "schema_version": "1.0",
        "ingame_atlas": extract_ingame_atlas(),
        "particle_plists": parse_particle_plists(),
        "spine_atlases": parse_spine_atlases(),
        "svg_masks": [parse_shape_mask_svg()],
    }
    OUT_JSON.parent.mkdir(parents=True, exist_ok=True)
    OUT_JSON.write_text(json.dumps(res, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print("Ingame atlas frames extracted:", res["ingame_atlas"]["frame_count"])
    print("Particles parsed:", len(res["particle_plists"]))
    print("SVG shape-mask angles:", [e["angle_deg"] for e in res["svg_masks"][0]["edge_angles"]])


if __name__ == "__main__":
    main()
