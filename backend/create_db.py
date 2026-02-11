import psycopg2
from psycopg2.extensions import ISOLATION_LEVEL_AUTOCOMMIT

t_host = "localhost"
t_port = "5432"
t_dbname = "postgres"
t_user = "postgres"
t_pw = "password"
db_to_create = "agriculture"

try:
    con = psycopg2.connect(dbname=t_dbname, user=t_user, host=t_host, password=t_pw, port=t_port)
    con.set_isolation_level(ISOLATION_LEVEL_AUTOCOMMIT)
    cursor = con.cursor()
    
    # Check if database exists
    cursor.execute(f"SELECT 1 FROM pg_catalog.pg_database WHERE datname = '{db_to_create}'")
    exists = cursor.fetchone()
    if not exists:
        cursor.execute(f"CREATE DATABASE {db_to_create};")
        print(f"Database {db_to_create} created successfully.")
    else:
        print(f"Database {db_to_create} already exists.")
        
    cursor.close()
    con.close()
except Exception as e:
    print(f"Error creating database: {e}")
