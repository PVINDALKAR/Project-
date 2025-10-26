# Our Voice, Our Rights — Maharashtra (Sample Project)

**Stack:** Simple HTML/CSS/JS frontend + Flask (Python) backend + SQLite  
**State chosen:** Maharashtra  
**Geolocation auto-detect:** Yes (browser geolocation + reverse mapping sample)

This repository is prepared as a downloadable package for the Take Home Project assignment. It is a minimal, production-oriented prototype intended for local testing and deployment on a VM.

## Contents
- `frontend/` — static site (index.html, main.js, style.css)
- `backend/` — Flask app (app.py), ETL sample (etl.py), requirements
- `db/sample.db` — sample SQLite database with minimal data
- `run.sh` — quick-run script to start backend
- `README.md` — this file

## How to run locally (Linux / macOS)
1. Ensure Python 3.9+ is installed.
2. Create a virtual environment:
   ```bash
   python3 -m venv venv
   source venv/bin/activate
   ```
3. Install backend requirements:
   ```bash
   pip install -r backend/requirements.txt
   ```
4. Start the backend:
   ```bash
   bash run.sh
   ```
5. Open `frontend/index.html` in your browser or visit `http://127.0.0.1:5000` (Flask serves frontend in this example).

## Notes about ETL & data.gov.in API
- The `backend/etl.py` includes a placeholder for fetching from the data.gov.in MGNREGA API.
- In this offline package the ETL uses a **sample JSON snapshot** and inserts into SQLite.
- For production: run ETL as a scheduled job (cron) that saves raw snapshots to object storage, validates, and upserts the DB. Use exponential backoff & rotate API keys if needed.

## Low-literacy features included
- Large icons + short labels (Jobs, Wages, Households)
- Traffic-light coloring (Green/Amber/Red) with short Hindi tooltip explanations
- Text-to-speech (TTS) play button to read out metric in Hindi (uses browser TTS)
- Optional geolocation: browser asks permission and maps lat/lon to district (sample mapping included)

## Deliverables for assignment
- Hosted URL: (You will host the `backend` on a VM; static frontend can be served via Nginx)
- Loom walkthrough: Record a <2 minute demo showing app, code, DB, and design decisions.