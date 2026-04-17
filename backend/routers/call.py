from fastapi import APIRouter, WebSocket, WebSocketDisconnect
from services.session_manager import manager
from services.stt_service import transcribe_audio
from services.llm_service import get_agent_response
from services.tts_service import synthesize_speech
from services.logging_service import save_session
import json

router = APIRouter(tags=["call"])

@router.websocket("/call/{session_id}")
async def call(websocket: WebSocket, session_id: str):
    await websocket.accept()
    session = manager.get_or_create(session_id)

    try:
        while True:
            # Receive push-to-talk audio blob from browser
            data = await websocket.receive()

            # Browser can send a JSON control message to end the call
            if "text" in data:
                msg = json.loads(data["text"])
                if msg.get("action") == "end_call":
                    session.mark_completed()
                    save_session(session)
                    await websocket.send_text(json.dumps({"type": "call_ended"}))
                    break
                continue

            audio_bytes = data["bytes"]

            # --- STT ---
            stt_result = await transcribe_audio(audio_bytes, "audio.webm")
            transcript = stt_result["transcript"]
            detected_language = stt_result["language"]

            # Update session language from first detected result
            session.set_language(detected_language)

            await websocket.send_text(json.dumps({
                "type": "transcript",
                "text": transcript,
                "language": detected_language,
            }))

            # --- LLM ---
            session.add_user_message(transcript)
            result = get_agent_response(session.engine, session.history)
            session.add_agent_message(result["reply"])

            if result["handoff"]:
                session.mark_handed_off()
                save_session(session)

            await websocket.send_text(json.dumps({
                "type": "agent_reply",
                "text": result["reply"],
                "stage": result["stage"],
                "advanced": result["advanced"],
                "handoff": result["handoff"],
                "summary": result["summary"],
            }))

            # --- TTS ---
            audio_out = await synthesize_speech(result["reply"], session.language)

            # Send audio as binary so browser can play it directly
            await websocket.send_bytes(audio_out)

            if result["handoff"]:
                break

    except WebSocketDisconnect:
        # Save session on unexpected disconnect so the call isn't lost
        if session.status == "active":
            session.mark_completed()
            save_session(session)
