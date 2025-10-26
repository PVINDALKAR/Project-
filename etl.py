"""
Sample ETL script (offline demo).

In production:
- Hit the data.gov.in MGNREGA API endpoint for monthly performance (use API key if required).
- Save raw JSON snapshot to object storage (S3/DigitalOcean Spaces).
- Validate schema, transform numeric fields, upsert into Postgres/SQLite.
- Implement exponential backoff and logging (see ingestion_log table).

This sample ETL will read a local snapshot (frontend/sample_snapshot.json) and insert into SQLite.
"""
import sqlite3, os, json

BASE = os.path.join(os.path.dirname(__file__), '..')
DB = os.path.join(BASE, 'db', 'sample.db')
SNAP = os.path.join(BASE, 'frontend', 'sample_snapshot.json')

def run_etl():
    with open(SNAP,'r') as f:
        data = json.load(f)
    # Use a sample mapping to one district code for demo: '4310' (Pune)
    code = '4310'
    conn = sqlite3.connect(DB)
    cur = conn.cursor()
    for h in data.get('history', []):
        cur.execute('''INSERT OR REPLACE INTO district_monthly_metrics
                       (district_code, district_name, year, month, jobs_generated, households_worked, wages_paid, last_updated_source)
                       VALUES (?,?,?,?,?,?,?,?)''',
                    (code, 'Pune', h['year'], h['month'], h['jobs_generated'], h.get('households_worked',0), h.get('wages_paid',0), 'sample_snapshot'))
    conn.commit()
    conn.close()
    print("ETL inserted sample rows into", DB)

if __name__ == '__main__':
    run_etl()