from fastapi import APIRouter, UploadFile, File, HTTPException
from services.stt_service import transcribe_audio

router = APIRouter(prefix="/stt", tags=["stt"])

@router.post("")
async def speech_to_text(audio: UploadFile = File(...)):
    # Whisper supports: mp3, mp4, mpeg, mpga, m4a, wav, webm
    allowed_types = {"audio/wav", "audio/mpeg", "audio/mp4", "audio/webm", "audio/m4a"}
    if audio.content_type and audio.content_type not in allowed_types:
        raise HTTPException(status_code=400, detail=f"Unsupported audio format: {audio.content_type}")

    audio_bytes = await audio.read()

    try:
        result = await transcribe_audio(audio_bytes, audio.filename or "audio.wav")
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

    return result
