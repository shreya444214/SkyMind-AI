from pydantic import BaseModel, Field
from typing import List, Dict, Any, Optional

class CopilotQueryRequest(BaseModel):
    prompt: str = Field(..., example="Why did delays increase this week?")
    tenant_id: Optional[str] = Field(default="qatar")

class ShapFeature(BaseModel):
    feature: str
    impact_score: float
    description: str

class CopilotQueryResponse(BaseModel):
    answer: str
    confidence: float
    shap_features: List[ShapFeature]
    suggested_actions: List[str]
    source_documents: List[str]
