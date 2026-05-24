from fastapi import APIRouter
from fastapi.responses import StreamingResponse
from pydantic import BaseModel

from agent.loop import stream_agent

router = APIRouter()


class AskRequest(BaseModel):
    question: str
    history: list[dict] = []  # [{"role": "user"|"assistant", "content": "..."}]
    lang: str = "en"          # "en" | "ru" | "uz"


@router.post("/ask")
async def ask(req: AskRequest) -> StreamingResponse:
    async def event_stream():
        async for event in stream_agent(req.question, req.history, req.lang):
            yield event

    return StreamingResponse(event_stream(), media_type="text/event-stream")
