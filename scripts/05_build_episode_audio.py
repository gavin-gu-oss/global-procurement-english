#!/usr/bin/env python3
"""
Step 5 (v3.1.0): whole-episode commute MP3s ("通勤磨耳") for listening with the phone locked.

For every episode it makes up to three tracks from episodes/EPxx/EPxx_script.json:
  常速   1.0x, a short pause between lines                  -> just listen
  跟读   0.8x, after each line a gap as long as the line    -> repeat it aloud
  对练   1.0x, Alex's lines replaced by silence              -> you speak Alex's part
Each track opens with the episode number and title, is loudness-normalised (-16 LUFS),
and carries ID3 tags (title, album per mode, track number 1-40, cover picture), so the
Music / Files / any podcast-style player lists them in order and keeps playing on the lock screen.
A .m3u playlist per mode is written too.

Run it on your own computer:
    pip install "kokoro>=0.9.4"            # default engine, open source, offline (see tts_engines.py)
    brew install ffmpeg espeak-ng          # macOS; ffmpeg mixes and encodes, espeak-ng helps Kokoro
    python3 scripts/05_build_episode_audio.py                     # all 40 episodes, all 3 modes
    python3 scripts/05_build_episode_audio.py --eps EP01 EP02     # only some episodes
    python3 scripts/05_build_episode_audio.py --modes 常速 跟读    # only some modes
    python3 scripts/05_build_episode_audio.py --engine edge       # keep the AU/SG/IE accents (online, unofficial)
    python3 scripts/05_build_episode_audio.py --engine test       # no TTS, only checks the pipeline
Finished files are skipped, so you can stop and run it again to continue.
Then copy the commute_audio/<mode>/ folders to your phone (AirDrop to Files, or add them to Music).
"""

import argparse
import json
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from tts_engines import make_engine, need_ffmpeg, silence_wav, wav_seconds  # noqa: E402

ROOT = Path(__file__).resolve().parent.parent
EPISODES_DIR = ROOT / "episodes"
COVER = ROOT / "web-src" / "icons" / "icon-512.png"
MODES = {
    "常速": {"speed": 1.0, "gap": 0.7, "gap_factor": 0.0, "mute": None, "album": "通勤磨耳 · 常速"},
    "跟读": {"speed": 0.8, "gap": 1.0, "gap_factor": 1.0, "mute": None, "album": "通勤磨耳 · 0.8x 跟读"},
    "对练": {"speed": 1.0, "gap": 0.7, "gap_factor": 0.0, "mute": "Alex", "album": "通勤磨耳 · Alex 消音对练"},
}
NUM_WORDS = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten",
             "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen", "twenty",
             "twenty-one", "twenty-two", "twenty-three", "twenty-four", "twenty-five", "twenty-six", "twenty-seven",
             "twenty-eight", "twenty-nine", "thirty", "thirty-one", "thirty-two", "thirty-three", "thirty-four",
             "thirty-five", "thirty-six", "thirty-seven", "thirty-eight", "thirty-nine", "forty"]


def safe(name: str) -> str:
    return "".join(c for c in name if c not in '\\/:*?"<>|').strip()


def decode_dialogue_mp3(src_mp3: Path, speed: float, dst_wav: Path) -> Path:
    af = f"atempo={speed}" if abs(speed - 1.0) > 1e-3 else "anull"
    subprocess.run(
        ["ffmpeg", "-y", "-loglevel", "error", "-i", str(src_mp3), "-af", af, "-ar", "24000", "-ac", "1", str(dst_wav)],
        check=True,
    )
    return dst_wav


