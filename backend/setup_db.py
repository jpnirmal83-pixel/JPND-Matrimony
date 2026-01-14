import mysql.connector

# Configuration from your app.py
db_config = {
    'host': 'localhost',
    'user': 'root',
    'password': 'jpnirmal', 
}

def init_db():
    try:
        # Connect to MySQL Server (no database selected yet)
        conn = mysql.connector.connect(**db_config)
        cursor = conn.cursor()
        
        # Read the SQL file
        with open('database.sql', 'r') as f:
            sql_script = f.read()
        
        # Execute each statement
        # We need to split by ';' because safe execution usually handles one statement at a time
        statements = sql_script.split(';')
        
        for statement in statements:
            if statement.strip():
                cursor.execute(statement)
        
        conn.commit()
        print("Database 'jpnd_matrimony' and tables created successfully!")
        
    except mysql.connector.Error as err:
        print(f"Error: {err}")
    finally:
        if 'cursor' in locals():
            cursor.close()
        if 'conn' in locals():
            conn.close()

if __name__ == "__main__":
    init_db()
