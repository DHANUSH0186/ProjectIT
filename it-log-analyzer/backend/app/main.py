import io
import csv
from collections import Counter
from fastapi import FastAPI, UploadFile, File, Form, HTTPException, Response
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional, Dict, Any

from app.parser import parse_log_text, parse_raw_log
from app.ai_analyzer import analyze_log_with_ai
from app.pipeline import run_pipeline
from app.db_mongo import fetch_logs_from_mongo
from app.db_mysql import save_logs_to_mysql

app = FastAPI(
    title="IT Log Analyzer API",
    description="FastAPI Backend for parsing, threat detection, AI diagnostics, and log analytics.",
    version="1.2.0"
)

# Enable CORS for Frontend Development
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class ParseRequest(BaseModel):
    log_text: str
    format_type: Optional[str] = "auto"
    custom_regex: Optional[str] = None


class PipelineRequest(BaseModel):
    raw_log: str
    user_id: Optional[int] = 101


def compute_log_analytics(parsed: List[Dict[str, Any]]) -> Dict[str, Any]:
   
    total = len(parsed)
    errors = sum(1 for e in parsed if e.get("level") in ("ERROR", "CRITICAL", "FATAL"))
    warnings = sum(1 for e in parsed if e.get("level") in ("WARN", "WARNING"))
    info = sum(1 for e in parsed if e.get("level") == "INFO")
    debug = sum(1 for e in parsed if e.get("level") == "DEBUG")
    
    security_threats = sum(1 for e in parsed if e.get("is_security_alert"))
    
    # Extract IP frequencies
    ip_counter = Counter(e.get("client_ip") for e in parsed if e.get("client_ip"))
    top_ips = [{"ip": ip, "count": count} for ip, count in ip_counter.most_common(5)]
    
    # Collect all detected anomaly types
    anomalies_list = []
    for e in parsed:
        for a in e.get("anomalies", []):
            anomalies_list.append(a)
    anomaly_counter = Counter(anomalies_list)
    threat_breakdown = [{"threat": threat, "count": count} for threat, count in anomaly_counter.most_common()]

    return {
        "total": total,
        "errors": errors,
        "warnings": warnings,
        "info": info,
        "debug": debug,
        "security_threats": security_threats,
        "top_ips": top_ips,
        "threat_breakdown": threat_breakdown
    }


@app.get("/")
def read_root():
    return {
        "status": "online",
        "app": "IT Log Analyzer API v1.2",
        "endpoints": ["/api/health", "/api/parse-log", "/api/parse-file", "/api/pipeline/run", "/api/export-csv"]
    }


@app.get("/api/health")
def health_check():
    return {"status": "healthy", "service": "it-log-analyzer-backend"}


@app.post("/api/parse-log")
def parse_log_endpoint(payload: ParseRequest):
    """Parse raw log text input into structured records with security anomaly scans & AI diagnostics."""
    if not payload.log_text.strip():
        raise HTTPException(status_code=400, detail="Log text cannot be empty.")
    
    parsed = parse_log_text(
        text=payload.log_text,
        format_type=payload.format_type or "auto",
        custom_regex=payload.custom_regex
    )
    
    # Attach AI root cause diagnostics for error entries
    for entry in parsed:
        if entry.get("level") in ("ERROR", "CRITICAL", "FATAL"):
            entry["ai_diagnostics"] = analyze_log_with_ai(entry)

    stats = compute_log_analytics(parsed)

    return {"status": "success", "count": len(parsed), "stats": stats, "logs": parsed}


@app.post("/api/parse-file")
async def parse_file_endpoint(
    file: UploadFile = File(...),
    format_type: str = Form("auto"),
    custom_regex: Optional[str] = Form(None)
):
    """Parse an uploaded log file into structured records."""
    contents = await file.read()
    try:
        text = contents.decode("utf-8")
    except UnicodeDecodeError:
        text = contents.decode("latin-1")

    parsed = parse_log_text(text=text, format_type=format_type, custom_regex=custom_regex)
    stats = compute_log_analytics(parsed)

    return {
        "filename": file.filename,
        "count": len(parsed),
        "stats": stats,
        "logs": parsed
    }


@app.post("/api/pipeline/run")
def run_pipeline_endpoint(payload: PipelineRequest):
    """Execute end-to-end ingestion, parsing, AI reasoning, and storage pipeline."""
    if not payload.raw_log.strip():
        raise HTTPException(status_code=400, detail="Raw log string cannot be empty.")

    result = run_pipeline(raw_log=payload.raw_log, user_id=payload.user_id or 101)
    return {"status": "success", "result": result}


@app.get("/api/logs/mongo")
async def get_mongo_logs_endpoint(limit: int = 50):
    """Fetch stored system logs from MongoDB document collection."""
    logs = await fetch_logs_from_mongo(limit=limit)
    return {"count": len(logs), "logs": logs}


@app.post("/api/export-csv")
def export_csv_endpoint(logs: List[Dict[str, Any]]):
    """Generate CSV file for MySQL / Database Client Import."""
    output = io.StringIO()
    writer = csv.writer(output)
    writer.writerow(["id", "timestamp", "level", "message", "raw", "client_ip", "status_code", "security_alerts"])

    for log in logs:
        anomalies_str = "; ".join(log.get("anomalies", []))
        writer.writerow([
            log.get("id"),
            log.get("timestamp"),
            log.get("level"),
            log.get("message"),
            log.get("raw"),
            log.get("client_ip", ""),
            log.get("status_code", ""),
            anomalies_str
        ])

    output.seek(0)
    return Response(
        content=output.getvalue(),
        media_type="text/csv",
        headers={"Content-Disposition": "attachment; filename=parsed_logs.csv"}
    )


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="127.0.0.1", port=8001, reload=True)
