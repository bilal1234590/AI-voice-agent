import os
from groq import Groq
from services.script_engine import ScriptEngine

# load_dotenv() runs before this module is imported (enforced in main.py)
client = Groq(api_key=os.environ["GROQ_API_KEY"])

STRICT_STAGES = {"intro", "lead_qualification", "book_meeting"}
ADAPTIVE_STAGES = {"objection_handling"}

def build_system_prompt(engine: ScriptEngine) -> str:
    stage_context = engine.get_stage_context()
    # Objection handling needs flexibility — rigid scripts backfire when prospects push back
    behaviour = (
        "Follow the script closely. Stick to the suggested lines and key points. Do not go off-topic."
        if engine.current_stage in STRICT_STAGES
        else
        "Use the script as a guide but speak naturally. Adapt your language to the prospect's tone. Be empathetic and flexible."
    )
    return f"{stage_context}\n\nBehaviour rule for this stage: {behaviour}"

def get_agent_response(engine: ScriptEngine, conversation_history: list[dict]) -> dict:
    system_prompt = build_system_prompt(engine)

    # System prompt prepended to full history so the LLM always has stage context
    messages = [{"role": "system", "content": system_prompt}] + conversation_history

    response = client.chat.completions.create(
        model="llama-3.3-70b-versatile",
        messages=messages,
        temperature=0.7,  # some creativity, but not too unpredictable for a sales context
        max_tokens=300,
    )

    raw_reply = response.choices[0].message.content.strip()

    # LLM signals stage transitions via tokens in its response rather than a separate API call
    advance = "[ADVANCE_STAGE]" in raw_reply
    handoff = "[HUMAN_HANDOFF]" in raw_reply

    clean_reply = raw_reply.replace("[ADVANCE_STAGE]", "").replace("[HUMAN_HANDOFF]", "").strip()

    if handoff:
        engine.advance_stage()
    elif advance:
        engine.advance_stage()

    return {
        "reply": clean_reply,
        "stage": engine.current_stage,
        "advanced": advance or handoff,
        "handoff": handoff,
        "summary": engine.get_summary(),
    }
