#!/usr/bin/env bash
# quick run script
python3 -m venv venv || true
source venv/bin/activate
pip install -r backend/requirements.txt
# Ensure sample DB exists
python3 - <<'PY'
import sqlite3, os
db = os.path.join('db','sample.db')
os.makedirs('db', exist_ok=True)
conn = sqlite3.connect(db)
cur = conn.cursor()
cur.execute('''CREATE TABLE IF NOT EXISTS district_monthly_metrics(
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    district_code TEXT,
    district_name TEXT,
    year INTEGER,
    month INTEGER,
    jobs_generated INTEGER,
    households_worked INTEGER,
    wages_paid INTEGER,
    last_updated_source TEXT
)''')
conn.commit()
conn.close()
print('DB ready at', db)
PY
# run the Flask app
python3 backend/app.py