#!/usr/bin/env python3
"""
Step 1: Batch-generate all 40 episodes of the Global Procurement 2000-Word English Micro-Drama.
- Reads vocab/global_procurement_2000_vocab_balanced.csv & config/pipeline_config.json
- Uses GEMINI_API_KEY (via Gemini REST API, zero heavy SDK lock-in)
- Injects spaced-repetition domain review words from EP(n-1) and EP(n-3)
- Enforces 100% coverage of all 50 target words per episode with automatic retry
- Exports:
    1) episodes/EPXX/EPXX_script.json
    2) episodes/EPXX/EPXX-视频提示词.md (plain-text 9:16 Google Flow silent-video prompts)
    3) CHEATSHEET.md (auto-appended high-frequency workplace phrases)
"""

import argparse
import csv
import json
import os
import re
import sys
import time
import urllib.error
import urllib.request
from pathlib import Path
from typing import Dict, List, Tuple

ROOT = Path(__file__).resolve().parent.parent
VOCAB_CSV = ROOT / "vocab" / "global_procurement_2000_vocab_balanced.csv"
CONFIG_JSON = ROOT / "config" / "pipeline_config.json"
EPISODES_DIR = ROOT / "episodes"
CHEATSHEET_MD = ROOT / "CHEATSHEET.md"


def load_config() -> dict:
    with open(CONFIG_JSON, "r", encoding="utf-8") as f:
        return json.load(f)


def load_episodes_vocab() -> Dict[str, dict]:
    episodes: Dict[str, dict] = {}
    with open(VOCAB_CSV, "r", encoding="utf-8") as f:
        for row in csv.DictReader(f):
            ep_id = row["episode_id"].strip()
            if ep_id not in episodes:
                episodes[ep_id] = {
                    "episode_id": ep_id,
                    "season": row["season"].strip(),
                    "theme": row["episode_theme"].strip(),
                    "all_words": [],
                    "domain_words": [],
                    "general_words": [],
                }
            word = row["word"].strip()
            episodes[ep_id]["all_words"].append(word)
            if row["ngsl_rank"].strip() == "岗位高频词":
                episodes[ep_id]["domain_words"].append(word)
            else:
                episodes[ep_id]["general_words"].append(word)
    return episodes


