from pydantic import BaseModel, Field
from typing import List, Dict, Any, Optional

class SimulationRequest(BaseModel):
    scenario_type: str = Field(..., example="hub_storm")
    intensity: int = Field(default=5, ge=1, le=10, description="Severity rating 1-10")
    duration_hours: int = Field(default=6, ge=1, le=72)
    affected_hub: str = Field(default="DOH")
    tenant_id: Optional[str] = Field(default="qatar")

class SimulationImpact(BaseModel):
    predicted_delays_count: int
    avg_delay_increase_mins: int
    cancelled_flights_count: int
    estimated_revenue_loss_usd: float
    crew_fatigue_index: float
    customer_satisfaction_impact: float
    recommended_mitigations: List[str]
    affected_routes: List[str]

class SimulationResponse(BaseModel):
    scenario: str
    tenant_id: str
    impact: SimulationImpact
    timestamp: str
