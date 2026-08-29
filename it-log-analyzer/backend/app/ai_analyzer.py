import os
from dotenv import load_dotenv

load_dotenv()

try:
    from google import genai
    HAS_GENAI = True
except ImportError:
    HAS_GENAI = False

ai_client = None

def get_ai_client():
    """Initializes and returns the Google GenAI Client."""
    global ai_client
    if not HAS_GENAI:
        print("[AI Notice] 'google-genai' library not installed.")
        return None

    if ai_client is None:
        try:
            api_key = os.getenv("GEMINI_API_KEY")
            if api_key:
                ai_client = genai.Client(api_key=api_key)
            else:
                ai_client = genai.Client()
        except Exception as e:
            print(f"[AI Notice] Could not initialize genai.Client ({e})")
            return None
    return ai_client


def analyze_log_with_ai(parsed_log: dict) -> dict:
    """Passes error logs to Gemini for diagnostic recommendations."""
    level = str(parsed_log.get("level", "")).upper()
    if level not in ["ERROR", "CRITICAL", "FATAL"]:
        return {"status": "SKIPPED", "reason": "Non-critical log level"}

    client = get_ai_client()
    if client is None:
        return {
            "status": "FALLBACK_DEMO",
            "analysis": (
                "Root Cause: Database connection timeout on MySQL host 10.0.0.45:3306 due to network latency or firewalls.\n"
                "Recommended Fix Action:\n"
                "- 1. Verify firewall rules and port 3306 connectivity between auth-service and database host.\n"
                "- 2. Check MySQL max_connections pool settings and restart the database service."
            )
        }

    prompt = f"""
    You are an expert Reliability Engineer. Analyze this system log:
    Service: {parsed_log.get('service') or parsed_log.get('logger') or 'Unknown Service'}
    Log Message: {parsed_log.get('message')}
    """

    try:
        response = client.models.generate_content(
            model="gemini-2.5-flash", contents=prompt
        )
        return {"status": "ANALYZED", "analysis": response.text}
    except Exception as e:
        print(f"[AI Diagnostic Error] {e}")
        return {"status": "ERROR", "message": str(e)}

