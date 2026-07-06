from fastapi import APIRouter
from app.copilot.schemas import CopilotQueryRequest, CopilotQueryResponse
from app.copilot import service

router = APIRouter(prefix="/copilot", tags=["AI Copilot & Explainable AI"])

@router.post("/query", response_model=CopilotQueryResponse)
async def query_copilot(payload: CopilotQueryRequest):
    return await service.process_copilot_query(payload)
