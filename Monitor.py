import sqlite3
import time

class Monitor:
    def __init__(self, db_path="pulse_logs.db"):
        self.db_path = db_path
        self._init_db()

    def _init_db(self):
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS logs (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                timestamp REAL,
                model TEXT,
                input_tokens INTEGER,
                output_tokens INTEGER,
                cost REAL,
                latency REAL,
                trust_score REAL,
                groundedness_score REAL
            )
        """)
        conn.commit()
        conn.close()

    def calculate_cost(self, input_tokens, output_tokens, model="gemini-2.5-flash"):
        pricing = {
            "gemini-2.5-flash": {"input": 0.30, "output": 2.50},
            "gemini-3.1-flash-lite": {"input": 0.25, "output": 1.50}
        }

        rates = pricing.get(model)
        if not rates:
            return None

        input_cost = (input_tokens / 1_000_000) * rates["input"]
        output_cost = (output_tokens / 1_000_000) * rates["output"]
        return round(input_cost + output_cost, 8)

    def log_call(self, model, input_tokens, output_tokens, latency, trust_score=None, groundedness_score=None):
        cost = self.calculate_cost(input_tokens, output_tokens, model)

        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()
        cursor.execute("""
            INSERT INTO logs (timestamp, model, input_tokens, output_tokens, cost, latency, trust_score, groundedness_score)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        """, (time.time(), model, input_tokens, output_tokens, cost, latency, trust_score, groundedness_score))
        conn.commit()
        conn.close()

        return {"cost": cost, "latency": latency}

    def get_stats(self):
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()
        cursor.execute("""
            SELECT COUNT(*), SUM(cost), AVG(latency), SUM(input_tokens), SUM(output_tokens),
               AVG(trust_score), AVG(groundedness_score)
            FROM logs
        """)
        row = cursor.fetchone()
        conn.close()

        return {
            "total_calls": row[0] or 0,
            "total_cost": round(row[1], 6) if row[1] else 0,
            "avg_latency": round(row[2], 3) if row[2] else 0,
            "total_input_tokens": row[3] or 0,
            "total_output_tokens": row[4] or 0,
            "avg_trust_score": round(row[5], 1) if row[5] else 0,
            "avg_hallucination_score": round(100-row[6], 1) if row[6] else 0
        }


if __name__ == "__main__":
    monitor = Monitor()
    result = monitor.log_call(model="gemini-2.5-flash", input_tokens=150, output_tokens=80, latency=1.2)
    print("Logged:", result)
    print("Stats so far:", monitor.get_stats())