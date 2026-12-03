# IT System Log Analyzer

A full-stack log parsing and analysis platform designed to ingest, parse, store, and query IT server logs (Apache & NGINX) using a hybrid database architecture.

---

## Features

- **Automated Regex Log Parsing:** Extracts key attributes (IP, timestamp, HTTP method, endpoint, status code, user agent, latency) from raw server logs.
- **Hybrid Storage Architecture:** 
  - **MySQL:** Stores structured operational metrics, parsed log records, and user session metadata.
  - **MongoDB:** Stores raw, unparsed JSON log payloads and unstructured error traces for high-throughput ingestion.
- **Interactive UI:** Dynamic dashboard built with React and Vite for uploading logs, filtering data, and managing database connections.
- **High-Performance REST API:** Fast, asynchronous backend endpoints powered by FastAPI and SQLAlchemy.

---

## Tech Stack

| Layer | Technology |
| :--- | :--- |
| **Frontend** | React.js, Vite, Tailwind CSS / Vanilla CSS |
| **Backend** | Python 3.10+, FastAPI, Uvicorn |
| **Databases** | MySQL, MongoDB |
| **Data / ORM** | Pandas, SQLAlchemy, PyMongo |
|**Tools | Databricks |

---

## Project Structure

```text
ProjectIT/
├── backend/
│   ├── app/
│   │   ├── api/            # API route definitions
│   │   ├── core/           # Configuration and database connections
│   │   ├── models/         # SQLAlchemy and PyMongo schemas
│   │   ├── parsers/        # Regular expression log parsing logic
│   │   └── services/       # Business logic and database operations
│   ├── requirements.txt
│   └── main.py
└── frontend/
    ├── src/
    │   ├── components/     # LogUploader, LogViewer, DatabaseManager, Header
    │   ├── App.jsx
    │   ├── main.jsx
    │   └── index.css
    ├── package.json
    └── vite.config.js
