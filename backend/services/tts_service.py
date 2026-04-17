import edge_tts
import io

# Voice map — extend this as more languages are added
VOICES = {
    "en": "en-US-AriaNeural",
    "ar": "ar-SA-HamedNeural",
}

DEFAULT_VOICE = VOICES["en"]

async def synthesize_speech(text: str, language: str = "en") -> bytes:
    voice = VOICES.get(language, DEFAULT_VOICE)
    communicate = edge_tts.Communicate(text, voice)

    # Stream audio chunks into memory rather than writing to disk
    audio_buffer = io.BytesIO()
    async for chunk in communicate.stream():
        if chunk["type"] == "audio":
            audio_buffer.write(chunk["data"])

    audio_buffer.seek(0)
    return audio_buffer.read()
