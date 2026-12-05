import collections
import glob
import json
import math
import os
import struct
from pathlib import Path

ASSETS_ROOT = Path(r"E:\我的文件\arcaea_7.3.1c\assets")
OUT_ROOT = Path(r"C:\Users\yan62\.gemini\antigravity\brain\d55baac0-96c7-4a6a-92b3-d4acf6309168\scratch\Arcaea-Broadcast-Research")
PARSED_JSON = OUT_ROOT / "research" / "parsed" / "csb_parsed.json"
SUMMARY_JSON = OUT_ROOT / "research" / "parsed" / "csb_summary.json"

TWEEN_TYPES = {
    -1: "CustomBezier",
    0: "Linear",
    1: "Sine_EaseIn",
    2: "Sine_EaseOut",
    3: "Sine_EaseInOut",
    4: "Quad_EaseIn",
    5: "Quad_EaseOut",
    6: "Quad_EaseInOut",
    7: "Cubic_EaseIn",
    8: "Cubic_EaseOut",
    9: "Cubic_EaseInOut",
    10: "Quart_EaseIn",
    11: "Quart_EaseOut",
    12: "Quart_EaseInOut",
    13: "Quint_EaseIn",
    14: "Quint_EaseOut",
    15: "Quint_EaseInOut",
    16: "Expo_EaseIn",
    17: "Expo_EaseOut",
    18: "Expo_EaseInOut",
    19: "Circ_EaseIn",
    20: "Circ_EaseOut",
    21: "Circ_EaseInOut",
    22: "Elastic_EaseIn",
    23: "Elastic_EaseOut",
    24: "Elastic_EaseInOut",
    25: "Back_EaseIn",
    26: "Back_EaseOut",
    27: "Back_EaseInOut",
    28: "Bounce_EaseIn",
    29: "Bounce_EaseOut",
    30: "Bounce_EaseInOut",
}


