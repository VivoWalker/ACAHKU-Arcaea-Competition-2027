import collections
import csv
import hashlib
import json
import os
import struct
from pathlib import Path

import numpy as np
from PIL import Image

SRC_ROOT = Path(r"E:\我的文件\arcaea_7.3.1c")
OUT_ROOT = Path(r"C:\Users\yan62\.gemini\antigravity\brain\d55baac0-96c7-4a6a-92b3-d4acf6309168\scratch\Arcaea-Broadcast-Research")
INVENTORY_CSV = OUT_ROOT / "research" / "FILE_INVENTORY.csv"
SUMMARY_JSON = OUT_ROOT / "research" / "parsed" / "inventory_summary.json"
UNRESOLVED_CSV = OUT_ROOT / "research" / "UNRESOLVED_FILES.csv"

NON_APK_PREFIXES = (".arcaea-broadcast-work/", ".dsh-acl-recovery/")


def sha256_file(path: Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as f:
        for chunk in iter(lambda: f.read(1024 * 1024), b""):
            h.update(chunk)
    return h.hexdigest()


def read_csb_version(head: bytes) -> str:
    try:
        if len(head) < 16:
            return ""
        root_off = struct.unpack_from("<I", head, 0)[0]
        if root_off + 4 > len(head):
            return ""
        vt_rel = struct.unpack_from("<i", head, root_off)[0]
        vt_off = root_off - vt_rel
        if vt_off < 4 or vt_off + 6 > len(head):
            return ""
        vt_size, _ = struct.unpack_from("<HH", head, vt_off)
        if vt_size <= 4:
            return ""
        f0 = struct.unpack_from("<H", head, vt_off + 4)[0]
        if not f0 or root_off + f0 + 4 > len(head):
            return ""
        s_off = root_off + f0 + struct.unpack_from("<I", head, root_off + f0)[0]
        if s_off + 4 > len(head):
            return ""
        s_len = struct.unpack_from("<I", head, s_off)[0]
        if s_len <= 0 or s_len > 32 or s_off + 4 + s_len > len(head):
            return ""
        ver = head[s_off + 4 : s_off + 4 + s_len].decode("ascii", "strict")
        if ver.count(".") == 3 and all(p.isdigit() for p in ver.split(".")):
            return ver
    except Exception:
        return ""
    return ""


def detect_format(path: Path, ext: str, head: bytes) -> str:
    if head.startswith(b"\x89PNG\r\n\x1a\n"):
        return "PNG"
    if head.startswith(b"\xff\xd8\xff"):
        return "JPEG"
    if len(head) >= 12 and head[:4] == b"RIFF" and head[8:12] == b"WEBP":
        return "WEBP"
    if len(head) >= 12 and head[:4] == b"RIFF" and head[8:12] == b"WAVE":
        return "WAV"
    if head.startswith((b"GIF87a", b"GIF89a")):
        return "GIF"
    if head.startswith(b"BM") and ext == ".bmp":
        return "BMP"
    if head.startswith(b"OggS"):
        return "OGG"
    if head.startswith(b"ID3") or (len(head) >= 2 and head[0] == 0xFF and (head[1] & 0xE0) == 0xE0 and ext == ".mp3"):
        return "MP3"
    if len(head) >= 12 and head[4:8] == b"ftyp":
        return "MP4"
    if head.startswith(b"\x00\x01\x00\x00"):
        return "TTF"
    if head.startswith(b"OTTO"):
        return "OTF"
    if head.startswith(b"\x7fELF"):
        return "ELF"
    if head.startswith(b"dex\n"):
        return "DEX"
    if head.startswith(b"PK\x03\x04"):
        return "ZIP"
    if head.startswith(b"\xde\x12\x04\x95") or head.startswith(b"\x95\x04\x12\xde"):
        return "GETTEXT_MO"
    if head.startswith(b"pro\x00"):
        return "ART_PROF"
    if head.startswith(b"prm\x00"):
        return "ART_PROFM"
    if head.startswith(b"bplist00"):
        return "PLIST_BIN"
    if head.startswith(b"\x03\x00\x08\x00") and ext == ".xml":
        return "ANDROID_AXML"
    if head.startswith(b"\x02\x00\x0c\x00") and ext == ".arsc":
        return "ANDROID_ARSC"
    if head.startswith(b"\xca\xfe\xba\xbe"):
        return "JAVA_CLASS_BIN"

    csb_ver = read_csb_version(head)
    if csb_ver:
        return f"CSB_{csb_ver}"

    # Text-based formats
    stripped = head.lstrip(b"\xef\xbb\xbf \t\r\n")
    if stripped.startswith(b"<svg") or (b"<svg" in head[:256] and ext == ".svg"):
        return "SVG"
    if stripped.startswith(b"<?xml") or (ext == ".plist" and b"<plist" in head[:256]):
        if b"<plist" in head[:512]:
            return "PLIST_XML"
        return "XML_TEXT"
    if ext == ".fsh":
        return "GLSL_FSH"
    if ext == ".vsh":
        return "GLSL_VSH"
    if ext == ".atlas":
        return "SPINE_ATLAS"
    if ext == ".aff":
        return "ARCAEA_AFF"
    if ext == ".vns":
        return "ARCAEA_VNS"
    if ext == ".obj":
        return "WAVEFRONT_OBJ"
    if ext == ".mtl":
        return "WAVEFRONT_MTL"
    if ext == ".binarypb":
        return "PROTOBUF_BIN"
    if ext == ".kotlin_builtins":
        return "KOTLIN_BUILTINS"

    if stripped.startswith((b"{", b"[")):
        try:
            with path.open("r", encoding="utf-8-sig") as tf:
                json.load(tf)
            return "JSON"
        except Exception:
            pass

    if ext in {".properties", ".proto", ".textproto", ".txt", ".version", ".coroutineexceptionhandler", ".maindispatcherfactory", ".sf", ".mf", ".rsa"}:
        return f"TEXT_{ext.lstrip('.').upper()}"

    # Check ASCII text fallback for small files
    try:
        sample = path.read_bytes()[:4096]
        if sample and all(b in (9, 10, 13) or 32 <= b <= 126 or b >= 128 for b in sample):
            sample.decode("utf-8")
            return "TEXT_UTF8"
    except Exception:
        pass

    if ext in {".rsa", ".sf"}:
        return f"PKCS7_{ext.lstrip('.').upper()}"

    return "UNKNOWN_BINARY"


def inspect_image(path: Path, fmt: str):
    if fmt == "SVG":
        return "", "", "svg_vector", "alpha_vector"
    if fmt not in {"PNG", "JPEG", "WEBP", "GIF", "BMP"}:
        return "", "", "", ""
    try:
        with Image.open(path) as img:
            w, h = img.size
            mode = img.mode
            if mode in {"RGBA", "LA", "PA"}:
                arr = np.asarray(img)
                alpha_min = int(arr[:, :, -1].min())
                has_alpha = "alpha_transparent" if alpha_min < 255 else "alpha_opaque"
            elif mode == "P" and "transparency" in img.info:
                rgba = img.convert("RGBA")
                arr = np.asarray(rgba)
                alpha_min = int(arr[:, :, -1].min())
                has_alpha = "alpha_transparent" if alpha_min < 255 else "alpha_opaque"
            else:
                has_alpha = "no_alpha"
            return w, h, mode, has_alpha
    except Exception as exc:
        return "", "", "", f"image_error:{type(exc).__name__}"


def classify_apk_file(rel_path: str, ext: str, fmt: str):
    p = rel_path.lower()
    # 1. File type
    if fmt == "SVG":
        file_type = "vector_graphic"
    elif fmt in {"PLIST_XML", "PLIST_BIN", "SPINE_ATLAS"} and (
        p.startswith("assets/img/") or p.startswith("assets/models/")
    ):
        file_type = "texture_atlas"
    elif fmt in {"TTF", "OTF"}:
        file_type = "font"
    elif fmt.startswith("CSB_"):
        if "animation" in p:
            file_type = "animation_timeline"
        else:
            file_type = "ui_layout"
    elif fmt in {"GLSL_FSH", "GLSL_VSH"}:
        file_type = "shader"
    elif fmt in {"PNG", "JPEG", "WEBP", "GIF", "BMP"}:
        file_type = "image_texture"
    elif fmt in {"MP4"}:
        file_type = "video"
    elif fmt in {"OGG", "WAV", "MP3"}:
        file_type = "audio"
    elif fmt == "ARCAEA_AFF":
        file_type = "chart"
    elif fmt in {"ELF", "DEX", "JAVA_CLASS_BIN", "KOTLIN_BUILTINS", "ART_PROF", "ART_PROFM"}:
        file_type = "code_binary"
    elif fmt in {"JSON", "PLIST_XML", "PLIST_BIN", "ANDROID_AXML", "ANDROID_ARSC", "GETTEXT_MO", "PROTOBUF_BIN", "TEXT_PROPERTIES", "TEXT_PROTO", "TEXT_TEXTPROTO", "TEXT_VERSION", "ARCAEA_VNS"}:
        file_type = "config"
    else:
        file_type = "other"

    # 2. Priority, UI Relevance, Inferred Purpose, Analysis Status
    if p.startswith("assets/fonts/"):
        return file_type, "UI/游戏字体文件", "direct_ui", "P0", "pending_deep_parse", ""
    if p.startswith("assets/layouts/"):
        if fmt.startswith("CSB_"):
            return file_type, "Cocos Studio UI 界面布局与动画配置", "direct_ui", "P0", "pending_deep_parse", ""
        return file_type, "游戏 UI 界面图素 (含 1080 高分目录)", "direct_ui", "P0", "pending_visual_review", ""
    if p.startswith("assets/img/"):
        if fmt in {"GLSL_FSH", "GLSL_VSH"}:
            return file_type, "UI/转场/视觉演出 GLSL 着色器", "direct_ui", "P0", "pending_deep_parse", ""
        if fmt == "SVG":
            return file_type, "多人模式矢量斜切遮罩", "direct_ui", "P0", "pending_deep_parse", ""
        if p == "assets/img/ingame.plist" or p in {"assets/img/ingame.png", "assets/img/1080/ingame.png"}:
            return file_type, "游戏内 HUD 纹理图集/描述文件", "direct_ui", "P0", "pending_deep_parse", ""
        if p.startswith(("assets/img/bg/", "assets/img/1080/bg/", "assets/img/scenery/", "assets/img/1080/scenery/")):
            return file_type, "界面或曲目/场景背景图", "indirect_backdrop", "P1", "pending_visual_review", ""
        return file_type, "游戏通用 UI 图形、徽章、渐变或特效纹理", "direct_ui", "P0", "pending_visual_review", ""
    if p == "assets/white.png":
        return file_type, "通用 1x1 白色填充纹理 (UI 着色/遮罩基础)", "direct_ui", "P0", "pending_visual_review", ""
    if p.startswith("assets/startup/"):
        if fmt.startswith("CSB_"):
            return file_type, "启动画面布局与入场动效", "direct_ui", "P1", "pending_deep_parse", ""
        if fmt == "JSON":
            return file_type, "启动任务/活动配置 JSON", "reference_config", "P1", "indexed_parsed_metadata", ""
        return file_type, "标题屏幕与启动演出 UI 图形", "high_ui_reference", "P1", "pending_visual_review", ""
    if p.startswith("assets/particle/") or p.startswith("assets/default/"):
        if fmt == "PLIST_XML":
            return file_type, "Cocos2d 粒子发射器配置", "high_ui_reference", "P1", "pending_deep_parse", ""
        return file_type, "游戏判定/弧线/通用粒子贴图", "high_ui_reference", "P1", "pending_visual_review", ""
    if p.startswith("assets/tl/"):
        return file_type, "多语言本地化翻译词典 (.mo)", "reference_config", "P1", "indexed_metadata_only", ""
    if p.startswith("assets/app-data/"):
        if fmt.startswith("CSB_"):
            return file_type, "剧情/章节选择布局与演出 CSB", "high_ui_reference", "P1", "pending_deep_parse", ""
        if fmt == "JSON":
            return file_type, "剧情/章节索引元数据 JSON", "reference_config", "P1", "indexed_metadata_only", ""
        if fmt in {"PNG", "JPEG"}:
            return file_type, "剧情 CG 或界面横幅参考图", "indirect_reference", "P2", "indexed_metadata_only", ""
        return file_type, "剧情文本脚本或音频资源", "none_or_low", "P3", "skipped_low_relevance", ""
    if p == "assets/char/characters.json":
        return file_type, "搭档角色元数据配置 JSON", "reference_config", "P1", "indexed_metadata_only", ""
    if p.startswith("assets/char/"):
        return file_type, "搭档角色立绘/头像 (按第8.1节默认不入包)", "excluded_character_art", "P2", "indexed_metadata_only", ""
    if p.startswith("assets/songs/"):
        if fmt == "JSON":
            return file_type, "官方曲目/曲包/解锁索引 JSON (packlist/songlist/unlocks)", "reference_config", "P1", "indexed_metadata_only", ""
        if fmt in {"PNG", "JPEG"}:
            return file_type, "歌曲封面 Jacket (按第8.1节默认不入包)", "excluded_song_jacket", "P2", "indexed_metadata_only", ""
        if fmt == "ARCAEA_AFF":
            return file_type, "Arcaea 谱面文件 (.aff)", "none", "P2", "skipped_non_ui_chart", ""
        return file_type, "歌曲音源/预览音频", "none", "P3", "skipped_non_ui_audio", ""
    if p.startswith("assets/models/"):
        return file_type, "Spine 搭档模型或 3D 特效模型", "indirect_reference", "P2", "pending_deep_parse" if fmt == "SPINE_ATLAS" else "indexed_metadata_only", ""
    if p.startswith(("assets/audio/", "assets/voice/")):
        return file_type, "UI/游戏音效或角色语音", "none_audio", "P3", "skipped_non_ui_audio", ""
    if p == "lib/arm64-v8a/libcocos2dcpp.so":
        return file_type, "Arcaea 原生 C++/Cocos2d-x 核心引擎库 (用于提取 UI/动画引用字符串)", "direct_code_ref", "P0", "pending_deep_parse", ""
    if p.startswith("lib/"):
        return file_type, "第三方依赖库或 armeabi-v7a 镜像库", "none", "P3", "skipped_redundant_native_lib", ""
    if p.startswith("res/"):
        return file_type, "Android 应用图标或系统资源", "low_android_res", "P2", "indexed_metadata_only", ""
    if p in {"androidmanifest.xml", "resources.arsc"}:
        return file_type, "Android 包清单与资源索引", "low_android_meta", "P3", "skipped_android_packaging", ""
    if p.startswith(("meta-inf/", "kotlin/", "assets/dexopt/")) or ext in {".dex", ".properties", ".proto", ".bin"}:
        return file_type, "APK 签名/DEX 字节码/第三方 SDK 元数据", "none", "P3", "skipped_third_party_or_bytecode", ""

    if fmt == "UNKNOWN_BINARY":
        return file_type, "未识别二进制文件", "unknown", "P3", "unresolved", "Unknown binary magic signature"
    return file_type, "其他 APK 资源", "low", "P3", "indexed_metadata_only", ""


def main():
    rows = []
    unresolved_rows = []
    sha_to_paths = collections.defaultdict(list)
    total_walked = 0
    apk_count = 0
    non_apk_count = 0
    by_priority = collections.Counter()
    by_type = collections.Counter()
    by_format = collections.Counter()
    by_status = collections.Counter()
    by_topdir = collections.Counter()

    all_entries = []
    for dp, _, fs in os.walk(SRC_ROOT):
        for fn in fs:
            full = Path(dp) / fn
            rel = full.relative_to(SRC_ROOT).as_posix()
            all_entries.append((rel, full))
    all_entries.sort(key=lambda x: x[0])
    total_walked = len(all_entries)

    for idx, (rel, full) in enumerate(all_entries, start=1):
        file_id = f"FILE-{idx:05d}"
        top_dir = rel.split("/")[0] if "/" in rel else "<root>"
        ext = full.suffix.lower() or "<none>"
        size = full.stat().st_size
        sha = sha256_file(full)
        by_topdir[top_dir] += 1

        if rel.startswith(NON_APK_PREFIXES):
            non_apk_count += 1
            fmt = "NON_APK_WORK_ARTIFACT"
            row = {
                "file_id": file_id,
                "file_name": full.name,
                "rel_path": rel,
                "top_dir": top_dir,
                "is_apk_file": "false",
                "extension": ext,
                "detected_format": fmt,
                "size_bytes": size,
                "sha256": sha,
                "file_type": "other",
                "inferred_purpose": "源目录中已存在的非 APK 历史工作目录残留 (按 DEC-001 隔离)",
                "ui_relevance": "none_non_apk_artifact",
                "priority": "P3",
                "analysis_status": "skipped_non_apk_artifact",
                "skip_or_error_reason": "Pre-existing dot-directory dated 2026-11-24 excluded by DEC-001",
                "width": "",
                "height": "",
                "image_mode": "",
                "has_alpha": "",
            }
            by_priority["P3"] += 1
            by_type["other"] += 1
            by_format[fmt] += 1
            by_status["skipped_non_apk_artifact"] += 1
            rows.append(row)
            continue

        apk_count += 1
        try:
            with full.open("rb") as f:
                head = f.read(512)
        except Exception as exc:
            err = f"ReadError:{type(exc).__name__}:{exc}"
            row = {
                "file_id": file_id,
                "file_name": full.name,
                "rel_path": rel,
                "top_dir": top_dir,
                "is_apk_file": "true",
                "extension": ext,
                "detected_format": "UNREADABLE",
                "size_bytes": size,
                "sha256": sha,
                "file_type": "other",
                "inferred_purpose": "无法读取",
                "ui_relevance": "unknown",
                "priority": "P3",
                "analysis_status": "error_unreadable",
                "skip_or_error_reason": err,
                "width": "",
                "height": "",
                "image_mode": "",
                "has_alpha": "",
            }
            rows.append(row)
            unresolved_rows.append({"rel_path": rel, "detected_format": "UNREADABLE", "size_bytes": size, "reason": err})
            by_priority["P3"] += 1
            by_type["other"] += 1
            by_format["UNREADABLE"] += 1
            by_status["error_unreadable"] += 1
            continue

        fmt = detect_format(full, ext, head)
        w, h, mode, has_alpha = inspect_image(full, fmt)
        file_type, purpose, relevance, prio, status, reason = classify_apk_file(rel, ext, fmt)
        if str(has_alpha).startswith("image_error:"):
            status = "error_image_decode"
            reason = str(has_alpha)
            unresolved_rows.append({"rel_path": rel, "detected_format": fmt, "size_bytes": size, "reason": reason})
        elif status == "unresolved":
            unresolved_rows.append({"rel_path": rel, "detected_format": fmt, "size_bytes": size, "reason": reason})

        sha_to_paths[sha].append(rel)
        by_priority[prio] += 1
        by_type[file_type] += 1
        by_format[fmt] += 1
        by_status[status] += 1

        rows.append({
            "file_id": file_id,
            "file_name": full.name,
            "rel_path": rel,
            "top_dir": top_dir,
            "is_apk_file": "true",
            "extension": ext,
            "detected_format": fmt,
            "size_bytes": size,
            "sha256": sha,
            "file_type": file_type,
            "inferred_purpose": purpose,
            "ui_relevance": relevance,
            "priority": prio,
            "analysis_status": status,
            "skip_or_error_reason": reason,
            "width": w,
            "height": h,
            "image_mode": mode,
            "has_alpha": has_alpha,
        })

    assert len(rows) == total_walked, f"Row count mismatch: {len(rows)} != {total_walked}"
    assert all(r["analysis_status"] for r in rows), "Empty analysis_status found"

    INVENTORY_CSV.parent.mkdir(parents=True, exist_ok=True)
    fieldnames = [
        "file_id", "file_name", "rel_path", "top_dir", "is_apk_file", "extension",
        "detected_format", "size_bytes", "sha256", "file_type", "inferred_purpose",
        "ui_relevance", "priority", "analysis_status", "skip_or_error_reason",
        "width", "height", "image_mode", "has_alpha",
    ]
    with INVENTORY_CSV.open("w", newline="", encoding="utf-8-sig") as f:
        wtr = csv.DictWriter(f, fieldnames=fieldnames)
        wtr.writeheader()
        wtr.writerows(rows)

    with UNRESOLVED_CSV.open("w", newline="", encoding="utf-8-sig") as f:
        wtr = csv.DictWriter(f, fieldnames=["rel_path", "detected_format", "size_bytes", "reason"])
        wtr.writeheader()
        wtr.writerows(unresolved_rows)

    dup_groups = {sha: paths for sha, paths in sha_to_paths.items() if len(paths) > 1}
    summary = {
        "source_root": str(SRC_ROOT),
        "total_directory_files": total_walked,
        "genuine_apk_files": apk_count,
        "non_apk_dot_dir_files": non_apk_count,
        "unresolved_or_error_count": len(unresolved_rows),
        "top_dir_counts": dict(by_topdir.most_common()),
        "apk_priority_counts": dict(collections.Counter(r["priority"] for r in rows if r["is_apk_file"] == "true")),
        "apk_file_type_counts": dict(collections.Counter(r["file_type"] for r in rows if r["is_apk_file"] == "true")),
        "apk_detected_format_counts": dict(collections.Counter(r["detected_format"] for r in rows if r["is_apk_file"] == "true").most_common()),
        "apk_analysis_status_counts": dict(collections.Counter(r["analysis_status"] for r in rows if r["is_apk_file"] == "true")),
        "apk_exact_sha256_duplicate_groups_count": len(dup_groups),
        "apk_exact_sha256_redundant_files_count": sum(len(v) - 1 for v in dup_groups.values()),
        "sample_duplicate_groups": list(dup_groups.values())[:20],
    }
    SUMMARY_JSON.parent.mkdir(parents=True, exist_ok=True)
    SUMMARY_JSON.write_text(json.dumps(summary, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

    print(f"Total walked: {total_walked} | Genuine APK: {apk_count} | Non-APK dot-dirs: {non_apk_count}")
    print("APK priority counts:", summary["apk_priority_counts"])
    print("APK file_type counts:", summary["apk_file_type_counts"])
    print("Unresolved count:", len(unresolved_rows))
    print("Duplicate groups (APK):", len(dup_groups), "redundant files:", summary["apk_exact_sha256_redundant_files_count"])


if __name__ == "__main__":
    main()
