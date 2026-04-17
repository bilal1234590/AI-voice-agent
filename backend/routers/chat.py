from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from services.llm_service import get_agent_response
from services.session_manager import manager
from services.logging_service import save_session

router = APIRouter(prefix="/chat", tags=["chat"])

class ChatRequest(BaseModel):
    session_id: str
    message: str
    end_call: bool = False  # frontend sets this to True on the final message

class ChatResponse(BaseModel):
    reply: str
    stage: str
    advanced: bool
    handoff: bool
    summary: dict

@router.post("", response_model=ChatResponse)
async def chat(request: ChatRequest):
    session = manager.get_or_create(request.session_id)

    session.add_user_message(request.message)

    try:
        result = get_agent_response(session.engine, session.history)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

    session.add_agent_message(result["reply"])

    if result["handoff"]:
        session.mark_handed_off()
        save_session(session)
    elif request.end_call:
        session.mark_completed()
        save_session(session)

    return ChatResponse(**result)