class FbReader:
    def __init__(self, buf: bytes):
        self.b = buf

    def tbl_info(self, off: int):
        vt_rel = struct.unpack_from("<i", self.b, off)[0]
        vt_off = off - vt_rel
        vt_sz, tbl_sz = struct.unpack_from("<HH", self.b, vt_off)
        slots = [struct.unpack_from("<H", self.b, vt_off + 4 + 2 * i)[0] for i in range((vt_sz - 4) // 2)]
        return tbl_sz, slots

    def has(self, slots, idx: int) -> bool:
        return idx < len(slots) and slots[idx] != 0

    def tbl(self, off: int, slots, idx: int) -> int:
        if not self.has(slots, idx):
            return 0
        fo = off + slots[idx]
        rel = struct.unpack_from("<I", self.b, fo)[0]
        return fo + rel if rel else 0

    def str_(self, off: int, slots, idx: int, default: str = "") -> str:
        if not self.has(slots, idx):
            return default
        fo = off + slots[idx]
        rel = struct.unpack_from("<I", self.b, fo)[0]
        so = fo + rel
        ln = struct.unpack_from("<I", self.b, so)[0]
        return self.b[so + 4 : so + 4 + ln].decode("utf-8", "replace")

    def str_vec(self, off: int, slots, idx: int):
        vec = self.tbl(off, slots, idx)
        if not vec:
            return []
        cnt = struct.unpack_from("<I", self.b, vec)[0]
        out = []
        for i in range(cnt):
            elem_fo = vec + 4 + 4 * i
            so = elem_fo + struct.unpack_from("<I", self.b, elem_fo)[0]
            ln = struct.unpack_from("<I", self.b, so)[0]
            out.append(self.b[so + 4 : so + 4 + ln].decode("utf-8", "replace"))
        return out

    def tbl_vec(self, off: int, slots, idx: int):
        vec = self.tbl(off, slots, idx)
        if not vec:
            return []
        cnt = struct.unpack_from("<I", self.b, vec)[0]
        out = []
        for i in range(cnt):
            elem_fo = vec + 4 + 4 * i
            out.append(elem_fo + struct.unpack_from("<I", self.b, elem_fo)[0])
        return out

    def i32(self, off: int, slots, idx: int, default: int = 0) -> int:
        if not self.has(slots, idx):
            return default
        return struct.unpack_from("<i", self.b, off + slots[idx])[0]

    def f32(self, off: int, slots, idx: int, default: float = 0.0) -> float:
        if not self.has(slots, idx):
            return default
        val = struct.unpack_from("<f", self.b, off + slots[idx])[0]
        if math.isnan(val) or math.isinf(val):
            raise ValueError(f"Invalid float at {off + slots[idx]}: {val}")
        return round(float(val), 4)

    def u8(self, off: int, slots, idx: int, default: int = 0) -> int:
        if not self.has(slots, idx):
            return default
        return self.b[off + slots[idx]]

    def bool_(self, off: int, slots, idx: int, default: bool = False) -> bool:
        return bool(self.u8(off, slots, idx, 1 if default else 0))

    def vec2(self, off: int, slots, idx: int, default=(0.0, 0.0)):
        if not self.has(slots, idx):
            return [default[0], default[1]]
        x, y = struct.unpack_from("<ff", self.b, off + slots[idx])
        if math.isnan(x) or math.isnan(y) or math.isinf(x) or math.isinf(y):
            raise ValueError(f"Invalid vec2 at {off + slots[idx]}: {(x, y)}")
        return [round(float(x), 4), round(float(y), 4)]

    def vec4f(self, off: int, slots, idx: int):
        if not self.has(slots, idx):
            return None
        vals = struct.unpack_from("<4f", self.b, off + slots[idx])
        if any(math.isnan(v) or math.isinf(v) for v in vals):
            raise ValueError(f"Invalid vec4f at {off + slots[idx]}: {vals}")
        return [round(float(v), 4) for v in vals]

    def ivec2(self, off: int, slots, idx: int):
        if not self.has(slots, idx):
            return None
        a, b = struct.unpack_from("<ii", self.b, off + slots[idx])
        return [a, b]

    def color_argb(self, off: int, slots, idx: int, default=(255, 255, 255, 255)):
        if not self.has(slots, idx):
            a, r, g, b = default
        else:
            a, r, g, b = self.b[off + slots[idx] : off + slots[idx] + 4]
        return {
            "rgba": [int(r), int(g), int(b), int(a)],
            "hex": f"#{r:02X}{g:02X}{b:02X}",
            "alpha": int(a),
        }

    def resource_data(self, off: int):
        if not off:
            return None
        _, sl = self.tbl_info(off)
        path = self.str_(off, sl, 0, "")
        plist = self.str_(off, sl, 1, "")
        rtype = self.i32(off, sl, 2, 0)
        if not path and not plist:
            return None
        return {"path": path, "plist": plist, "resource_type": rtype}


def parse_widget(fb: FbReader, w_off: int):
    _, sl = fb.tbl_info(w_off)
    return {
        "name": fb.str_(w_off, sl, 0, ""),
        "action_tag": fb.i32(w_off, sl, 1, 0),
        "rotation_skew": fb.vec2(w_off, sl, 2, (0.0, 0.0)),
        "z_order": fb.i32(w_off, sl, 3, 0),
        "visible": fb.bool_(w_off, sl, 4, True),
        "alpha": fb.u8(w_off, sl, 5, 255),
        "tag": fb.i32(w_off, sl, 6, 0),
        "position": fb.vec2(w_off, sl, 7, (0.0, 0.0)),
        "scale": fb.vec2(w_off, sl, 8, (1.0, 1.0)),
        "anchor_point": fb.vec2(w_off, sl, 9, (0.0, 0.0)),
        "color": fb.color_argb(w_off, sl, 10),
        "size": fb.vec2(w_off, sl, 11, (0.0, 0.0)),
        "flip_x": fb.bool_(w_off, sl, 12, False),
        "flip_y": fb.bool_(w_off, sl, 13, False),
        "ignore_size": fb.bool_(w_off, sl, 14, False),
        "touch_enabled": fb.bool_(w_off, sl, 15, False),
    }


def parse_node_tree(fb: FbReader, t_off: int, tag_map: dict, assets_used: set, fonts_used: set):
    _, sl = fb.tbl_info(t_off)
    classname = fb.str_(t_off, sl, 0, "")
    custom_class = fb.str_(t_off, sl, 3, "")
    opt_wrap = fb.tbl(t_off, sl, 2)
    op = 0
    if opt_wrap:
        _, owl = fb.tbl_info(opt_wrap)
        op = fb.tbl(opt_wrap, owl, 0)

    widget = {}
    props = {}
    if op:
        _, osl = fb.tbl_info(op)
        if classname == "Node":
            widget = parse_widget(fb, op)
        else:
            w_off = fb.tbl(op, osl, 0)
            if w_off:
                widget = parse_widget(fb, w_off)

        if classname == "Sprite":
            res = fb.resource_data(fb.tbl(op, osl, 1))
            if res:
                props["file_data"] = res
                if res["path"]:
                    assets_used.add(res["path"])
            blend = fb.ivec2(op, osl, 2)
            if blend:
                props["blend_func"] = blend
        elif classname == "ImageView":
            res = fb.resource_data(fb.tbl(op, osl, 1))
            if res:
                props["file_data"] = res
                if res["path"]:
                    assets_used.add(res["path"])
            if fb.has(osl, 4) and fb.bool_(op, osl, 4, False):
                props["scale9_enabled"] = True
                props["cap_insets"] = fb.vec4f(op, osl, 2)
                props["scale9_size"] = fb.vec2(op, osl, 3)
        elif classname == "Button":
            for k, slot_idx in (("normal", 1), ("pressed", 2), ("disabled", 3)):
                res = fb.resource_data(fb.tbl(op, osl, slot_idx))
                if res:
                    props[f"{k}_data"] = res
                    if res["path"]:
                        assets_used.add(res["path"])
            fres = fb.resource_data(fb.tbl(op, osl, 4))
            fname = fb.str_(op, osl, 5, "")
            if fres or fname:
                props["font"] = fres["path"] if fres else fname
                if props["font"]:
                    fonts_used.add(props["font"])
            txt = fb.str_(op, osl, 6, "")
            if txt:
                props["text"] = txt
            props["font_size"] = fb.i32(op, osl, 7, 14)
            if fb.has(osl, 8):
                props["text_color"] = fb.color_argb(op, osl, 8)
            if fb.has(osl, 11) and fb.bool_(op, osl, 11, False):
                props["scale9_enabled"] = True
                props["cap_insets"] = fb.vec4f(op, osl, 9)
                props["scale9_size"] = fb.vec2(op, osl, 10)
        elif classname == "Text":
            fres = fb.resource_data(fb.tbl(op, osl, 1))
            fname = fb.str_(op, osl, 2, "")
            font_path = fres["path"] if fres else fname
            if font_path:
                props["font"] = font_path
                fonts_used.add(font_path)
            props["font_size"] = fb.i32(op, osl, 3, 20)
            props["text"] = fb.str_(op, osl, 4, "")
            props["area_size"] = [fb.i32(op, osl, 5, 0), fb.i32(op, osl, 6, 0)]
            props["h_alignment"] = fb.i32(op, osl, 7, 0)
            props["v_alignment"] = fb.i32(op, osl, 8, 0)
            if fb.has(osl, 11) and fb.bool_(op, osl, 11, False):
                props["outline_enabled"] = True
                props["outline_color"] = fb.color_argb(op, osl, 12)
                props["outline_size"] = fb.i32(op, osl, 13, 1)
            if fb.has(osl, 14) and fb.bool_(op, osl, 14, False):
                props["shadow_enabled"] = True
                props["shadow_color"] = fb.color_argb(op, osl, 15)
                props["shadow_offset"] = [fb.f32(op, osl, 16, 0.0), fb.f32(op, osl, 17, 0.0)]
                props["shadow_blur"] = fb.i32(op, osl, 18, 0)
        elif classname == "TextField":
            fres = fb.resource_data(fb.tbl(op, osl, 1))
            fname = fb.str_(op, osl, 2, "")
            font_path = fres["path"] if fres else fname
            if font_path:
                props["font"] = font_path
                fonts_used.add(font_path)
            props["font_size"] = fb.i32(op, osl, 3, 20)
            props["text"] = fb.str_(op, osl, 4, "")
            props["placeholder"] = fb.str_(op, osl, 5, "")
        elif classname in ("Panel", "ListView", "ScrollView", "PageView"):
            res = fb.resource_data(fb.tbl(op, osl, 1))
            if res:
                props["bg_image"] = res
                if res["path"]:
                    assets_used.add(res["path"])
            if fb.has(osl, 2):
                props["clip_enabled"] = fb.bool_(op, osl, 2, False)
            if fb.has(osl, 4):
                props["bg_color"] = fb.color_argb(op, osl, 4)
        elif classname == "ProjectNode":
            proj_file = fb.str_(op, osl, 1, "")
            if proj_file:
                props["file_name"] = proj_file
                assets_used.add(proj_file)
            if fb.has(osl, 2):
                props["inner_action_speed"] = fb.f32(op, osl, 2, 1.0)

    if widget.get("action_tag"):
        tag_map[widget["action_tag"]] = {
            "name": widget.get("name", ""),
            "classname": classname,
        }

    children = [
        parse_node_tree(fb, child_off, tag_map, assets_used, fonts_used)
        for child_off in fb.tbl_vec(t_off, sl, 1)
    ]

    node = {
        "classname": classname,
        "custom_class": custom_class,
        "widget": widget,
        "props": props,
        "children": children,
    }
    return node


def parse_easing(fb: FbReader, sub_off: int, ssl, slot_idx: int):
    ed_off = fb.tbl(sub_off, ssl, slot_idx)
    if not ed_off:
        return {"type_id": 0, "type_name": "Linear", "points": []}
    _, esl = fb.tbl_info(ed_off)
    etype = fb.i32(ed_off, esl, 0, 0)
    pts = []
    pvec = fb.tbl(ed_off, esl, 1)
    if pvec:
        cnt = struct.unpack_from("<I", fb.b, pvec)[0]
        for i in range(cnt):
            x, y = struct.unpack_from("<ff", fb.b, pvec + 4 + 8 * i)
            pts.append([round(float(x), 4), round(float(y), 4)])
    return {
        "type_id": etype,
        "type_name": TWEEN_TYPES.get(etype, f"Unknown_{etype}"),
        "points": pts,
    }


def parse_action(fb: FbReader, act_off: int, tag_map: dict, assets_used: set):
    if not act_off:
        return None
    _, asl = fb.tbl_info(act_off)
    duration = fb.i32(act_off, asl, 0, 0)
    speed = fb.f32(act_off, asl, 1, 1.0)
    current_anim = fb.str_(act_off, asl, 3, "")
    timelines = []

    for tl_off in fb.tbl_vec(act_off, asl, 2):
        _, tsl = fb.tbl_info(tl_off)
        prop = fb.str_(tl_off, tsl, 0, "")
        atag = fb.i32(tl_off, tsl, 1, 0)
        frames = []
        for fr_off in fb.tbl_vec(tl_off, tsl, 2):
            _, fsl = fb.tbl_info(fr_off)
            sidx = next((idx for idx, s in enumerate(fsl) if s), None)
            if sidx is None:
                continue
            sub = fb.tbl(fr_off, fsl, sidx)
            _, ssl = fb.tbl_info(sub)
            fidx = fb.i32(sub, ssl, 0, 0)
            tween = fb.bool_(sub, ssl, 1, True)
            rec = {"frame_index": fidx, "tween": tween}

            if sidx == 0:  # PointFrame (Position)
                rec["value"] = fb.vec2(sub, ssl, 2, (0.0, 0.0))
                rec["easing"] = parse_easing(fb, sub, ssl, 3)
            elif sidx == 1:  # ScaleFrame / RotationSkew / AnchorPoint
                rec["value"] = fb.vec2(sub, ssl, 2, (1.0, 1.0) if prop == "Scale" else (0.0, 0.0))
                rec["easing"] = parse_easing(fb, sub, ssl, 3)
            elif sidx == 2:  # ColorFrame
                rec["value"] = fb.color_argb(sub, ssl, 2)
                rec["easing"] = parse_easing(fb, sub, ssl, 3)
            elif sidx == 3:  # TextureFrame
                res = fb.resource_data(fb.tbl(sub, ssl, 2))
                rec["value"] = res
                if res and res["path"]:
                    assets_used.add(res["path"])
                rec["easing"] = parse_easing(fb, sub, ssl, 3)
            elif sidx == 5:  # IntFrame (Alpha)
                rec["value"] = fb.i32(sub, ssl, 2, 255)
                rec["easing"] = parse_easing(fb, sub, ssl, 3)
            elif sidx == 6:  # BoolFrame (VisibleForFrame)
                rec["value"] = fb.bool_(sub, ssl, 2, True)
                rec["easing"] = parse_easing(fb, sub, ssl, 3)
            elif sidx == 7:  # InnerActionFrame
                rec["value"] = {
                    "inner_action_type": fb.i32(sub, ssl, 2, 0),
                    "current_animation_name": fb.str_(sub, ssl, 3, ""),
                    "single_frame_index": fb.i32(sub, ssl, 4, 0),
                }
                rec["easing"] = parse_easing(fb, sub, ssl, 5)
            elif sidx == 8:  # BlendFrame
                rec["value"] = fb.ivec2(sub, ssl, 2)
                rec["easing"] = parse_easing(fb, sub, ssl, 3)
            frames.append(rec)

        target = tag_map.get(atag, {"name": f"tag_{atag}", "classname": "Unknown"})
        timelines.append({
            "property": prop,
            "action_tag": atag,
            "target_name": target["name"],
            "target_classname": target["classname"],
            "frame_count": len(frames),
            "frames": frames,
        })

    return {
        "duration_frames": duration,
        "speed": speed,
        "current_animation_name": current_anim,
        "timeline_count": len(timelines),
        "timelines": timelines,
    }


def count_nodes(node: dict, cls_counter: collections.Counter, text_samples: list, color_counter: collections.Counter, font_size_counter: collections.Counter):
    cls_counter[node["classname"]] += 1
    w = node.get("widget") or {}
    p = node.get("props") or {}
    if w.get("color") and w["color"]["hex"] != "#FFFFFF":
        color_counter[w["color"]["hex"]] += 1
    if node["classname"] == "Text":
        fnt = p.get("font", "")
        fsz = p.get("font_size", 0)
        font_size_counter[(fnt, fsz)] += 1
        if p.get("outline_enabled"):
            color_counter[p["outline_color"]["hex"]] += 1
        if p.get("shadow_enabled"):
            color_counter[p["shadow_color"]["hex"]] += 1
        if len(text_samples) < 500:
            text_samples.append({
                "name": w.get("name", ""),
                "font": fnt,
                "font_size": fsz,
                "text": p.get("text", ""),
                "color": w.get("color", {}).get("hex", ""),
                "outline_hex": p.get("outline_color", {}).get("hex", "") if p.get("outline_enabled") else "",
                "shadow_hex": p.get("shadow_color", {}).get("hex", "") if p.get("shadow_enabled") else "",
            })
    for ch in node.get("children", []):
        count_nodes(ch, cls_counter, text_samples, color_counter, font_size_counter)


def parse_single_csb(path: Path):
    buf = path.read_bytes()
    fb = FbReader(buf)
    root = struct.unpack_from("<I", buf, 0)[0]
    _, rsl = fb.tbl_info(root)
    version = fb.str_(root, rsl, 0, "")
    textures = fb.str_vec(root, rsl, 1)
    texture_pngs = fb.str_vec(root, rsl, 2)
    tag_map = {}
    assets_used = set(textures) | set(texture_pngs)
    fonts_used = set()
    nt_off = fb.tbl(root, rsl, 3)
    node_tree = parse_node_tree(fb, nt_off, tag_map, assets_used, fonts_used) if nt_off else None
    act_off = fb.tbl(root, rsl, 4)
    action = parse_action(fb, act_off, tag_map, assets_used) if act_off else None
    animations = []
    for ai_off in fb.tbl_vec(root, rsl, 5):
        _, asl = fb.tbl_info(ai_off)
        animations.append({
            "name": fb.str_(ai_off, asl, 0, ""),
            "start_frame": fb.i32(ai_off, asl, 1, 0),
            "end_frame": fb.i32(ai_off, asl, 2, 0),
        })
    return {
        "rel_path": f"assets/{path.relative_to(ASSETS_ROOT).as_posix()}",
        "version": version,
        "textures": textures,
        "texture_pngs": texture_pngs,
        "assets_referenced": sorted(assets_used),
        "fonts_referenced": sorted(fonts_used),
        "animations": animations,
        "action": action,
        "node_tree": node_tree,
    }


def main():
    csb_paths = sorted(Path(p) for p in glob.glob(str(ASSETS_ROOT / "**" / "*.csb"), recursive=True))
    parsed_files = []
    errors = []
    cls_counter = collections.Counter()
    image_ref_counter = collections.Counter()
    font_size_counter = collections.Counter()
    color_counter = collections.Counter()
    easing_counter = collections.Counter()
    text_samples = []
    animated_csbs = []

    for p in csb_paths:
        try:
            doc = parse_single_csb(p)
            parsed_files.append(doc)
            local_cls = collections.Counter()
            if doc["node_tree"]:
                count_nodes(doc["node_tree"], local_cls, text_samples, color_counter, font_size_counter)
                cls_counter.update(local_cls)
            for ref in doc["assets_referenced"]:
                if ref.lower().endswith((".png", ".jpg", ".jpeg", ".webp", ".svg")):
                    image_ref_counter[ref] += 1
            act = doc["action"]
            if act and act["timeline_count"] > 0:
                for tl in act["timelines"]:
                    for fr in tl["frames"]:
                        easing_counter[fr["easing"]["type_name"]] += 1
                animated_csbs.append({
                    "rel_path": doc["rel_path"],
                    "duration_frames": act["duration_frames"],
                    "speed": act["speed"],
                    "timeline_count": act["timeline_count"],
                    "animations": doc["animations"],
                    "timeline_properties": sorted({tl["property"] for tl in act["timelines"]}),
                })
        except Exception as exc:
            errors.append({"rel_path": f"assets/{p.relative_to(ASSETS_ROOT).as_posix()}", "error": f"{type(exc).__name__}:{exc}"})

    PARSED_JSON.parent.mkdir(parents=True, exist_ok=True)
    PARSED_JSON.write_text(json.dumps({"schema_version": "1.0", "total": len(parsed_files), "files": parsed_files}, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

    summary = {
        "total_csb_found": len(csb_paths),
        "parsed_ok": len(parsed_files),
        "parse_errors": errors,
        "total_nodes": sum(cls_counter.values()),
        "class_distribution": dict(cls_counter.most_common()),
        "animated_csb_count": len(animated_csbs),
        "animated_csbs": animated_csbs,
        "easing_distribution": dict(easing_counter.most_common()),
        "top_referenced_images": [{"path": k, "csb_count": v} for k, v in image_ref_counter.most_common(60)],
        "font_and_size_distribution": [{"font": k[0], "size": k[1], "count": v} for k, v in font_size_counter.most_common(50)],
        "top_colors": [{"hex": k, "count": v} for k, v in color_counter.most_common(50)],
    }
    SUMMARY_JSON.write_text(json.dumps(summary, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"CSB parsed: {len(parsed_files)}/{len(csb_paths)} | Errors: {len(errors)} | Nodes: {sum(cls_counter.values())} | Animated CSBs: {len(animated_csbs)}")
    print("Easings:", summary["easing_distribution"])


if __name__ == "__main__":
    main()