def build_track(engine, ep: dict, idx: int, mode: str, out_mp3: Path, work: Path, dialogue_dir: Path | None = None) -> float:
    m = MODES[mode]
    parts = []
    if engine is not None:
        intro = f"Episode {NUM_WORDS[idx]}. {ep['title_en']}."
        parts.append(engine.synth(intro, "_narrator", 1.0, work / "intro.wav"))
        parts.append(silence_wav(work / "sil_1.2.wav", 1.2))
    for line in ep["dialogue"]:
        lid = int(line["line_id"])
        wav = work / f"L{lid:03d}_{m['speed']}.wav"
        if not wav.exists():
            src_mp3 = (dialogue_dir / f"{ep['episode_id']}_L{lid:03d}.mp3") if dialogue_dir else None
            if src_mp3 and src_mp3.exists():
                decode_dialogue_mp3(src_mp3, m["speed"], wav)
            elif engine is not None:
                engine.synth(line["en"], line["speaker"], m["speed"], wav)
            else:
                raise FileNotFoundError(f"Missing dialogue MP3: {src_mp3}")
        dur = wav_seconds(wav)
        if m["mute"] and line["speaker"] == m["mute"]:
            # your turn: silence as long as the line plus one second
            parts.append(silence_wav(work / f"sil_{dur + 1.0:.2f}.wav", dur + 1.0))
            continue
        parts.append(wav)
        gap = max(m["gap"], dur * m["gap_factor"] + (0.5 if m["gap_factor"] else 0))
        parts.append(silence_wav(work / f"sil_{gap:.2f}.wav", gap))
    lst = work / f"concat_{mode}.txt"
    lst.write_text("".join(f"file '{p.resolve().as_posix()}'\n" for p in parts), encoding="utf-8")
    out_mp3.parent.mkdir(parents=True, exist_ok=True)
    title = f"{ep['episode_id']} {ep['title_en']}（{mode}）"
    cmd = ["ffmpeg", "-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", str(lst)]
    if COVER.exists():
        cmd += ["-i", str(COVER), "-map", "0:a", "-map", "1:v", "-c:v", "png", "-disposition:v", "attached_pic",
                "-metadata:s:v", "title=Album cover", "-metadata:s:v", "comment=Cover (front)"]
    cmd += ["-af", "loudnorm=I=-16:TP=-1.5:LRA=11", "-ar", "44100", "-ac", "1", "-c:a", "libmp3lame", "-b:a", "96k",
            "-id3v2_version", "3",
            "-metadata", f"title={title}", "-metadata", f"album=Global Procurement English · {m['album']}",
            "-metadata", "artist=GP English", "-metadata", "album_artist=GP English",
            "-metadata", f"track={idx}/40", "-metadata", "genre=Speech",
            "-metadata", f"comment={ep.get('title_zh', '')}", str(out_mp3)]
    subprocess.run(cmd, check=True)
    return float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of",
                                          "default=noprint_wrappers=1:nokey=1", str(out_mp3)], text=True).strip())


def main():
    ap = argparse.ArgumentParser(description="Whole-episode commute MP3s")
    ap.add_argument("--engine", choices=["kokoro", "edge", "test"], default="kokoro")
    ap.add_argument("--from-dialogue", dest="from_dialogue", default="", help="复用已有真人单句 MP3 目录（如 docs/audio/dialogue）直接拼接整集")
    ap.add_argument("--force", action="store_true", help="强制覆盖已存在的整集 MP3（单句重录后同步用）")
    ap.add_argument("--eps", nargs="*", help="e.g. EP01 EP02 (default: all 40)")
    ap.add_argument("--modes", nargs="*", choices=list(MODES), default=list(MODES))
    ap.add_argument("--out", default=str(ROOT / "commute_audio"))
    ap.add_argument("--keep-temp", action="store_true")
    a = ap.parse_args()
    need_ffmpeg()
    dialogue_dir = Path(a.from_dialogue).resolve() if a.from_dialogue else None
    engine = None if dialogue_dir else make_engine(a.engine)
    ids = a.eps or [f"EP{i:02d}" for i in range(1, 41)]
    out = Path(a.out)
    playlists = {m: [] for m in a.modes}
    total = 0.0
    for ep_id in ids:
        idx = int(ep_id[2:])
        ep = json.loads((EPISODES_DIR / ep_id / f"{ep_id}_script.json").read_text(encoding="utf-8"))
        work = Path(tempfile.gettempdir()) / "gpe_commute" / ("dialogue" if dialogue_dir else a.engine) / ep_id
        work.mkdir(parents=True, exist_ok=True)
        for mode in a.modes:
            mp3 = out / mode / f"{ep_id}_{safe(ep['title_en'])}_{mode}.mp3"
            playlists[mode].append(mp3.name)
            if not a.force and mp3.exists() and mp3.stat().st_size > 20000:
                print(f"  跳过（已存在）{mp3.name}")
                continue
            secs = build_track(engine, ep, idx, mode, mp3, work, dialogue_dir=dialogue_dir)
            total += secs
            print(f"[OK] {mp3.relative_to(out)}  {secs / 60:.1f} 分钟")
        if not a.keep_temp:
            shutil.rmtree(work, ignore_errors=True)
    for mode, names in playlists.items():
        (out / mode).mkdir(parents=True, exist_ok=True)
        (out / mode / f"00_通勤磨耳_{mode}.m3u").write_text("#EXTM3U\n" + "\n".join(names) + "\n", encoding="utf-8")
    print(f"完成：{len(ids)} 集 × {len(a.modes)} 种，本次新生成 {total / 60:.0f} 分钟。输出：{out.resolve()}")


if __name__ == "__main__":
    main()