def get_review_words(ep_id: str, episodes: Dict[str, dict], lookback: List[int], max_words: int) -> List[str]:
    num = int(ep_id.replace("EP", ""))
    review: List[str] = []
    for offset in lookback:
        prev_num = num - offset
        if prev_num >= 1:
            prev_id = f"EP{prev_num:02d}"
            if prev_id in episodes:
                review.extend(episodes[prev_id]["domain_words"][: max(1, max_words // len(lookback))])
    return review[:max_words]


def word_matches_text(word: str, text_lower: str) -> bool:
    """Checks whether target word (or natural inflection/hyphen variant) appears in text."""
    w = word.lower().strip()
    variants = {w, w.replace("-", " "), w.replace("-", "")}
    # Basic English inflectional stem support for regular verbs/nouns
    if re.fullmatch(r"[a-z]+", w) and len(w) >= 2:
        variants.add(w + "s")
        variants.add(w + "es")
    if re.fullmatch(r"[a-z]+", w) and len(w) >= 4:
        variants.add(w + "ed")
        variants.add(w + "ing")
        if w.endswith("e"):
            variants.add(w + "d")
            variants.add(w[:-1] + "ing")
        if w.endswith("y"):
            variants.add(w[:-1] + "ies")
            variants.add(w[:-1] + "ied")
    for v in variants:
        pattern = r"(?<![a-z0-9])" + re.escape(v) + r"(?![a-z0-9])"
        if re.search(pattern, text_lower):
            return True
    # Irregular high-frequency verb helpers
    irregulars = {
        "be": ["am", "is", "are", "was", "were", "been", "being"],
        "have": ["has", "had", "having"],
        "do": ["does", "did", "done", "doing"],
        "go": ["goes", "went", "gone", "going"],
        "get": ["gets", "got", "gotten", "getting"],
        "make": ["makes", "made", "making"],
        "take": ["takes", "took", "taken", "taking"],
        "see": ["sees", "saw", "seen", "seeing"],
        "come": ["comes", "came", "coming"],
        "give": ["gives", "gave", "given", "giving"],
        "find": ["finds", "found", "finding"],
        "think": ["thinks", "thought", "thinking"],
        "tell": ["tells", "told", "telling"],
        "say": ["says", "said", "saying"],
        "know": ["knows", "knew", "known", "knowing"],
        "write": ["writes", "wrote", "written", "writing"],
        "leave": ["leaves", "left", "leaving"],
        "meet": ["meets", "met", "meeting"],
        "keep": ["keeps", "kept", "keeping"],
        "run": ["runs", "ran", "running"],
        "bring": ["brings", "brought", "bringing"],
        "buy": ["buys", "bought", "buying"],
        "pay": ["pays", "paid", "paying"],
        "sell": ["sells", "sold", "selling"],
        "send": ["sends", "sent", "sending"],
        "spend": ["spends", "spent", "spending"],
        "build": ["builds", "built", "building"],
        "cut": ["cuts", "cutting"],
        "set": ["sets", "setting"],
        "put": ["puts", "putting"],
        "hold": ["holds", "held", "holding"],
        "hear": ["hears", "heard", "hearing"],
        "begin": ["begins", "began", "begun", "beginning"],
        "become": ["becomes", "became", "becoming"],
        "lose": ["loses", "lost", "losing"],
        "win": ["wins", "won", "winning"],
        "choose": ["chooses", "chose", "chosen", "choosing"],
        "speak": ["speaks", "spoke", "spoken", "speaking"],
        "break": ["breaks", "broke", "broken", "breaking"],
        "drive": ["drives", "drove", "driven", "driving"],
        "grow": ["grows", "grew", "grown", "growing"],
        "understand": ["understands", "understood", "understanding"],
    }
    for irr in irregulars.get(w, []):
        if re.search(r"(?<![a-z0-9])" + re.escape(irr) + r"(?![a-z0-9])", text_lower):
            return True
    return False


def verify_word_coverage(target_words: List[str], dialogue_lines: List[dict]) -> Tuple[float, List[str]]:
    full_en = " ".join(line.get("en", "") for line in dialogue_lines).lower()
    missing = [w for w in target_words if not word_matches_text(w, full_en)]
    coverage = (len(target_words) - len(missing)) / max(1, len(target_words))
    return coverage, missing


def build_prompt(ep: dict, review_words: List[str], config: dict, missing_retry: List[str] = None) -> str:
    chars = config["characters"]
    char_block = "\n".join(f"- {name}: {info['role']} ({info['accent']})" for name, info in chars.items())
    review_line = ", ".join(review_words) if review_words else "None (first episode)"
    retry_note = ""
    if missing_retry:
        retry_note = (
            f"\nCRITICAL FIX REQUIRED: Your previous draft missed these exact words: {', '.join(missing_retry)}. "
            "You MUST weave EVERY SINGLE ONE of these missing words naturally into the dialogue.\n"
        )

    return f"""You are an expert English second-language acquisition coach and global indirect procurement veteran.
Create a realistic, high-tension 95-to-110-second vertical (9:16) workplace micro-drama episode for an overseas company's Global Procurement Manager.

EPISODE METADATA:
- Episode ID: {ep['episode_id']}
- Season: {ep['season']}
- Theme: {ep['theme']}
- Learner Profile: Can read simple English, but struggles with long complex sentences, connected speech, and speaking under pressure.
- Sentence Rule: Keep EVERY spoken line crisp and punchy (ideally 8 to 15 words per line, natural spoken workplace English, NO convoluted academic clauses).
- Total Spoken Word Count: 220 to 270 English words across 16 to 22 dialogue turns.

CHARACTERS (use 2 to 3 characters per episode; Alex MUST appear as the protagonist):
{char_block}

MANDATORY 50 TARGET WORDS (100% MUST APPEAR in the English dialogue; natural inflections like plural/past tense are allowed):
- 10 Domain Words (Procurement/Finance/IT): {', '.join(ep['domain_words'])}
- 40 General Core Words: {', '.join(ep['general_words'])}

OPTIONAL SPACED-REPETITION REVIEW WORDS (naturally recycle at least 3 of these from earlier episodes):
- {review_line}
{retry_note}
GOOGLE FLOW 9:16 SILENT VIDEO RULES:
- Generate exactly 1 high-impact opening dynamic video scene prompt (8 seconds, Veo 3.1 Lite credit-saving mode, vertical 9:16 aspect ratio, modern light-3D Pixar-inspired corporate animation style).
- Every Flow prompt MUST explicitly specify "silent video, no spoken dialogue, no lip-sync required, expressive body language and visual storytelling".
- Also provide 6 static 9:16 keyframe image prompts (for FFmpeg Ken Burns motion-comic panning across the rest of the episode).

OUTPUT STRICT VALID JSON ONLY (no markdown fences, no commentary) matching this exact schema:
{{
  "episode_id": "{ep['episode_id']}",
  "title_en": "Short punchy English title",
  "title_zh": "精炼中文标题",
  "summary_zh": "一句话剧情简介",
  "dialogue": [
    {{
      "line_id": 1,
      "scene_id": 1,
      "speaker": "Alex",
      "en": "Natural short spoken workplace sentence.",
      "zh": "地道商务中文意译（拒绝机翻）",
      "domain_words_in_line": ["word1"]
    }}
  ],
  "cheatsheet_phrases": [
    {{
      "en": "Reusable meeting/negotiation phrase from this episode",
      "zh": "地道商务中文用法",
      "scenario": "适用场景（如：压价/向CFO汇报/审SLA）"
    }}
  ],
  "flow_silent_prompts": [
    {{
      "scene_id": 1,
      "time_range": "00:00-00:10",
      "duration_sec": 10,
      "prompt_en": "Vertical 9:16, light-3D Pixar-inspired corporate animation..."
    }}
  ],
  "static_keyframe_prompts": [
    {{
      "keyframe_id": 1,
      "scene_id": 1,
      "prompt_en": "Vertical 9:16 still frame..."
    }}
  ]
}}
"""


def call_gemini_api(prompt: str, api_key: str, model: str) -> dict:
    url = f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent"  # key goes in the x-goog-api-key header, never in the URL
    payload = {
        "contents": [{"parts": [{"text": prompt}]}],
        "generationConfig": {
            "temperature": 0.4,
            "responseMimeType": "application/json",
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
    text = raw["candidates"][0]["content"]["parts"][0]["text"].strip()
    if text.startswith("```"):
        text = re.sub(r"^```(?:json)?\s*|\s*```$", "", text, flags=re.DOTALL)
    return json.loads(text)


def export_flow_prompt_md(ep_dir: Path, ep_id: str, data: dict) -> Path:
    md_path = ep_dir / f"{ep_id}-视频提示词.md"
    lines = [
        f"# {ep_id}｜{data.get('title_zh', '')} ({data.get('title_en', '')})",
        "",
        "- **画幅规格:** 9:16 竖屏 (1080x1920)",
        "- **Google Flow 硬规则:** 开启「生成无声视频」，仅出纯净动作与表情画面，绝不在 Flow 中生成英文对白音频。",
        "",
        "## 一、1 段 Google Flow Lite 开场无声动态提示词（8 秒，10 积分省额度版）",
        "",
    ]
    for item in data.get("flow_silent_prompts", []):
        lines.append(f"### Scene {item.get('scene_id')} ({item.get('time_range', '10s')})")
        lines.append("```text")
        lines.append(item.get("prompt_en", "").strip())
        lines.append("```")
        lines.append("")

    lines.append("## 二、6 张 9:16 静态分镜关键帧提示词（交由 FFmpeg Ken Burns 推拉动效）")
    lines.append("")
    for kf in data.get("static_keyframe_prompts", []):
        lines.append(f"### Keyframe {kf.get('keyframe_id')} (Scene {kf.get('scene_id')})")
        lines.append("```text")
        lines.append(kf.get("prompt_en", "").strip())
        lines.append("```")
        lines.append("")

    md_path.write_text("\n".join(lines), encoding="utf-8")
    return md_path


def append_cheatsheet(ep_id: str, data: dict) -> None:
    if not CHEATSHEET_MD.exists():
        CHEATSHEET_MD.write_text("# 全球采购经理高频英文句型速查表 (EP01–EP40)\n\n", encoding="utf-8")
    existing = CHEATSHEET_MD.read_text(encoding="utf-8")
    header = f"## {ep_id}｜{data.get('title_zh', '')}"
    if header in existing:
        return
    block = [header, ""]
    for p in data.get("cheatsheet_phrases", []):
        block.append(f"- **{p.get('en', '')}** — {p.get('zh', '')}（{p.get('scenario', '')}）")
    block.append("")
    with open(CHEATSHEET_MD, "a", encoding="utf-8") as f:
        f.write("\n".join(block) + "\n")


def parse_episode_selection(arg: str, all_ids: List[str]) -> List[str]:
    if arg.lower() == "all":
        return all_ids
    selected = []
    for part in arg.split(","):
        part = part.strip().upper()
        if "-" in part:
            start_s, end_s = part.split("-", 1)
            s_idx = all_ids.index(start_s)
            e_idx = all_ids.index(end_s)
            selected.extend(all_ids[s_idx : e_idx + 1])
        else:
            if part in all_ids:
                selected.append(part)
    return selected


def main() -> None:
    parser = argparse.ArgumentParser(description="Batch generate 40-episode Global Procurement English scripts.")
    parser.add_argument("--episodes", default="all", help="e.g., EP01, EP01-EP10, or all")
    parser.add_argument("--model", default="gemini-2.5-flash", help="Gemini model name")
    parser.add_argument("--max-retries", type=int, default=3, help="Retries when target words are missed")
    parser.add_argument("--force", action="store_true", help="Overwrite existing episodes")
    parser.add_argument("--dry-run", action="store_true", help="Validate vocab & prompts without calling API")
    args = parser.parse_args()

    config = load_config()
    episodes = load_episodes_vocab()
    all_ids = sorted(episodes.keys())
    target_ids = parse_episode_selection(args.episodes, all_ids)

    api_key = os.environ.get("GEMINI_API_KEY", "").strip()
    if not args.dry_run and not api_key:
        print("ERROR: Please set environment variable GEMINI_API_KEY first.", file=sys.stderr)
        sys.exit(1)

    for ep_id in target_ids:
        ep = episodes[ep_id]
        ep_dir = EPISODES_DIR / ep_id
        ep_dir.mkdir(parents=True, exist_ok=True)
        script_path = ep_dir / f"{ep_id}_script.json"

        if script_path.exists() and not args.force and not args.dry_run:
            print(f"[SKIP] {ep_id} already exists ({script_path}). Use --force to regenerate.")
            continue

        review_words = get_review_words(
            ep_id,
            episodes,
            config["learning"]["spaced_repetition_lookback"],
            config["learning"]["spaced_repetition_word_count"],
        )

        if args.dry_run:
            prompt = build_prompt(ep, review_words, config)
            print(f"[DRY-RUN] {ep_id} | {ep['theme']} | words={len(ep['all_words'])} | review={review_words} | prompt_chars={len(prompt)}")
            continue

        missing = None
        best_data = None
        best_cov = -1.0

        for attempt in range(1, args.max_retries + 1):
            prompt = build_prompt(ep, review_words, config, missing_retry=missing)
            try:
                data = call_gemini_api(prompt, api_key, args.model)
            except (urllib.error.URLError, json.JSONDecodeError, KeyError) as exc:
                print(f"[WARN] {ep_id} attempt {attempt} API/parse error: {exc}")
                time.sleep(2)
                continue

            cov, missing = verify_word_coverage(ep["all_words"], data.get("dialogue", []))
            print(f"[CHECK] {ep_id} attempt {attempt}: coverage={cov*100:.1f}% ({50 - len(missing)}/50)")
            if cov > best_cov:
                best_cov = cov
                best_data = data
            if not missing:
                break
            time.sleep(1.5)

        if best_data is None:
            print(f"[FAIL] {ep_id} failed after {args.max_retries} attempts.")
            continue

        best_data["vocab_meta"] = {
            "domain_words": ep["domain_words"],
            "general_words": ep["general_words"],
            "review_words": review_words,
            "coverage_ratio": round(best_cov, 4),
            "missing_words": missing or [],
        }
        script_path.write_text(json.dumps(best_data, ensure_ascii=False, indent=2), encoding="utf-8")
        export_flow_prompt_md(ep_dir, ep_id, best_data)
        append_cheatsheet(ep_id, best_data)
        print(f"[DONE] {ep_id} saved -> {script_path.name} + {ep_id}-视频提示词.md")


if __name__ == "__main__":
    main()
