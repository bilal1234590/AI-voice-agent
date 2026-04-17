import os
from groq import Groq

client = Groq(api_key=os.environ["GROQ_API_KEY"])

async def transcribe_audio(audio_bytes: bytes, filename: str) -> dict:
    # Whisper auto-detects language — no need to specify Arabic vs English manually
    transcription = client.audio.transcriptions.create(
        file=(filename, audio_bytes),
        model="whisper-large-v3",
        response_format="verbose_json",  # includes detected language alongside transcript
    )

    return {
        "transcript": transcription.text,
        "language": getattr(transcription, "language", "unknown"),
    }
