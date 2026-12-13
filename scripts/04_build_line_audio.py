#!/usr/bin/env python3
"""
Step 4 (v3.1.0): one MP3 per line, for clicking a line in the web app.

Reads episodes/EPxx/EPxx_script.json and writes
    line_audio/EP01/EP01_L001.mp3        normal speed
    line_audio/EP01/EP01_L001_slow.mp3   0.8x for shadowing
In the app: 「设置 · 音频 · 备份」 -> 「选音频文件夹」 -> pick line_audio. The browser caches them.
For listening with the phone locked, use 05_build_episode_audio.py instead (whole episodes).

    pip install "kokoro>=0.9.4"; brew install ffmpeg espeak-ng       # once, on your computer
    python3 scripts/04_build_line_audio.py                            # all 40 episodes, Kokoro (offline)
    python3 scripts/04_build_line_audio.py --eps EP01 EP02 --no-slow
    python3 scripts/04_build_line_audio.py --engine edge              # keep AU/SG/IE accents (online, unofficial)
Existing files are skipped, so a stopped run continues where it left off.
"""

import argparse
import json
import subprocess
import sys
import tempfile
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from tts_engines import make_engine, need_ffmpeg  # noqa: E402

ROOT = Path(__file__).resolve().parent.parent


def main():
    ap = argparse.ArgumentParser(description="One MP3 per line")
    ap.add_argument("--engine", choices=["kokoro", "edge", "test"], default="kokoro")
    ap.add_argument("--eps", nargs="*")
    ap.add_argument("--no-slow", action="store_true")
    ap.add_argument("--out", default=str(ROOT / "line_audio"))
    a = ap.parse_args()
    need_ffmpeg()
    engine = make_engine(a.engine)
    ids = a.eps or [f"EP{i:02d}" for i in range(1, 41)]
    tmp = Path(tempfile.mkdtemp(prefix="gpe_lines_"))
    made = skipped = failed = 0
    for ep_id in ids:
        ep = json.loads((ROOT / "episodes" / ep_id / f"{ep_id}_script.json").read_text(encoding="utf-8"))
        for line in ep["dialogue"]:
            base = f"{ep_id}_L{int(line['line_id']):03d}"
            for suffix, speed in [("", 1.0)] + ([] if a.no_slow else [("_slow", 0.8)]):
                mp3 = Path(a.out) / ep_id / f"{base}{suffix}.mp3"
                if mp3.exists() and mp3.stat().st_size > 2000:
                    skipped += 1
                    continue
                mp3.parent.mkdir(parents=True, exist_ok=True)
                wav = tmp / f"{base}{suffix}.wav"
                try:
                    engine.synth(line["en"], line["speaker"], speed, wav)
                    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(wav), "-ac", "1", "-c:a", "libmp3lame",
                                    "-b:a", "64k", "-metadata", f"title={base}{suffix}", str(mp3)], check=True)
                    made += 1
                except Exception as e:  # keep going; a rerun fills the gaps
                    failed += 1
                    print(f"  失败：{mp3.name} — {e}")
                finally:
                    wav.unlink(missing_ok=True)
        print(f"[OK] {ep_id}")
    print(f"完成：新生成 {made}，已存在跳过 {skipped}，失败 {failed}" + ("（重跑会只补失败的）" if failed else "") + f"。输出：{Path(a.out).resolve()}")


if __name__ == "__main__":
    main()
