import psycopg2
try:
    conn = psycopg2.connect(
        dbname="agriculture_db",
        user="postgres",
        password="postgres",
        host="localhost",
        port="5432"
    )
    cur = conn.cursor()
    cur.execute("SELECT table_name FROM information_schema.tables WHERE table_schema = 'public'")
    tables = cur.fetchall()
    for table in tables:
        print(table[0])
    cur.close()
    conn.close()
except Exception as e:
    print(f"Error: {e}")
