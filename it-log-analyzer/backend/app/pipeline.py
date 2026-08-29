import os
from datetime import datetime
from app.parser import parse_raw_log
from app.ai_analyzer import analyze_log_with_ai
from app.db_mongo import save_system_log
from app.db_mysql import save_logs_to_mysql


def run_pipeline(raw_log: str, user_id: int = 101, save_to_db: bool = True) -> dict:
    """
    Executes End-to-End 4-Step Pipeline:
    1. Ingestion & Parsing Engine
    2. AI Diagnostic Reasoning Engine
    3. Document Assembly
    4. Storage to MongoDB & MySQL Databases
    """
    print("--> 1. Ingesting Log...")
    parsed_data = parse_raw_log(raw_log)

    print("--> 2. Processing AI Reasoning...")
    ai_results = analyze_log_with_ai(parsed_data)

    # Assemble unified MongoDB document
    document = {
        "user_id": user_id,
        "ingested_at": datetime.utcnow().isoformat(),
        "parsed_log": parsed_data,
        "ai_diagnostics": ai_results,
    }

    if save_to_db:
        print("--> 3. Storing payload to MongoDB...")
        mongo_res = save_system_log(document)
        print(f"MongoDB Result: {mongo_res}")

        print("--> 4. Storing record to MySQL...")
        mysql_entry = {
            "raw": raw_log,
            "timestamp": parsed_data.get("timestamp"),
            "level": parsed_data.get("level", "INFO"),
            "logger": parsed_data.get("service"),
            "message": parsed_data.get("message")
        }
        mysql_res = save_logs_to_mysql([mysql_entry])
        print(f"MySQL Result: {mysql_res}")

    print("Pipeline executed successfully!")
    return document


# --- Execution Example for Demo ---
if __name__ == "__main__":
    sample_raw_log = (
        "2026-08-28 10:15:30 [ERROR] auth-service: Connection timed out when attempting to reach MySQL DB host 10.0.0.45:3306"
    )
    run_pipeline(sample_raw_log, user_id=101)
