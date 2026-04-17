from fastapi import APIRouter, HTTPException
from fastapi.responses import Response
from pydantic import BaseModel
from services.tts_service import synthesize_speech

router = APIRouter(prefix="/tts", tags=["tts"])

class TTSRequest(BaseModel):
    text: str
    language: str = "en"

@router.post("")
async def text_to_speech(request: TTSRequest):
    if not request.text.strip():
        raise HTTPException(status_code=400, detail="Text cannot be empty")

    try:
        audio_bytes = await synthesize_speech(request.text, request.language)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

    # Return raw audio so the browser can play it directly via an Audio object
    return Response(content=audio_bytes, media_type="audio/mpeg")
