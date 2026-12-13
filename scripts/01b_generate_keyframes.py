#!/usr/bin/env python3
"""
Step 1b (v2.0.0): Batch-generate 9:16 vertical static keyframe images for each episode.
- Dynamically loads all 6 locked characters (Alex, Sarah, Marcus, Priya, Kenji, Elena)
  and all 6 locked master scenes (S01-S06) from config/pipeline_config.json.
- Passes character reference sheets from assets/characters/ + scene plates from assets/scenes/
  into Gemini Image API so faces, outfits, and lighting stay locked across all 40 episodes.
- Saves 6 keyframes per episode into episodes/EPXX/media/kf_01.png .. kf_06.png.
"""

import argparse
import base64
import json
import os
import sys
import time
import urllib.error
import urllib.request
from pathlib import Path
from typing import List

ROOT = Path(__file__).resolve().parent.parent
CONFIG_JSON = ROOT / "config" / "pipeline_config.json"
EPISODES_DIR = ROOT / "episodes"


def load_config() -> dict:
    with open(CONFIG_JSON, "r", encoding="utf-8") as f:
        return json.load(f)


def resolve_reference_images(prompt_text: str, cfg: dict) -> List[Path]:
    refs: List[Path] = []
    lower = prompt_text.lower()
    # Attach matched character reference sheets from the 6-character locked cast
    for name, meta in cfg.get("characters", {}).items():
        if name.lower() in lower:
            sheet = ROOT / meta.get("character_sheet", "")
            if sheet.exists():
                refs.append(sheet)
    # Attach matched master scene background plate (S01-S06) if referenced
    for sid, smeta in cfg.get("scenes", {}).items():
        if sid.lower() in lower or any(k in lower for k in smeta.get("file", "").lower().replace("-", " ").split()):
            sp = ROOT / smeta.get("file", "")
            if sp.exists() and sp not in refs:
                refs.append(sp)
                break
    return refs[:4]


def call_gemini_image_api(prompt: str, ref_images: List[Path], api_key: str, model: str) -> bytes:
    url = f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent"  # key goes in the x-goog-api-key header, never in the URL
    parts = [{"text": prompt}]
    for img_path in ref_images:
        if img_path.exists():
            mime = "image/png" if img_path.suffix.lower() == ".png" else "image/jpeg"
            b64 = base64.b64encode(img_path.read_bytes()).decode("ascii")
            parts.append({"inline_data": {"mime_type": mime, "data": b64}})

    payload = {
        "contents": [{"parts": parts}],
        "generationConfig": {
            "responseModalities": ["IMAGE"],
            "imageConfig": {"aspectRatio": "9:16"},
        },
    }
    req = urllib.request.Request(
        url,
        data=json.dumps(payload).encode("utf-8"),
        headers={"Content-Type": "application/json", "x-goog-api-key": api_key},
        method="POST",
    )
    with urllib.request.urlopen(req, timeout=120) as resp:
        raw = json.loads(resp.read().decode("utf-8"))
    for cand in raw.get("candidates", []):
        for part in cand.get("content", {}).get("parts", []):
            inline = part.get("inlineData") or part.get("inline_data")
            if inline and inline.get("data"):
                return base64.b64decode(inline["data"])
    raise RuntimeError("No image bytes returned from Gemini Image API.")


def main() -> None:
    parser = argparse.ArgumentParser(description="v2.0.0 6-character / 6-scene keyframe generator")
    parser.add_argument("--episodes", nargs="+", default=["EP01"], help="Episode IDs, e.g. EP01 EP02")
    parser.add_argument("--model", default="gemini-2.5-flash-image", help="Gemini image model")
    parser.add_argument("--dry-run", action="store_true", help="Print resolved references without calling API")
    args = parser.parse_args()

    cfg = load_config()
    api_key = os.environ.get("GEMINI_API_KEY", "").strip()
    if not args.dry_run and not api_key:
        print("Error: GEMINI_API_KEY environment variable is required (or pass --dry-run).", file=sys.stderr)
        sys.exit(1)

    for ep in args.episodes:
        script_path = EPISODES_DIR / ep / f"{ep}_script.json"
        if not script_path.exists():
            print(f"[SKIP] Missing {script_path}")
            continue
        data = json.loads(script_path.read_text(encoding="utf-8"))
        media_dir = EPISODES_DIR / ep / "media"
        media_dir.mkdir(parents=True, exist_ok=True)
        for kf in data.get("static_keyframe_prompts", []):
            kf_id = int(kf.get("keyframe_id", 1))
            prompt = kf.get("prompt_en", "")
            refs = resolve_reference_images(prompt, cfg)
            out_file = media_dir / f"kf_{kf_id:02d}.png"
            if args.dry_run:
                print(f"[DRY-RUN] {ep} KF{kf_id:02d} -> refs={[r.name for r in refs]}")
                continue
            img_bytes = call_gemini_image_api(prompt, refs, api_key, args.model)
            out_file.write_bytes(img_bytes)
            print(f"[OK] Saved {out_file} ({len(img_bytes)/1024:.1f} KB)")
            time.sleep(1.0)


if __name__ == "__main__":
    main()
