#!/usr/bin/env python3
"""
Step 2 (Muse / Local Automation): Build multi-accent audio, bilingual 9:16 ASS subtitles, and final videos.
For each episode EPXX_script.json, generates:
  1) EPXX_normal.mp3           - 1.0x normal speed blind-listening track (-16 LUFS)
  2) EPXX_shadowing_08x.mp3    - 0.8x slow speed + 1.5s silence after each line
  3) EPXX_roleplay_no_alex.mp3 - Alex muted for live negotiation speaking practice
  4) EPXX_bilingual.ass        - 9:16 vertical safe-zone bilingual subtitles (10 domain words highlighted in amber gold)
  5) EPXX_final_bilingual.mp4  - 1080x1920 vertical video with burned-in bilingual ASS subtitles
  6) EPXX_final_blind.mp4      - 1080x1920 vertical video with NO subtitles (for blind review)

Video media sourcing (automatic fallback):
  - If episodes/EPXX/media/ contains Flow silent clips (*.mp4) or keyframes (*.jpg/*.png), stitches them in order.
  - Otherwise generates a clean dark-slate 9:16 study-card background so you can study immediately before Flow renders finish.
"""

import argparse
import asyncio
import json
import re
import shutil
import subprocess
import sys
from pathlib import Path
from typing import List, Tuple

ROOT = Path(__file__).resolve().parent.parent
CONFIG_JSON = ROOT / "config" / "pipeline_config.json"
EPISODES_DIR = ROOT / "episodes"


def load_config() -> dict:
    with open(CONFIG_JSON, "r", encoding="utf-8") as f:
        return json.load(f)


def run_cmd(cmd: List[str]) -> None:
    subprocess.run(cmd, check=True, stdout=subprocess.PIPE, stderr=subprocess.PIPE)


def get_audio_duration_sec(path: Path) -> float:
    out = subprocess.check_output(
        [
            "ffprobe",
            "-v",
            "error",
            "-show_entries",
            "format=duration",
            "-of",
            "default=noprint_wrappers=1:nokey=1",
            str(path),
        ],
        text=True,
    ).strip()
    return float(out)


def make_silence_mp3(out_path: Path, duration_sec: float) -> None:
    run_cmd(
        [
            "ffmpeg",
            "-y",
            "-f",
            "lavfi",
            "-i",
            "anullsrc=r=24000:cl=mono",
            "-t",
            f"{duration_sec:.3f}",
            "-q:a",
            "4",
            str(out_path),
        ]
    )


async def synth_line_edge_tts(text: str, voice: str, rate: str, out_mp3: Path) -> None:
    import edge_tts  # Lazy import so dry-run/ASS checks work without edge-tts installed

    communicate = edge_tts.Communicate(text=text, voice=voice, rate=rate)
    await communicate.save(str(out_mp3))


def format_ass_time(sec: float) -> str:
    cs_total = max(0, int(round(sec * 100)))
    h = cs_total // 360000
    m = (cs_total % 360000) // 6000
    s = (cs_total % 6000) // 100
    cs = cs_total % 100
    return f"{h}:{m:02d}:{s:02d}.{cs:02d}"


def highlight_domain_words_ass(en_text: str, domain_words: List[str], color_ass: str) -> str:
    """Highlights target domain words in amber gold using ASS inline override tags."""
    result = en_text
    # Sort longer terms first to avoid partial substring collisions
    for w in sorted(domain_words, key=len, reverse=True):
        w_clean = w.strip()
        if not w_clean:
            continue
        pattern = re.compile(
            r"(?<![A-Za-z0-9])(" + re.escape(w_clean) + r"(?:s|es|ed|ing)?)(?![A-Za-z0-9])",
            re.IGNORECASE,
        )
        result = pattern.sub(rf"{{\\c{color_ass}&\\b1}}\1{{\\c&H00FFFFFF&\\b0}}", result)
    return result


