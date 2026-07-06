from fastapi import APIRouter
from app.simulation.schemas import SimulationRequest, SimulationResponse
from app.simulation import service

router = APIRouter(prefix="/simulation", tags=["AI Scenario Simulator"])

@router.post("/run", response_model=SimulationResponse)
async def run_simulation(payload: SimulationRequest):
    return await service.run_scenario_simulation(payload)
