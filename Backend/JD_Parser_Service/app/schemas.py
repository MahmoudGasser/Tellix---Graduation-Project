from pydantic import BaseModel
from typing import Dict, Any

class JDRequest(BaseModel):
    text: str

class JDResponse(BaseModel):
    ok: bool
    data: Dict[str, Any]