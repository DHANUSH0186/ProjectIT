# IT Log Analyzer

IT Log Analyzer parses application, syslog, JSON, and Nginx access logs into structured records. It detects common security signatures, summarizes severity and traffic statistics, optionally generates Gemini diagnostics for critical entries, and provides CSV export plus MongoDB/MySQL integrations.

## Project layout

- `backend/app`: FastAPI API, parsers, AI diagnostics, and database adapters
- `frontend/src`: React dashboard for uploading, filtering, reviewing, and analyzing logs

## Run the backend

From the repository root:

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r backend\requirements.txt
uvicorn app.main:app --app-dir backend --reload --port 8001
```

## Run the frontend

In a second terminal:

```powershell
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173`. The Vite development server proxies `/api` requests to the backend on port `8001`.

## Optional services

Set `GEMINI_API_KEY` in a local `.env` file to enable Gemini diagnostics. MongoDB and MySQL connection settings are read by the database adapter modules; the parser and dashboard can still be used without either database.
