from flask import Flask, jsonify, send_from_directory
import sqlite3, os, json

app = Flask(__name__, static_folder='../frontend', static_url_path='')

DB_PATH = os.path.join(os.path.dirname(__file__), '..', 'db', 'sample.db')

def query_district(code):
    conn = sqlite3.connect(DB_PATH)
    cur = conn.cursor()
    cur.execute('''SELECT year,month,jobs_generated,households_worked,wages_paid
                   FROM district_monthly_metrics
                   WHERE district_code=? ORDER BY year,month''', (code,))
    rows = cur.fetchall()
    conn.close()
    if not rows:
        return None
    history = []
    for r in rows:
        history.append({
            "year": r[0],
            "month": r[1],
            "jobs_generated": r[2],
            "households_worked": r[3],
            "wages_paid": r[4]
        })
    current = history[-1]
    return {"current": current, "history": history, "last_updated": "2025-10-20"}

@app.route('/')
def index():
    return send_from_directory(app.static_folder, 'index.html')

@app.route('/sample_snapshot.json')
def sample_snapshot():
    return send_from_directory(app.static_folder, 'sample_snapshot.json')

@app.route('/api/district/<code>')
def api_district(code):
    data = query_district(code)
    if not data:
        return jsonify({"error":"No data for district"}), 404
    return jsonify(data)

if __name__ == '__main__':
    app.run(debug=True, host='0.0.0.0')