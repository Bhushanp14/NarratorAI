"""
Kokoro TTS Service
Loads a single KPipeline instance at app startup and reuses it for all requests.
"""
import io
import logging
import numpy as np
import soundfile as sf
from pathlib import Path
from django.conf import settings

logger = logging.getLogger(__name__)

# ── Narrator catalogue ────────────────────────────────────────────────────────
NARRATORS = [
    {
        "id":          "af_heart",
        "name":        "Alex",
        "gender":      "Female",
        "accent":      "American",
        "tone":        "Warm & Friendly",
        "description": "A warm, approachable voice perfect for vlogs and storytelling.",
        "color":       "#FF6B9D",
    },
    {
        "id":          "af_nicole",
        "name":        "Nicole",
        "gender":      "Female",
        "accent":      "American",
        "tone":        "Smooth & Professional",
        "description": "Clear, polished delivery ideal for educational content.",
        "color":       "#7C3AED",
    },
    {
        "id":          "af_sky",
        "name":        "Sky",
        "gender":      "Female",
        "accent":      "American",
        "tone":        "Energetic & Upbeat",
        "description": "High-energy tone great for entertainment and reaction videos.",
        "color":       "#06B6D4",
    },
    {
        "id":          "af_bella",
        "name":        "Bella",
        "gender":      "Female",
        "accent":      "American",
        "tone":        "Bold & Confident",
        "description": "Strong, assertive voice suited for opinion pieces and reviews.",
        "color":       "#F59E0B",
    },
    {
        "id":          "am_adam",
        "name":        "Adam",
        "gender":      "Male",
        "accent":      "American",
        "tone":        "Deep & Authoritative",
        "description": "Rich, commanding voice perfect for documentary-style narration.",
        "color":       "#3B82F6",
    },
    {
        "id":          "am_echo",
        "name":        "Echo",
        "gender":      "Male",
        "accent":      "American",
        "tone":        "Calm & Measured",
        "description": "Steady, soothing delivery ideal for meditation and tutorials.",
        "color":       "#10B981",
    },
    {
        "id":          "am_eric",
        "name":        "Eric",
        "gender":      "Male",
        "accent":      "American",
        "tone":        "Conversational & Natural",
        "description": "Relaxed, natural tone that feels like talking to a friend.",
        "color":       "#F97316",
    },
    {
        "id":          "am_liam",
        "name":        "Liam",
        "gender":      "Male",
        "accent":      "American",
        "tone":        "Crisp & Clear",
        "description": "Sharp, articulate voice great for news-style reporting.",
        "color":       "#8B5CF6",
    },
]

NARRATOR_MAP = {n["id"]: n for n in NARRATORS}

# ── Pipeline singleton ────────────────────────────────────────────────────────
_pipeline = None


def get_pipeline():
    global _pipeline
    if _pipeline is None:
        try:
            from kokoro import KPipeline
            logger.info("Loading Kokoro KPipeline (lang_code='a')…")
            _pipeline = KPipeline(lang_code='a')
            logger.info("Kokoro pipeline loaded successfully.")
        except Exception as exc:
            logger.error(f"Failed to load Kokoro pipeline: {exc}")
            raise
    return _pipeline


# ── Audio generation ──────────────────────────────────────────────────────────
def generate_audio(text: str, voice_id: str, job_id: str) -> tuple[Path, float]:
    """
    Runs Kokoro inference and saves the result as a WAV file.
    Returns (absolute_path, duration_in_seconds).
    """
    pipeline = get_pipeline()

    audio_chunks = []
    generator = pipeline(text, voice=voice_id, speed=1.0, split_pattern=r'\n+')

    for i, (gs, ps, audio) in enumerate(generator):
        logger.debug(f"Chunk {i}: {gs[:40]}…")
        audio_chunks.append(audio)

    if not audio_chunks:
        raise ValueError("Kokoro returned no audio chunks.")

    combined = np.concatenate(audio_chunks, axis=0)
    sample_rate = 24000
    duration = len(combined) / sample_rate

    # Save to media/audio/<job_id>.wav
    media_root = Path(settings.MEDIA_ROOT)
    audio_dir  = media_root / "audio"
    audio_dir.mkdir(parents=True, exist_ok=True)

    out_path = audio_dir / f"{job_id}.wav"
    sf.write(str(out_path), combined, sample_rate)
    logger.info(f"Audio saved → {out_path}  ({duration:.1f}s)")

    return out_path, duration
