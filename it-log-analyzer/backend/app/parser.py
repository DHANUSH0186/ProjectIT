import re
import json
from datetime import datetime
from typing import List, Dict, Any, Optional

# ------------------------------------------------------------------
# Step A: Log Ingestion & Parsing Engine (Regex Pattern)
# ------------------------------------------------------------------
LOG_PATTERN = re.compile(
    r"(?P<timestamp>\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2})\s+\[(?P<level>\w+)\]\s+(?P<service>[\w\-]+):\s+(?P<message>.*)"
)


def parse_raw_log(raw_log_str: str) -> dict:
    """Extracts structured metadata from unstructured text logs."""
    match = LOG_PATTERN.match(raw_log_str.strip())
    if match:
        data = match.groupdict()
        return {
            "timestamp": data["timestamp"],
            "level": data["level"].upper(),
            "service": data["service"],
            "message": data["message"],
            "parsed_status": "SUCCESS",
        }
    return {"message": raw_log_str.strip(), "parsed_status": "FALLBACK_UNSTRUCTURED"}


# Predefined Regex Log Patterns for Multi-format parsing
PATTERNS = {
    "syslog": re.compile(
        r'^(?P<timestamp>[A-Z][a-z]{2}\s+\d+\s+\d{2}:\d{2}:\d{2})\s+'
        r'(?P<hostname>[\w\.\-]+)\s+'
        r'(?P<process>[\w\/\.\-\(\)]+)(?:\[(?P<pid>\d+)\])?:\s+'
        r'(?P<message>.*)$'
    ),
    "nginx_access": re.compile(
        r'^(?P<client_ip>[\d\.\:]+)\s+-\s+-\s+\['
        r'(?P<timestamp>[^\]]+)\]\s+"'
        r'(?P<method>[A-Z]+)\s+(?P<path>[^\s]+)\s+HTTP\/(?P<http_version>[\d\.]+)"\s+'
        r'(?P<status_code>\d{3})\s+'
        r'(?P<body_bytes_sent>\d+)\s+"'
        r'(?P<referrer>[^"]*)"\s+"'
        r'(?P<user_agent>[^"]*)"'
    ),
    "app_standard": re.compile(
        r'^(?P<timestamp>\d{4}-\d{2}-\d{2}\s+\d{2}:\d{2}:\d{2}(?:,\d{3})?)\s+'
        r'\[(?P<level>INFO|WARN|WARNING|ERROR|DEBUG|CRITICAL|FATAL)\]\s+'
        r'(?:\[(?P<logger>[\w\.\-]+)\]\s+)?'
        r'(?P<message>.*)$'
    )
}

LEVEL_PATTERNS = [
    (re.compile(r'\b(ERROR|CRITICAL|FATAL|SEVERE|FAIL|FAILURE)\b', re.IGNORECASE), "ERROR"),
    (re.compile(r'\b(WARN|WARNING)\b', re.IGNORECASE), "WARN"),
    (re.compile(r'\b(INFO|NOTICE)\b', re.IGNORECASE), "INFO"),
    (re.compile(r'\b(DEBUG|TRACE)\b', re.IGNORECASE), "DEBUG"),
]

# Security Threat Patterns
SECURITY_PATTERNS = [
    (re.compile(r"(\bUNION\b|\bSELECT\b|--|' OR '1'='1|DROP TABLE)", re.IGNORECASE), "SQL Injection (SQLi) Attempt"),
    (re.compile(r"(<script>|javascript:|onerror=|onload=)", re.IGNORECASE), "Cross-Site Scripting (XSS) Payload"),
    (re.compile(r"(\.\./\.\./|/etc/passwd|/win\.ini)", re.IGNORECASE), "Directory Traversal / Path Exposure"),
    (re.compile(r"(privilege escalation|unauthorized root|failed password for root)", re.IGNORECASE), "Privilege Escalation / Auth Attack")
]


def detect_log_level(text: str) -> str:
    """Infer log severity level from text string."""
    for pattern, level in LEVEL_PATTERNS:
        if pattern.search(text):
            return level
    return "INFO"


def detect_security_anomalies(text: str) -> List[str]:
    """Scan log text for security attack signatures and anomaly flags."""
    threats = []
    for pattern, label in SECURITY_PATTERNS:
        if pattern.search(text):
            threats.append(label)
    return threats


