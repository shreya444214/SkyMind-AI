from app.copilot.schemas import CopilotQueryRequest, CopilotQueryResponse, ShapFeature

async def process_copilot_query(req: CopilotQueryRequest) -> CopilotQueryResponse:
    prompt = req.prompt.lower()
    
    if "delay" in prompt or "increase" in prompt:
        answer = (
            "Delays increased by 14.2% this week primarily due to severe convective weather over European airways "
            "(LHR/CDG corridors) combined with ground handling slot congestion at Hamad International (DOH)."
        )
        shap = [
            ShapFeature(feature="En-route Convective Weather", impact_score=0.48, description="Storm fronts forced 18-minute holding vectors"),
            ShapFeature(feature="Ground Handling Slot Delay", impact_score=0.31, description="Peak arrival wave gate occupancy exceeded 92%"),
            ShapFeature(feature="Unscheduled Maintenance Check", impact_score=0.15, description="A350-900 hydraulic sensor calibration"),
            ShapFeature(feature="Passenger Boarding Lateness", impact_score=0.06, description="Security line bottlenecks at Terminal 2")
        ]
        actions = [
            "Request pre-cleared flight level adjustments 40 mins prior to departure",
            "Re-assign Stand B12 to widebody arrivals to speed up deboarding",
            "Deploy mobile baggage runners to transfer tight connection bags"
        ]
        docs = ["SOP-OPS-884: Adverse Weather Contingency", "Fleet Maintenance Log A7-ALA", "DOH Slot Allocation Policy v4"]
    elif "maintenance" in prompt or "aircraft" in prompt:
        answer = (
            "Fleet health score is currently 94.2%. Aircraft A7-ALC (A350-900) requires scheduled A-check in 48 flight hours "
            "due to engine EGT margin decay."
        )
        shap = [
            ShapFeature(feature="Exhaust Gas Temperature (EGT)", impact_score=0.55, description="EGT margin down 14°C over 120 cycles"),
            ShapFeature(feature="Vibration Index", impact_score=0.25, description="Minor fan blade imbalance detected"),
            ShapFeature(feature="Flight Hours Remaining", impact_score=0.20, description="48h threshold until mandatory inspection")
        ]
        actions = [
            "Schedule maintenance window during overnight turn at DOH hangar",
            "Swap A7-ALC with A7-ALD for the upcoming ultra-long-haul DOH-JFK flight",
            "Dispatch spare Trent XWB engine module to DOH main hub"
        ]
        docs = ["Airbus A350AMM-71-00: Powerplant Overhaul", "Fleet Life Cycle Register"]
    else:
        answer = (
            f"AeroIntel AI Copilot analyzed operations for tenant '{req.tenant_id.upper()}'. "
            "On-time performance is currently tracking at 94.7% with total revenue up +8.3% vs last week. "
            "All operational AI pipelines (Delay XGBoost, Passenger Churn, Maintenance RUL) are online."
        )
        shap = [
            ShapFeature(feature="Optimized Flight Routing", impact_score=0.40, description="Saved 12 tonnes of jet fuel today"),
            ShapFeature(feature="High Premium Cabin Demand", impact_score=0.35, description="Business Class load factor at 91%"),
            ShapFeature(feature="Crew Compliance Index", impact_score=0.25, description="Zero regulatory duty limit breaches")
        ]
        actions = [
            "Review dynamic pricing boost on high-demand DOH-SIN sector",
            "Monitor European weather front developing near Munich (MUC)"
        ]
        docs = ["Executive Operational Digest", "SkyMind AI Architecture Whitepaper"]

    return CopilotQueryResponse(
        answer=answer,
        confidence=0.96,
        shap_features=shap,
        suggested_actions=actions,
        source_documents=docs
    )
