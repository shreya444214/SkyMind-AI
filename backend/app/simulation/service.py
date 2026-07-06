import datetime
from app.simulation.schemas import SimulationRequest, SimulationResponse, SimulationImpact

scenarios_db = {
    "hub_storm": {
        "title": "Severe Hub Thunderstorm",
        "delay_mult": 4.5,
        "cancel_base": 12,
        "cost_per_hour": 85000,
        "mitigations": [
            "Initiate ground stop at Hub for 45 minutes",
            "Divert incoming flights to alternate regional hubs",
            "Deploy fast-track passenger rebooking vouchers"
        ],
        "routes": ["DOH-LHR", "DOH-JFK", "DXB-DOH", "SIN-DOH"]
    },
    "runway_closure": {
        "title": "Main Runway Closure (Maintenance)",
        "delay_mult": 3.0,
        "cancel_base": 6,
        "cost_per_hour": 45000,
        "mitigations": [
            "Optimize single-runway departure slot allocation",
            "Throttle non-essential cargo flights",
            "Extend ground turnarounds by 15 mins"
        ],
        "routes": ["DOH-DEL", "DOH-CDG", "DOH-SIN"]
    },
    "fuel_spike": {
        "title": "20% Fuel Price Surge",
        "delay_mult": 1.1,
        "cancel_base": 2,
        "cost_per_hour": 140000,
        "mitigations": [
            "Apply AI Economical Speed Cruising vectors",
            "Increase Sustainable Aviation Fuel (SAF) blending ratio",
            "Re-evaluate marginal ultra-long-haul routes"
        ],
        "routes": ["DOH-SYD", "DOH-LAX", "DOH-ORD"]
    },
    "fleet_grounding": {
        "title": "A350 Fleet Safety Inspection",
        "delay_mult": 2.5,
        "cancel_base": 18,
        "cost_per_hour": 210000,
        "mitigations": [
            "Lease wet-charter capacity from alliance partners",
            "Upsize B777 capacity on high-density sectors",
            "Consolidate double-daily flights into single heavy flights"
        ],
        "routes": ["DOH-LHR", "DOH-BKK", "DOH-FRA"]
    }
}

async def run_scenario_simulation(req: SimulationRequest) -> SimulationResponse:
    scenario = scenarios_db.get(req.scenario_type, scenarios_db["hub_storm"])
    
    delays_count = int(14 * req.intensity * (req.duration_hours / 4))
    avg_delay = int(18 * scenario["delay_mult"] * (req.intensity / 5))
    cancels = int(scenario["cancel_base"] * (req.intensity / 5))
    revenue_loss = round(scenario["cost_per_hour"] * req.duration_hours * (req.intensity / 5), 2)
    crew_fatigue = min(9.8, round(4.5 + (req.intensity * 0.45), 1))
    csat_drop = min(2.5, round(0.4 * req.intensity, 1))
    
    impact = SimulationImpact(
        predicted_delays_count=delays_count,
        avg_delay_increase_mins=avg_delay,
        cancelled_flights_count=cancels,
        estimated_revenue_loss_usd=revenue_loss,
        crew_fatigue_index=crew_fatigue,
        customer_satisfaction_impact=csat_drop,
        recommended_mitigations=scenario["mitigations"],
        affected_routes=scenario["routes"]
    )
    
    return SimulationResponse(
        scenario=scenario["title"],
        tenant_id=req.tenant_id or "qatar",
        impact=impact,
        timestamp=datetime.datetime.utcnow().isoformat() + "Z"
    )