def parse_log_line(line: str, format_type: str = "auto", custom_regex: Optional[str] = None) -> Dict[str, Any]:
    """Parse a single line of log text into structured fields with anomaly flags."""
    line = line.strip()
    if not line:
        return {}

    anomalies = detect_security_anomalies(line)

    # Check LOG_PATTERN service match first
    service_match = LOG_PATTERN.match(line)
    if service_match:
        d = service_match.groupdict()
        return {
            "raw": line,
            "timestamp": d["timestamp"],
            "level": d["level"].upper(),
            "service": d["service"],
            "logger": d["service"],
            "message": d["message"],
            "anomalies": anomalies,
            "is_security_alert": len(anomalies) > 0 or d["level"].upper() in ("FATAL", "CRITICAL", "ERROR"),
            "details": d
        }

    # 1. Custom Regex User Pattern
    if custom_regex:
        try:
            compiled = re.compile(custom_regex)
            match = compiled.search(line)
            if match:
                data = match.groupdict()
                return {
                    "raw": line,
                    "timestamp": data.get("timestamp", datetime.now().isoformat()),
                    "level": data.get("level", detect_log_level(line)),
                    "message": data.get("message", line),
                    "anomalies": anomalies,
                    "is_security_alert": len(anomalies) > 0,
                    "details": data
                }
        except Exception:
            pass

    # 2. JSON Format Log Check
    if line.startswith("{") and line.endswith("}"):
        try:
            payload = json.loads(line)
            return {
                "raw": line,
                "timestamp": str(payload.get("timestamp") or payload.get("time") or datetime.now().isoformat()),
                "level": str(payload.get("level") or payload.get("severity") or detect_log_level(line)).upper(),
                "message": str(payload.get("message") or payload.get("msg") or line),
                "anomalies": anomalies,
                "is_security_alert": len(anomalies) > 0,
                "details": payload
            }
        except Exception:
            pass

    # 3. Standard App Log Pattern
    if format_type in ("auto", "app_standard"):
        match = PATTERNS["app_standard"].search(line)
        if match:
            d = match.groupdict()
            return {
                "raw": line,
                "timestamp": d["timestamp"],
                "level": d["level"].upper(),
                "logger": d.get("logger") or "root",
                "message": d["message"],
                "anomalies": anomalies,
                "is_security_alert": len(anomalies) > 0 or d["level"].upper() in ("FATAL", "CRITICAL"),
                "details": d
            }

    # 4. Nginx / Apache Access Log
    if format_type in ("auto", "nginx_access"):
        match = PATTERNS["nginx_access"].search(line)
        if match:
            d = match.groupdict()
            status = int(d["status_code"])
            level = "ERROR" if status >= 400 else "INFO"
            
            if status in (401, 403):
                anomalies.append(f"HTTP {status} Access Denied")

            return {
                "raw": line,
                "timestamp": d["timestamp"],
                "level": level,
                "client_ip": d["client_ip"],
                "method": d["method"],
                "path": d["path"],
                "status_code": status,
                "message": f'{d["method"]} {d["path"]} -> {status}',
                "anomalies": anomalies,
                "is_security_alert": len(anomalies) > 0 or status >= 500,
                "details": d
            }

    # 5. Syslog Format
    if format_type in ("auto", "syslog"):
        match = PATTERNS["syslog"].search(line)
        if match:
            d = match.groupdict()
            return {
                "raw": line,
                "timestamp": d["timestamp"],
                "level": detect_log_level(d["message"]),
                "hostname": d["hostname"],
                "process": d["process"],
                "message": d["message"],
                "anomalies": anomalies,
                "is_security_alert": len(anomalies) > 0,
                "details": d
            }

    # Fallback Unformatted Parse
    return {
        "raw": line,
        "timestamp": datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
        "level": detect_log_level(line),
        "message": line,
        "anomalies": anomalies,
        "is_security_alert": len(anomalies) > 0,
        "details": {}
    }


def parse_log_text(text: str, format_type: str = "auto", custom_regex: Optional[str] = None) -> List[Dict[str, Any]]:
    """Parse bulk log text into a list of structured log objects."""
    lines = text.splitlines()
    parsed_entries = []
    for idx, line in enumerate(lines, start=1):
        if line.strip():
            entry = parse_log_line(line, format_type=format_type, custom_regex=custom_regex)
            entry["id"] = idx
            parsed_entries.append(entry)
    return parsed_entries
