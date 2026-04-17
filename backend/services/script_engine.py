import json
from pathlib import Path

STAGES = ["intro", "objection_handling", "lead_qualification", "book_meeting"]

def load_script() -> dict:
    # Resolve path relative to this file so it works regardless of where uvicorn is launched from
    path = Path(__file__).parent.parent / "config" / "sales_script.json"
    with open(path) as f:
        return json.load(f)

class ScriptEngine:
    def __init__(self):
        self.script = load_script()
        self.current_stage = "intro"
        self.stages_completed = []
        self.lead_data = {}

    def get_stage_context(self) -> str:
        stage = self.script["stages"][self.current_stage]
        agent = self.script["agent_name"]
        company = self.script["company_name"]

        context = f"""
You are {agent}, a professional sales agent from {company}.

Current stage: {self.current_stage.upper().replace('_', ' ')}
Stage goal: {stage['goal']}

Key points to follow:
{chr(10).join(f"- {p}" for p in stage['key_points'])}
"""
        if self.current_stage == "intro":
            context += f"\nSuggested opening: {stage['opening_line'].format(company_name=company)}"

        if self.current_stage == "objection_handling":
            objections = stage["common_objections"]
            context += "\nCommon objection responses:\n"
            for obj, response in objections.items():
                context += f'- If "{obj}": {response}\n'

        if self.current_stage == "lead_qualification":
            context += "\nQualification questions to cover (one at a time):\n"
            for q in stage["questions"]:
                context += f"- {q}\n"

        if self.current_stage == "book_meeting":
            context += f"\nClosing lines to use:\n"
            for line in stage["closing_lines"]:
                context += f"- {line}\n"
            context += f"\nHandoff line: {stage['handoff_line']}"

        # Injecting completed stages and lead data gives the LLM memory of what's already been covered
        context += f"""

Stages completed so far: {', '.join(self.stages_completed) if self.stages_completed else 'none'}
Lead data collected: {self.lead_data if self.lead_data else 'none yet'}

IMPORTANT: Based on the conversation, decide naturally when to advance to the next stage.
When you are ready to move to the next stage, include the exact token [ADVANCE_STAGE] at the end of your response.
If the lead wants an immediate human handoff, include [HUMAN_HANDOFF] instead.
"""
        return context

    def advance_stage(self):
        if self.current_stage not in self.stages_completed:
            self.stages_completed.append(self.current_stage)
        current_index = STAGES.index(self.current_stage)
        # Guard against advancing past the final stage
        if current_index < len(STAGES) - 1:
            self.current_stage = STAGES[current_index + 1]

    def update_lead_data(self, key: str, value: str):
        self.lead_data[key] = value

    def get_summary(self) -> dict:
        return {
            "current_stage": self.current_stage,
            "stages_completed": self.stages_completed,
            "lead_data": self.lead_data
        }
