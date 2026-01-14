from flask import Flask, request, jsonify
from flask_cors import CORS
import mysql.connector
from datetime import datetime, date
import uuid

app = Flask(__name__)
CORS(app)  # Enable CORS for all routes

# Database Configuration
db_config = {
    'host': 'localhost',
    'user': 'root',
    'password': 'jpnirmal',  # UPDATE THIS WITH YOUR MYSQL PASSWORD
    'database': 'jpnd_matrimony'
}

def get_db_connection():
    try:
        conn = mysql.connector.connect(**db_config)
        return conn
    except mysql.connector.Error as err:
        print(f"Error connecting to DB: {err}")
        return None

@app.route('/health', methods=['GET'])
def health_check():
    return jsonify({"status": "healthy", "service": "JPND Backend"})

@app.route('/register', methods=['POST'])
def register():
    data = request.json
    conn = get_db_connection()
    if not conn:
        return jsonify({"error": "Database connection failed"}), 500
    
    cursor = conn.cursor()
    
    # Generate ID if not provided (Frontend might send one, but better to generate here or use what is sent)
    # We will use the Logic from frontend: JP + 5 random chars. 
    # But since frontend ALREADY generates it in the current flow, we can accept it or regen.
    # Let's trust the data sent for now to minimize friction, or generate new if missing.
    user_id = data.get('id')
    if not user_id:
        user_id = 'JP' + uuid.uuid4().hex[:5].upper()

    try:
        query = """
            INSERT INTO users 
            (id, name, email, password, mobile, gender, dob, father_name, mother_name, 
            religion, caste, marital_status, education, occupation, location, access, active, profile_for, joined)
            VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
        """
        values = (
            user_id,
            data.get('name'),
            data.get('email'),
            data.get('password'),
            data.get('mobile'),
            data.get('gender'),
            data.get('dob'),
            data.get('father_name', ''),
            data.get('mother_name', ''),
            data.get('religion'),
            data.get('caste', ''),
            data.get('marital_status'),
            data.get('education'),
            data.get('occupation', ''),
            data.get('location', ''),
            data.get('membership', 'Free'), # maps to 'access' column
            'false', # Default active status
            data.get('profile_for', 'Self'),
            datetime.now().strftime('%Y-%m-%d %H:%M:%S')
        )
        
        cursor.execute(query, values)
        conn.commit()
        return jsonify({"message": "Registration successful", "user_id": user_id}), 201
        
    except mysql.connector.Error as err:
        return jsonify({"error": str(err)}), 400
    finally:
        cursor.close()
        conn.close()

@app.route('/users', methods=['GET'])
def get_users():
    conn = get_db_connection()
    if not conn:
        return jsonify({"error": "Database connection failed"}), 500
    
    cursor = conn.cursor(dictionary=True)
    try:
        cursor.execute("SELECT * FROM users ORDER BY joined DESC")
        users = cursor.fetchall()
        
        # Normalize data for frontend
        for user in users:
            # Handle boolean logic for 'active'
            if user['active'] == 'true':
                user['active'] = True
            elif user['active'] == 'false':
                user['active'] = False
            
            # Convert datetime/date objects to string for JSON serialization
            if isinstance(user.get('joined'), (datetime, date)):
                user['joined'] = user['joined'].strftime('%Y-%m-%d %H:%M:%S')
            
            if isinstance(user.get('dob'), (datetime, date)):
                user['dob'] = str(user['dob'])

        return jsonify(users), 200
    except mysql.connector.Error as err:
        return jsonify({"error": str(err)}), 400
    finally:
        cursor.close()
        conn.close()

@app.route('/users/<user_id>', methods=['PUT'])
def update_user(user_id):
    data = request.json
    conn = get_db_connection()
    if not conn:
        return jsonify({"error": "Database connection failed"}), 500
    
    cursor = conn.cursor()
    try:
        # Construct update query dynamically or statically based on what we send
        # We handle Status update and generic Edit update
        
        # 1. Status Update (Approve/Reject)
        if 'active' in data and len(data) == 1:
            status = str(data['active']).lower() # 'true', 'false', 'rejected'
            cursor.execute("UPDATE users SET active = %s WHERE id = %s", (status, user_id))
        
        # 2. Full Edit
        else:
            query = """
                UPDATE users SET 
                name = %s, email = %s, mobile = %s, access = %s, active = %s 
                WHERE id = %s
            """
            # Helper to format status for DB
            status_val = data.get('active')
            if status_val is True: status_val = 'true'
            elif status_val is False: status_val = 'false'
            
            values = (
                data.get('name'),
                data.get('email'),
                data.get('mobile'),
                data.get('access'),
                status_val,
                user_id
            )
            cursor.execute(query, values)
            
        conn.commit()
        return jsonify({"message": "User updated successfully"}), 200
    except mysql.connector.Error as err:
        return jsonify({"error": str(err)}), 400
    finally:
        cursor.close()
        conn.close()

@app.route('/users/<user_id>', methods=['DELETE'])
def delete_user(user_id):
    conn = get_db_connection()
    if not conn:
        return jsonify({"error": "Database connection failed"}), 500
    
    cursor = conn.cursor()
    try:
        cursor.execute("DELETE FROM users WHERE id = %s", (user_id,))
        conn.commit()
        return jsonify({"message": "User deleted successfully"}), 200
    except mysql.connector.Error as err:
        return jsonify({"error": str(err)}), 400
    finally:
        cursor.close()
        conn.close()

@app.route('/login', methods=['POST'])
def login():
    # Simple Mock Login or DB check
    data = request.json
    email = data.get('email')
    password = data.get('password')
    
    # Admin Check (Hardcoded for demo, move to DB ideally)
    if email == 'admin' and password == 'admin123':
        return jsonify({"role": "admin", "message": "Admin login successful"}), 200
    
    # User Check
    conn = get_db_connection()
    if not conn:
        return jsonify({"error": "Database connection failed"}), 500
    
    cursor = conn.cursor(dictionary=True)
    try:
        cursor.execute("SELECT * FROM users WHERE (email = %s OR mobile = %s) AND password = %s", (email, email, password))
        user = cursor.fetchone()
        
        if user:
            return jsonify({"role": "user", "user": user, "message": "Login successful"}), 200
        else:
            return jsonify({"error": "Invalid credentials"}), 401
    except mysql.connector.Error as err:
        return jsonify({"error": str(err)}), 400
    finally:
        cursor.close()
        conn.close()

if __name__ == '__main__':
    app.run(debug=True, port=5000)
