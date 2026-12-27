from fastapi import FastAPI
from app.schemas import JDRequest, JDResponse
from app.parser import parse_job_description

app = FastAPI(title="JD Parser Service")

@app.get("/health")
def health():
    return {"status": "ok"}

@app.post("/parse", response_model=JDResponse)
def parse(req: JDRequest):

    result = parse_job_description(req.text)

    return {
        "ok": True,
        "data": result
    }