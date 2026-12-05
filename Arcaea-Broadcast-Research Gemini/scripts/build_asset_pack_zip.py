#!/usr/bin/env python3
"""Build and independently verify Arcaea-UI-Asset-Pack.zip (WP-09)."""

from __future__ import annotations

import hashlib
import json
import re
import shutil
import sys
import xml.etree.ElementTree as ET
import zipfile
from pathlib import Path
from PIL import Image

SROOT = Path(__file__).resolve().parent.parent
ASSET_PACK = SROOT / "asset_pack"
ZIP_PATH = SROOT / "Arcaea-UI-Asset-Pack.zip"
EXTRACT_DIR = SROOT.parent / "_zip_extract_test"
REPORT_PATH = SROOT / "research" / "parsed" / "zip_verification.json"

REQUIRED_DOCS = [
    "README.md",
    "LICENSE_AND_PROVENANCE.md",
    "ASSET_CATALOG.md",
    "ASSET_PREVIEW.html",
    "ASSET_MANIFEST.json",
    "ASSET_MANIFEST.csv",
]


def sha256_file(path: Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as f:
        for chunk in iter(lambda: f.read(65536), b""):
            h.update(chunk)
    return h.hexdigest()


def build_zip() -> int:
    if not ASSET_PACK.is_dir():
        raise FileNotFoundError(f"Missing asset_pack directory: {ASSET_PACK}")

    all_files = sorted(p for p in ASSET_PACK.rglob("*") if p.is_file())
    with zipfile.ZipFile(ZIP_PATH, "w", compression=zipfile.ZIP_DEFLATED, compresslevel=6) as zf:
        for p in all_files:
            arcname = p.relative_to(ASSET_PACK).as_posix()
            zf.write(p, arcname)
    return len(all_files)


def verify_zip(packed_count: int) -> dict:
    if EXTRACT_DIR.exists():
        shutil.rmtree(EXTRACT_DIR)
    EXTRACT_DIR.mkdir(parents=True, exist_ok=True)

    try:
        with zipfile.ZipFile(ZIP_PATH, "r") as zf:
            bad_member = zf.testzip()
            if bad_member is not None:
                raise RuntimeError(f"ZIP CRC error on member: {bad_member}")
            zip_entries = zf.namelist()
            zf.extractall(EXTRACT_DIR)

        missing_docs = [d for d in REQUIRED_DOCS if not (EXTRACT_DIR / d).is_file()]
        if missing_docs:
            raise RuntimeError(f"Missing root docs inside extracted ZIP: {missing_docs}")

        manifest = json.loads((EXTRACT_DIR / "ASSET_MANIFEST.json").read_text(encoding="utf-8"))
        items = manifest.get("assets", [])
        if len(items) != 470:
            raise RuntimeError(f"Expected 470 curated items in ASSET_MANIFEST.json, got {len(items)}")

        hash_mismatches = []
        image_errors = []
        ext_counts: dict[str, int] = {}

        for item in items:
            rel = item["zip_rel_path"]
            fp = EXTRACT_DIR / rel
            if not fp.is_file():
                image_errors.append(f"Missing extracted file: {rel}")
                continue
            digest = sha256_file(fp)
            if digest != item["sha256"]:
                hash_mismatches.append(rel)
            ext = fp.suffix.lower()
            ext_counts[ext] = ext_counts.get(ext, 0) + 1
            if ext in {".png", ".jpg", ".jpeg", ".webp"}:
                try:
                    with Image.open(fp) as im:
                        im.verify()
                except Exception as exc:
                    image_errors.append(f"{rel}: {exc}")
            elif ext == ".svg":
                try:
                    ET.fromstring(fp.read_text(encoding="utf-8"))
                except Exception as exc:
                    image_errors.append(f"{rel}: {exc}")

        catalog_text = (EXTRACT_DIR / "ASSET_CATALOG.md").read_text(encoding="utf-8")
        cat_links = re.findall(r"!\[[^\]]*\]\(([^)]+)\)", catalog_text)
        broken_catalog_links = [lnk for lnk in cat_links if not (EXTRACT_DIR / lnk).is_file()]

        preview_text = (EXTRACT_DIR / "ASSET_PREVIEW.html").read_text(encoding="utf-8")
        m_assets = re.search(r"const\s+ASSETS\s*=\s*(\[.*?\]);", preview_text, re.S)
        if not m_assets:
            raise RuntimeError("Could not locate const ASSETS array in ASSET_PREVIEW.html")
        preview_items = json.loads(m_assets.group(1))
        preview_paths = [di.get("path") or "" for di in preview_items]
        broken_preview_links = [lnk for lnk in preview_paths if not (EXTRACT_DIR / lnk).is_file()]

        if hash_mismatches or image_errors or broken_catalog_links or broken_preview_links:
            raise RuntimeError(
                f"Verification failed: hashes={len(hash_mismatches)}, imgs={len(image_errors)}, "
                f"cat_links={len(broken_catalog_links)}, preview_links={len(broken_preview_links)}"
            )

        dirs_17 = sorted(p.name for p in EXTRACT_DIR.iterdir() if p.is_dir())
        report = {
            "zip_path": str(ZIP_PATH),
            "zip_size_bytes": ZIP_PATH.stat().st_size,
            "zip_size_mb": round(ZIP_PATH.stat().st_size / (1024 * 1024), 2),
            "packed_file_count": packed_count,
            "zip_entry_count": len(zip_entries),
            "crc_check": "OK",
            "required_docs_present": REQUIRED_DOCS,
            "directories_count": len(dirs_17),
            "directories": dirs_17,
            "curated_asset_count": len(items),
            "ext_counts": ext_counts,
            "sha256_verified_count": len(items) - len(hash_mismatches),
            "image_parse_verified_count": len(items) - len(image_errors),
            "catalog_image_links_checked": len(cat_links),
            "broken_catalog_links": len(broken_catalog_links),
            "preview_asset_paths_checked": len(preview_paths),
            "broken_preview_links": len(broken_preview_links),
            "all_passed": True,
        }
        return report
    finally:
        if EXTRACT_DIR.exists():
            shutil.rmtree(EXTRACT_DIR, ignore_errors=True)


def main() -> int:
    packed_count = build_zip()
    report = verify_zip(packed_count)
    REPORT_PATH.write_text(json.dumps(report, indent=2, ensure_ascii=False), encoding="utf-8")
    print(json.dumps(report, indent=2, ensure_ascii=False))
    return 0


if __name__ == "__main__":
    sys.exit(main())