def build_ass_subtitle(
    timeline: List[Tuple[float, float, dict]],
    domain_words: List[str],
    config: dict,
    out_ass: Path,
) -> None:
    st = config["subtitle_style_9_16"]
    header = f"""[Script Info]
ScriptType: v4.00+
PlayResX: {config['video']['width']}
PlayResY: {config['video']['height']}
WrapStyle: 0
ScaledBorderAndShadow: yes

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: English,{st['font_en']},{st['size_en']},{st['color_en_ass']},&H000000FF,&H00121218,&H80000000,0,0,0,0,100,100,0,0,1,3,1,2,{st['margin_lr']},{st['margin_lr']},{st['margin_bottom_en']},1
Style: Chinese,{st['font_zh']},{st['size_zh']},{st['color_zh_ass']},&H000000FF,&H00121218,&H80000000,0,0,0,0,100,100,0,0,1,2,1,2,{st['margin_lr']},{st['margin_lr']},{st['margin_bottom_zh']},1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""
    events = []
    for start, end, line in timeline:
        s_str = format_ass_time(start)
        e_str = format_ass_time(end)
        speaker = line.get("speaker", "Alex")
        en_hl = highlight_domain_words_ass(line.get("en", ""), domain_words, st["color_domain_highlight_ass"])
        zh = line.get("zh", "").replace("\n", " ")
        events.append(f"Dialogue: 0,{s_str},{e_str},English,{speaker},0,0,0,,{speaker}: {en_hl}")
        events.append(f"Dialogue: 0,{s_str},{e_str},Chinese,{speaker},0,0,0,,{zh}")

    out_ass.write_text(header + "\n".join(events) + "\n", encoding="utf-8")


def concat_and_normalize(mp3_list: List[Path], out_mp3: Path, lufs: int, tmp_dir: Path) -> None:
    list_file = tmp_dir / f"{out_mp3.stem}_concat.txt"
    list_file.write_text("\n".join(f"file '{p.resolve()}'" for p in mp3_list) + "\n", encoding="utf-8")
    raw_mp3 = tmp_dir / f"{out_mp3.stem}_raw.mp3"
    run_cmd(["ffmpeg", "-y", "-f", "concat", "-safe", "0", "-i", str(list_file), "-c:a", "libmp3lame", "-q:a", "3", str(raw_mp3)])
    run_cmd(
        [
            "ffmpeg",
            "-y",
            "-i",
            str(raw_mp3),
            "-af",
            f"loudnorm=I={lufs}:TP=-1.5:LRA=11",
            "-c:a",
            "libmp3lame",
            "-b:a",
            "192k",
            str(out_mp3),
        ]
    )


def render_vertical_videos(
    ep_dir: Path,
    ep_id: str,
    normal_mp3: Path,
    ass_path: Path,
    config: dict,
    tmp_dir: Path,
) -> None:
    w = config["video"]["width"]
    h = config["video"]["height"]
    fps = config["video"]["fps"]
    total_dur = get_audio_duration_sec(normal_mp3)

    media_dir = ep_dir / "media"
    clips = sorted(list(media_dir.glob("*.mp4"))) if media_dir.exists() else []
    images = sorted(list(media_dir.glob("*.jpg")) + list(media_dir.glob("*.png"))) if media_dir.exists() else []

    visual_track = tmp_dir / f"{ep_id}_visual.mp4"

    if clips:
        # Normalize and loop/trim Flow silent clips to exact audio duration
        norm_clips = []
        for idx, clip in enumerate(clips):
            nc = tmp_dir / f"clip_{idx:02d}.mp4"
            run_cmd(
                [
                    "ffmpeg",
                    "-y",
                    "-i",
                    str(clip),
                    "-an",
                    "-vf",
                    f"scale={w}:{h}:force_original_aspect_ratio=increase,crop={w}:{h},fps={fps},format=yuv420p",
                    "-c:v",
                    "libx264",
                    "-preset",
                    "veryfast",
                    "-crf",
                    "20",
                    str(nc),
                ]
            )
            norm_clips.append(nc)
        cfile = tmp_dir / "clips_concat.txt"
        cfile.write_text("\n".join(f"file '{p.resolve()}'" for p in norm_clips) + "\n", encoding="utf-8")
        run_cmd(
            [
                "ffmpeg",
                "-y",
                "-stream_loop",
                "-1",
                "-f",
                "concat",
                "-safe",
                "0",
                "-i",
                str(cfile),
                "-t",
                f"{total_dur:.3f}",
                "-c:v",
                "libx264",
                "-pix_fmt",
                "yuv420p",
                str(visual_track),
            ]
        )
    elif images:
        # Smooth Ken Burns pan/zoom over static keyframes
        per_img = max(3.0, total_dur / len(images))
        frames = int(per_img * fps)
        seg_list = []
        for idx, img in enumerate(images):
            seg = tmp_dir / f"img_{idx:02d}.mp4"
            run_cmd(
                [
                    "ffmpeg",
                    "-y",
                    "-loop",
                    "1",
                    "-i",
                    str(img),
                    "-vf",
                    f"scale={w*2}:{h*2}:force_original_aspect_ratio=increase,crop={w*2}:{h*2},"
                    f"zoompan=z='min(zoom+0.0005,1.08)':d={frames}:x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':s={w}x{h}:fps={fps},"
                    f"format=yuv420p",
                    "-t",
                    f"{per_img:.3f}",
                    "-c:v",
                    "libx264",
                    "-preset",
                    "veryfast",
                    str(seg),
                ]
            )
            seg_list.append(seg)
        ifile = tmp_dir / "imgs_concat.txt"
        ifile.write_text("\n".join(f"file '{p.resolve()}'" for p in seg_list) + "\n", encoding="utf-8")
        run_cmd(
            [
                "ffmpeg",
                "-y",
                "-f",
                "concat",
                "-safe",
                "0",
                "-i",
                str(ifile),
                "-t",
                f"{total_dur:.3f}",
                "-c:v",
                "libx264",
                "-pix_fmt",
                "yuv420p",
                str(visual_track),
            ]
        )
    else:
        # Fallback dark-slate 9:16 mobile study background
        run_cmd(
            [
                "ffmpeg",
                "-y",
                "-f",
                "lavfi",
                "-i",
                f"color=c=#0F172A:s={w}x{h}:r={fps}",
                "-t",
                f"{total_dur:.3f}",
                "-c:v",
                "libx264",
                "-pix_fmt",
                "yuv420p",
                str(visual_track),
            ]
        )

    out_blind = ep_dir / f"{ep_id}_final_blind.mp4"
    out_bilingual = ep_dir / f"{ep_id}_final_bilingual.mp4"

    # Blind-listening video (no subtitles)
    run_cmd(
        [
            "ffmpeg",
            "-y",
            "-i",
            str(visual_track),
            "-i",
            str(normal_mp3),
            "-c:v",
            "copy",
            "-c:a",
            "aac",
            "-b:a",
            "192k",
            "-shortest",
            str(out_blind),
        ]
    )

    # Bilingual highlighted video (ASS burned in)
    ass_escaped = str(ass_path.resolve()).replace("\\", "/").replace(":", "\\:")
    run_cmd(
        [
            "ffmpeg",
            "-y",
            "-i",
            str(visual_track),
            "-i",
            str(normal_mp3),
            "-vf",
            f"ass='{ass_escaped}'",
            "-c:v",
            "libx264",
            "-preset",
            "veryfast",
            "-crf",
            "19",
            "-c:a",
            "aac",
            "-b:a",
            "192k",
            "-shortest",
            str(out_bilingual),
        ]
    )


async def process_episode(ep_dir: Path, config: dict, skip_video: bool) -> None:
    ep_id = ep_dir.name
    script_path = ep_dir / f"{ep_id}_script.json"
    if not script_path.exists():
        print(f"[SKIP] {ep_id}: missing {script_path.name}")
        return

    data = json.loads(script_path.read_text(encoding="utf-8"))
    dialogue = data.get("dialogue", [])
    domain_words = data.get("vocab_meta", {}).get("domain_words", [])
    chars = config["characters"]
    mute_speaker = config["learning"]["roleplay_mute_speaker"]
    slow_rate = config["learning"]["shadowing_rate"]
    pause_sec = config["learning"]["shadowing_pause_ms"] / 1000.0
    lufs = config["video"]["loudness_lufs"]

    tmp_dir = ep_dir / "_tmp_build"
    tmp_dir.mkdir(exist_ok=True)

    short_gap = tmp_dir / "gap_short.mp3"
    shadow_gap = tmp_dir / "gap_shadow.mp3"
    make_silence_mp3(short_gap, 0.35)
    make_silence_mp3(shadow_gap, pause_sec)

    normal_parts: List[Path] = []
    shadow_parts: List[Path] = []
    roleplay_parts: List[Path] = []
    timeline: List[Tuple[float, float, dict]] = []
    cursor = 0.0

    for idx, line in enumerate(dialogue, start=1):
        speaker = line.get("speaker", "Alex")
        voice = chars.get(speaker, chars["Alex"])["edge_tts_voice"]
        en_text = line.get("en", "").strip()
        if not en_text:
            continue

        norm_f = tmp_dir / f"line_{idx:03d}_norm.mp3"
        slow_f = tmp_dir / f"line_{idx:03d}_slow.mp3"
        await synth_line_edge_tts(en_text, voice, "+0%", norm_f)
        await synth_line_edge_tts(en_text, voice, slow_rate, slow_f)

        dur = get_audio_duration_sec(norm_f)
        timeline.append((cursor, cursor + dur, line))
        cursor += dur + 0.35

        normal_parts.extend([norm_f, short_gap])
        shadow_parts.extend([slow_f, shadow_gap])

        if speaker.lower() == mute_speaker.lower():
            # Mute Alex + give 1.2x speaking response window
            mute_f = tmp_dir / f"line_{idx:03d}_mute.mp3"
            make_silence_mp3(mute_f, max(2.0, dur * 1.2))
            roleplay_parts.extend([mute_f, short_gap])
        else:
            roleplay_parts.extend([norm_f, short_gap])

    normal_mp3 = ep_dir / f"{ep_id}_normal.mp3"
    shadow_mp3 = ep_dir / f"{ep_id}_shadowing_08x.mp3"
    roleplay_mp3 = ep_dir / f"{ep_id}_roleplay_no_alex.mp3"
    ass_path = ep_dir / f"{ep_id}_bilingual.ass"

    concat_and_normalize(normal_parts, normal_mp3, lufs, tmp_dir)
    concat_and_normalize(shadow_parts, shadow_mp3, lufs, tmp_dir)
    concat_and_normalize(roleplay_parts, roleplay_mp3, lufs, tmp_dir)
    build_ass_subtitle(timeline, domain_words, config, ass_path)

    if not skip_video:
        render_vertical_videos(ep_dir, ep_id, normal_mp3, ass_path, config, tmp_dir)

    shutil.rmtree(tmp_dir, ignore_errors=True)
    print(f"[DONE] {ep_id} -> 3 audio tracks + ASS subtitle" + ("" if skip_video else " + 2 vertical 9:16 MP4 videos"))


def main() -> None:
    parser = argparse.ArgumentParser(description="Build TTS audio, bilingual ASS subtitles, and 9:16 videos.")
    parser.add_argument("--episodes", default="all", help="e.g., EP01, EP01-EP10, or all")
    parser.add_argument("--skip-video", action="store_true", help="Only build MP3 tracks and ASS subtitles")
    args = parser.parse_args()

    config = load_config()
    all_dirs = sorted(p for p in EPISODES_DIR.iterdir() if p.is_dir() and p.name.startswith("EP"))
    if args.episodes.lower() != "all":
        wanted = set()
        for part in args.episodes.split(","):
            part = part.strip().upper()
            if "-" in part:
                s, e = part.split("-", 1)
                s_n, e_n = int(s.replace("EP", "")), int(e.replace("EP", ""))
                for n in range(s_n, e_n + 1):
                    wanted.add(f"EP{n:02d}")
            else:
                wanted.add(part)
        all_dirs = [d for d in all_dirs if d.name in wanted]

    if not all_dirs:
        print("No episode folders found. Run scripts/01_generate_scripts.py first.")
        sys.exit(0)

    async def runner() -> None:
        for d in all_dirs:
            await process_episode(d, config, args.skip_video)

    asyncio.run(runner())


if __name__ == "__main__":
    main()
