#!/usr/bin/env python3
"""Import the Gemini voice recordings into the web app (v3.2.0).

Input : a folder holding the 40 whole-episode WAVs that Gemini delivered
        (EP01_整集.wav ... or EP01.wav), 24 kHz mono 16-bit, lines joined by exactly 1.000 s of silence.
        config/gemini_audio_manifest.json gives each line's exact length (in samples), taken from
        Gemini's per-line files, so the cut is sample-exact, not a guess from silence detection.

Output (served by GitHub Pages, played by both the desktop and the phone version):
  docs/audio/gemini/EPxx/EPxx_L001.mp3     one clip per line (the app plays these first)
  docs/audio/gemini/full/EPxx_normal.mp3   whole episode, normal speed
  docs/audio/gemini/full/EPxx_slow080.mp3  whole episode, 0.8x speed (pitch kept)
  docs/audio/gemini/full/EPxx_roleplay.mp3 whole episode for role-play: Alex's lines are replaced by a
                                           short beep plus silence 1.3x as long, so you say Alex's line
  docs/audio/gemini/index.json             which episodes / lines exist (the app reads this)

Needs ffmpeg with libmp3lame.  Usage:
  python3 scripts/06_import_gemini_audio.py --src /path/to/输出_音频
"""
import argparse
import json
import shutil
import subprocess
import sys
import tempfile
import wave
from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parents[1]
MANIFEST = ROOT / "config" / "gemini_audio_manifest.json"
OUT = ROOT / "docs" / "audio" / "gemini"
SR = 24000


def ff(*args):
    subprocess.run(["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", *args], check=True)


def write_wav(path: Path, samples: np.ndarray) -> None:
    with wave.open(str(path), "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(samples.astype(np.int16).tobytes())


def find_src(src: Path, ep: str) -> Path:
    for name in (f"{ep}_整集.wav", f"{ep}.wav"):
        if (src / name).exists():
            return src / name
    raise FileNotFoundError(f"{ep}: no {ep}_整集.wav or {ep}.wav in {src}")


def beep(sec=0.18, hz=880):
    t = np.arange(int(SR * sec)) / SR
    env = np.minimum(1, np.minimum(t, sec - t) / 0.02)
    return (np.sin(2 * np.pi * hz * t) * env * 0.25 * 32767).astype(np.int16)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--src", required=True, type=Path)
    ap.add_argument("--quality", default="5", help="libmp3lame VBR quality for line clips (0 best .. 9)")
    args = ap.parse_args()
    if not shutil.which("ffmpeg"):
        sys.exit("ffmpeg not found")
    man = json.loads(MANIFEST.read_text(encoding="utf-8"))
    gap = man["gap_samples"]
    if OUT.exists():
        shutil.rmtree(OUT)
    (OUT / "full").mkdir(parents=True)
    index = {"engine": "gemini", "voices": man["voices"], "episodes": {}}
    with tempfile.TemporaryDirectory() as td:
        td = Path(td)
        for ep, lines in man["episodes"].items():
            with wave.open(str(find_src(args.src, ep))) as w:
                assert (w.getframerate(), w.getnchannels(), w.getsampwidth()) == (SR, 1, 2), f"{ep}: not 24 kHz mono 16-bit"
                x = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16)
            expect = sum(l["samples"] for l in lines) + gap * (len(lines) - 1)
            if len(x) != expect:
                sys.exit(f"{ep}: whole file has {len(x)} samples, manifest expects {expect}; lines would be cut in the wrong place")
            (OUT / ep).mkdir()
            pos = 0
            role = []
            for i, l in enumerate(lines):
                seg = x[pos:pos + l["samples"]]
                pos += l["samples"]
                if i < len(lines) - 1:
                    if np.abs(x[pos:pos + gap]).max() > 200:
                        sys.exit(f"{ep} line {l['line']}: the 1 s gap after it is not silent; manifest does not match")
                    pos += gap
                tmp = td / f"{ep}_{l['line']}.wav"
                write_wav(tmp, seg)
                # 80 ms lead-in (Gemini's clips start right on the first word) and 150 ms tail.
                ff("-i", str(tmp), "-af", "adelay=80:all=1,afade=t=in:d=0.005,apad=pad_dur=0.15",
                   "-ac", "1", "-ar", str(SR), "-c:a", "libmp3lame", "-q:a", args.quality,
                   str(OUT / ep / f"{ep}_L{l['line']:03d}.mp3"))
                if l["speaker"] == "Alex":
                    role.append(np.concatenate([beep(), np.zeros(int(len(seg) * 1.3), dtype=np.int16)]))
                else:
                    role.append(seg)
                if i < len(lines) - 1:
                    role.append(np.zeros(gap, dtype=np.int16))
            whole = td / f"{ep}.wav"
            write_wav(whole, x)
            rp = td / f"{ep}_rp.wav"
            write_wav(rp, np.concatenate(role))
            enc = ["-ac", "1", "-ar", str(SR), "-c:a", "libmp3lame", "-q:a", "6"]
            ff("-i", str(whole), *enc, str(OUT / "full" / f"{ep}_normal.mp3"))
            ff("-i", str(whole), "-af", "atempo=0.8", *enc, str(OUT / "full" / f"{ep}_slow080.mp3"))
            ff("-i", str(rp), *enc, str(OUT / "full" / f"{ep}_roleplay.mp3"))
            index["episodes"][ep] = {"lines": len(lines), "seconds": round(len(x) / SR, 2)}
            print(f"[OK] {ep}: {len(lines)} lines, {len(x) / SR:.2f} s")
    (OUT / "index.json").write_text(json.dumps(index, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    total = sum(p.stat().st_size for p in OUT.rglob("*") if p.is_file())
    print(f"[OK] docs/audio/gemini  {total / 1e6:.1f} MB")


if __name__ == "__main__":
    main()
