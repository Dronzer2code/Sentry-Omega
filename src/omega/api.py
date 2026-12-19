import os

from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from openai import APIError, RateLimitError
from pydantic import BaseModel, Field

from . import telemetry
from .limiter import BudgetExceeded
from .service import TurnResult, handle_turn

load_dotenv(".env")
VARIANT = os.getenv("OMEGA_VARIANT", "v1-baseline")
telemetry.init(VARIANT)
app = FastAPI(title="Omega Desk")


class Chat(BaseModel):
    customer_id: str = Field(pattern=r"^C-(00[1-9]|01[0-9]|020)$")
    conversation_id: str = Field(min_length=1, max_length=128)
    message: str = Field(min_length=1, max_length=2000)


@app.get("/healthz")
def healthz():
    return {"status": "ok"}


@app.post("/chat")
async def chat(body: Chat) -> TurnResult:
    try:
        return await handle_turn(body.customer_id, body.conversation_id, body.message, VARIANT)
    except (RateLimitError, BudgetExceeded) as exc:
        raise HTTPException(429, "Groq capacity unavailable") from exc
    except APIError as exc:
        if isinstance(exc.__cause__, BudgetExceeded):
            raise HTTPException(429, "Groq capacity unavailable") from exc
        raise HTTPException(502, "Model request failed") from exc
