#!/usr/bin/env python3
"""
Shared text-to-speech engines for scripts 04 (one MP3 per line) and 05 (whole-episode commute MP3).

Every engine turns one English line into a mono WAV file. Mixing, pauses and MP3 encoding are done
with ffmpeg by the calling script, so the engines stay small and interchangeable.

  kokoro (default)  Kokoro-82M, open weights, runs fully on your own computer, no key, no account.
                    pip install "kokoro>=0.9.4"    (Apache-2.0: kokoro, misaki, model weights)
                    English words it doesn't know fall back to espeak-ng (GPL-3.0), which you
                    install yourself as a separate program: macOS  brew install espeak-ng
                    It is only called as a local tool; nothing from it is copied into this repo or the app.
                    Only American (a) and British (b) voices exist, so Marcus (AU), Priya/Kenji (SG)
                    and Elena (IE) get the closest US/UK voice instead of their own accent.
  edge              Microsoft Edge's online read-aloud voices through the edge-tts package
                    (LGPL-3.0 + MIT). Free and no key, but it is an unofficial interface that
                    Microsoft can change or block at any time, and it needs the internet.
                    Keeps the six accents from config/pipeline_config.json.
  test              Silent tones of realistic length. For checking the pipeline without any TTS install.
"""

import asyncio
import math
import struct
import subprocess
import wave
from pathlib import Path

SAMPLE_RATE = 24000

# Kokoro voice for each character (voice grades from hexgrad/Kokoro-82M VOICES.md)
KOKORO_VOICES = {
    "Alex": "am_michael",     # US male
    "Sarah": "bf_emma",       # UK female
    "Marcus": "bm_george",    # UK male (no Australian voice in Kokoro)
    "Priya": "af_bella",      # US female (no Singapore voice)
    "Kenji": "am_fenrir",     # US male (no Singapore voice)
    "Elena": "bf_isabella",   # UK female (no Irish voice)
    "_narrator": "af_heart",
}
# Edge voices: same as config/pipeline_config.json (characters.*.edge_tts_voice)
EDGE_VOICES = {
    "Alex": "en-US-AndrewMultilingualNeural",
    "Sarah": "en-GB-SoniaNeural",
    "Marcus": "en-AU-WilliamNeural",
    "Priya": "en-SG-LunaNeural",
    "Kenji": "en-SG-WayneNeural",
    "Elena": "en-IE-EmilyNeural",
    "_narrator": "en-US-AvaMultilingualNeural",
}


def write_wav(path: Path, samples, rate: int = SAMPLE_RATE) -> None:
    """samples: iterable of floats in [-1, 1]."""
    path.parent.mkdir(parents=True, exist_ok=True)
    with wave.open(str(path), "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(rate)
        w.writeframes(b"".join(struct.pack("<h", max(-32767, min(32767, int(s * 32767)))) for s in samples))


def wav_seconds(path: Path) -> float:
    with wave.open(str(path), "rb") as w:
        return w.getnframes() / float(w.getframerate())


def silence_wav(path: Path, seconds: float) -> Path:
    if not path.exists():
        n = int(SAMPLE_RATE * max(0.0, seconds))
        path.parent.mkdir(parents=True, exist_ok=True)
        with wave.open(str(path), "wb") as w:
            w.setnchannels(1)
            w.setsampwidth(2)
            w.setframerate(SAMPLE_RATE)
            w.writeframes(b"\x00\x00" * n)
    return path


class KokoroEngine:
    name = "kokoro"

    def __init__(self):
        try:
            from kokoro import KPipeline  # noqa: F401
            import numpy  # noqa: F401
        except ImportError as e:
            raise SystemExit("没有安装 Kokoro：请先运行  pip install \"kokoro>=0.9.4\"  （macOS 还需要  brew install espeak-ng）\n" + str(e))
        self._pipes = {}

    def _pipe(self, voice: str):
        from kokoro import KPipeline
        lang = voice[0]  # 'a' American, 'b' British
        if lang not in self._pipes:
            self._pipes[lang] = KPipeline(lang_code=lang)
        return self._pipes[lang]

    def voice_for(self, speaker: str) -> str:
        return KOKORO_VOICES.get(speaker, KOKORO_VOICES["Alex"])

    def synth(self, text: str, speaker: str, speed: float, out_wav: Path) -> Path:
        import numpy as np
        voice = self.voice_for(speaker)
        chunks = []
        for result in self._pipe(voice)(text, voice=voice, speed=speed, split_pattern=None):
            audio = result[2] if isinstance(result, tuple) else result.audio
            if audio is None:
                continue
            chunks.append(np.asarray(audio.detach().cpu().numpy() if hasattr(audio, "detach") else audio, dtype="float32"))
        if not chunks:
            raise RuntimeError(f"Kokoro returned no audio for: {text[:60]}")
        data = np.concatenate(chunks)
        out_wav.parent.mkdir(parents=True, exist_ok=True)
        pcm = (np.clip(data, -1, 1) * 32767).astype("<i2").tobytes()
        with wave.open(str(out_wav), "wb") as w:
            w.setnchannels(1)
            w.setsampwidth(2)
            w.setframerate(SAMPLE_RATE)
            w.writeframes(pcm)
        return out_wav


class EdgeEngine:
    name = "edge"

    def __init__(self):
        try:
            import edge_tts  # noqa: F401
        except ImportError:
            raise SystemExit("没有安装 edge-tts：请先运行  pip install edge-tts")

    def voice_for(self, speaker: str) -> str:
        return EDGE_VOICES.get(speaker, EDGE_VOICES["Alex"])

    def synth(self, text: str, speaker: str, speed: float, out_wav: Path) -> Path:
        import edge_tts
        rate = f"{round((speed - 1) * 100):+d}%"
        mp3 = out_wav.with_suffix(".edge.mp3")
        for attempt in range(1, 4):
            try:
                asyncio.run(edge_tts.Communicate(text, self.voice_for(speaker), rate=rate).save(str(mp3)))
                break
            except Exception as e:  # network hiccups: retry with backoff
                if attempt == 3:
                    raise RuntimeError(f"edge-tts failed for: {text[:60]} ({e})")
                import time
                time.sleep(2 ** attempt)
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(mp3), "-ac", "1", "-ar", str(SAMPLE_RATE), str(out_wav)], check=True)
        mp3.unlink(missing_ok=True)
        return out_wav


class TestEngine:
    """No real speech: a soft tone whose length follows the word count. Lets you test the pipeline."""
    name = "test"

    def voice_for(self, speaker: str) -> str:
        return "test-" + speaker

    def synth(self, text: str, speaker: str, speed: float, out_wav: Path) -> Path:
        seconds = max(0.6, len(text.split()) * 0.33 / speed)
        freq = 220 + (sum(map(ord, speaker)) % 6) * 40
        n = int(SAMPLE_RATE * seconds)
        write_wav(out_wav, (0.12 * math.sin(2 * math.pi * freq * i / SAMPLE_RATE) for i in range(n)))
        return out_wav


def make_engine(name: str):
    return {"kokoro": KokoroEngine, "edge": EdgeEngine, "test": TestEngine}[name]()


def need_ffmpeg() -> None:
    try:
        subprocess.run(["ffmpeg", "-version"], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    except (OSError, subprocess.CalledProcessError):
        raise SystemExit("找不到 ffmpeg：macOS 请先运行  brew install ffmpeg")
