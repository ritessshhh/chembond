"""Generate Listen in audio using the animation repo's LiveKit TTS environment.

Run from this project:
  ../animation/reel-workflow/.venv/bin/python scripts/generate-call-audio.py

Requires ffmpeg. Credentials stay in ../animation/.env (or --env-file).
Source takes are cached in the ignored build/ directory; only the MP3 and timing
manifest ship with the site. Adapted from animation/reels-3d/tools/voice/tts.py.
"""

import argparse
import asyncio
import hashlib
import json
import os
from pathlib import Path
import re
import subprocess
import wave

import aiohttp
from livekit.agents import inference
from livekit.agents.types import USERDATA_TIMED_TRANSCRIPT

ROOT = Path(__file__).resolve().parents[1]
MODEL = "inworld/inworld-tts-2"
VOICES = {"caller": "Arjun", "agent": "Priya"}
RATE = 0.98
SAMPLE_RATE = 24000
CACHE = ROOT / "build/call-audio"


def load_credentials(path):
    for line in path.read_text().splitlines():
        if "=" not in line or line.lstrip().startswith("#"):
            continue
        key, value = line.split("=", 1)
        if key.strip() in ("LIVEKIT_URL", "LIVEKIT_API_KEY", "LIVEKIT_API_SECRET"):
            os.environ.setdefault(key.strip(), value.strip().strip("\"'"))


def dialogue():
    result = subprocess.run(
        ["node", "--input-type=module", "-e",
         "import { CALL } from './src/components/chembond/config.js'; "
         "console.log(JSON.stringify(CALL.data.lines));"],
        cwd=ROOT, check=True, capture_output=True, text=True,
    )
    return json.loads(result.stdout)


async def synthesize(session, index, line):
    # Keep the on-screen copy intact; spell out the acronym for consistent speech.
    spoken = line["text"].replace("TDS", "T D S")
    voice = VOICES[line["who"]]
    fingerprint = hashlib.sha256(
        json.dumps([MODEL, voice, RATE, spoken]).encode()
    ).hexdigest()[:12]
    stem = CACHE / f"{index + 1:02d}-{voice}-{fingerprint}"
    wav_path, words_path = stem.with_suffix(".wav"), stem.with_suffix(".json")
    if wav_path.exists() and words_path.exists():
        return wav_path, json.loads(words_path.read_text())
    tts = inference.TTS(
        model=MODEL, voice=voice, language="en", http_session=session,
        extra_kwargs={"speaking_rate": RATE, "timestamp_type": "WORD"},
    )
    frames, words = [], []
    try:
        async for event in tts.synthesize(spoken):
            frames.append(event.frame)
            for word in event.frame.userdata.get(USERDATA_TIMED_TRANSCRIPT, []):
                words.append({"text": str(word), "start": word.start_time, "end": word.end_time})
    finally:
        await tts.aclose()
    if not frames:
        raise RuntimeError(f"No audio returned for line {index + 1}")
    with wave.open(str(wav_path), "wb") as output:
        output.setnchannels(frames[0].num_channels)
        output.setsampwidth(2)
        output.setframerate(frames[0].sample_rate)
        for frame in frames:
            output.writeframes(bytes(frame.data))
    words_path.write_text(json.dumps(words, indent=2) + "\n")
    print(f"Generated line {index + 1}: {voice} ({len(words)} word cues)", flush=True)
    return wav_path, words


def align_display_words(text, tokens, offset):
    """Merge punctuation/acronym tokens back into the displayed transcript words."""
    normalize = lambda value: re.sub(r"[^a-z0-9]", "", value.lower())
    spans, cursor = [], 0
    for token in tokens:
        value = normalize(token["text"])
        if not value:
            continue
        spans.append({**token, "from": cursor, "to": cursor + len(value)})
        cursor += len(value)
    if normalize(text) != "".join(normalize(t["text"]) for t in tokens):
        raise ValueError("TTS alignment differs from the displayed transcript")
    words, cursor = [], 0
    for word in text.split():
        end = cursor + len(normalize(word))
        matches = [s for s in spans if s["from"] < end and s["to"] > cursor]
        words.append({"text": word, "start": round(offset + matches[0]["start"], 4),
                      "end": round(offset + matches[-1]["end"], 4)})
        cursor = end
    return words


async def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--env-file", type=Path, default=ROOT.parent / "animation/.env")
    args = parser.parse_args()
    load_credentials(args.env_file)
    CACHE.mkdir(parents=True, exist_ok=True)
    lines = dialogue()
    async with aiohttp.ClientSession() as session:
        # Sequential requests keep generation within the shared account's limits.
        takes = [await synthesize(session, i, line) for i, line in enumerate(lines)]

    pcm = bytearray(bytes(round(0.25 * SAMPLE_RATE) * 2))
    marks = []
    for index, (path, words) in enumerate(takes):
        normalized = subprocess.run(
            ["ffmpeg", "-v", "error", "-i", str(path), "-af",
             "highpass=f=75,loudnorm=I=-18:TP=-2:LRA=7",
             "-ar", str(SAMPLE_RATE), "-ac", "1", "-f", "s16le", "pipe:1"],
            check=True, capture_output=True,
        ).stdout
        start = len(pcm) / (SAMPLE_RATE * 2)
        pcm.extend(normalized)
        end = len(pcm) / (SAMPLE_RATE * 2)
        marks.append({
            "start": round(start, 4), "end": round(end, 4),
            "text": lines[index]["text"], "who": lines[index]["who"],
            "words": align_display_words(lines[index]["text"], words, start),
        })
        gap = 0.5 if index == len(lines) - 1 else 0.32
        pcm.extend(bytes(round(gap * SAMPLE_RATE) * 2))

    duration = len(pcm) / (SAMPLE_RATE * 2)
    output = ROOT / "public/audio/chembond-night-shift.mp3"
    output.parent.mkdir(parents=True, exist_ok=True)
    subprocess.run(
        ["ffmpeg", "-y", "-v", "error", "-f", "s16le", "-ar", str(SAMPLE_RATE),
         "-ac", "1", "-i", "pipe:0", "-c:a", "libmp3lame", "-b:a", "96k",
         "-metadata", "title=ChemBond — night-shift support example", str(output)],
        input=pcm, check=True,
    )
    manifest = ROOT / "src/components/chembond/data/call-audio.json"
    manifest.parent.mkdir(parents=True, exist_ok=True)
    manifest.write_text(json.dumps({
        "src": "/audio/chembond-night-shift.mp3",
        "duration": round(duration, 4), "model": MODEL,
        "voices": VOICES, "marks": marks,
    }, indent=2) + "\n")
    print(f"Saved {output.relative_to(ROOT)}: {duration:.2f}s, {output.stat().st_size // 1024} KB")


if __name__ == "__main__":
    asyncio.run(main())
