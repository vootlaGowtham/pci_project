from flask import Flask, request, jsonify
import mysql.connector
from flask_jwt_extended import (
    JWTManager,
    create_access_token,
    verify_jwt_in_request,
    get_jwt,
    get_jwt_identity
)
from flask_bcrypt import Bcrypt
from flask_cors import CORS
from datetime import datetime, timedelta
import traceback
import random
import string
import os
import mysql.connector
from dotenv import load_dotenv

BASE_DIR = os.path.dirname(os.path.abspath(__file__))

load_dotenv(os.path.join(BASE_DIR, ".env"))

app = Flask(__name__)
CORS(app)

# JWT Configuration
app.config["JWT_SECRET_KEY"] = "this_is_a_super_secure_very_long_secret_key_1234567890"
app.config["JWT_ACCESS_TOKEN_EXPIRES"] = timedelta(hours=24)

jwt = JWTManager(app)
bcrypt = Bcrypt(app)


def get_db_connection():
    try:
        return mysql.connector.connect(
            host="localhost",
            port=3306,
            user="root",
            password="Anil@1234",
            database="pci_db",
            connection_timeout=10
        )

    except Exception as e:
        print(f"Database connection error: {str(e)}")
        return None
        return None
# HELPER FUNCTION - Generate Claim Number

def generate_claim_number():
    timestamp = datetime.now().strftime("%Y%m%d")
    random_digits = ''.join(random.choices(string.digits, k=6))
    return f"CLM{timestamp}{random_digits}"


# HELPER FUNCTION - Generate Renewal Number

def generate_renewal_number(policy_id):
    timestamp = datetime.now().strftime("%Y%m%d")
    random_digits = ''.join(random.choices(string.digits, k=4))
    return f"RNW{policy_id:06d}{timestamp}{random_digits}"


# HOME

@app.route("/")
def home():
    return jsonify({"message": "PCI Backend Running", "status": "OK"}), 200


# LOGIN

@app.route("/login", methods=["POST"])
def login():
    data = request.json
    username = data.get("username")
    password = data.get("password")

    if not username or not password:
        return jsonify({"message": "Username and password are required"}), 400

    conn = get_db_connection()
    if not conn:
        return jsonify({"message": "Database connection failed"}), 500
    
    cursor = conn.cursor(dictionary=True)

    try:
        cursor.execute("""
            SELECT users.user_id, users.password_hash, roles.role_name
            FROM users
            JOIN roles ON users.role_id = roles.role_id
            WHERE users.username = %s AND users.status = 'Active'
        """, (username,))

        user = cursor.fetchone()
        
        if not user:
            cursor.close()
            conn.close()
            return jsonify({"message": "Invalid credentials"}), 401

        if not bcrypt.check_password_hash(user["password_hash"], password):
            cursor.close()
            conn.close()
            return jsonify({"message": "Invalid credentials"}), 401

        customer_name = None
        if user["role_name"] == "Customer":
            cursor.execute("""
                SELECT customer_name 
                FROM customers 
                WHERE user_id = %s
            """, (user["user_id"],))
            customer_result = cursor.fetchone()
            if customer_result:
                customer_name = customer_result["customer_name"]

        cursor.close()
        conn.close()

        access_token = create_access_token(
            identity=str(user["user_id"]),
            additional_claims={"role": user["role_name"]}
        )

        response_data = {
            "access_token": access_token,
            "role": user["role_name"]
        }
        
        if customer_name:
            response_data["customer_name"] = customer_name

        return jsonify(response_data), 200

    except Exception as e:
        cursor.close()
        conn.close()
        print(f"Login error: {str(e)}")
        traceback.print_exc()
        return jsonify({"message": "Login failed"}), 500


# ADD CUSTOMER

@app.route("/add-customer", methods=["POST"])
def add_customer():
    try:
        verify_jwt_in_request()
        claims = get_jwt()

        if claims.get("role") != "Manager":
            return jsonify({"message": "Access Denied"}), 403
    except Exception as e:
        return jsonify({"message": "Invalid Token"}), 401

    data = request.json
    
    required_fields = ["username", "password", "name", "contact", "address"]
    for field in required_fields:
        if field not in data or not str(data[field]).strip():
            return jsonify({"message": f"Missing required field: {field}"}), 400

    username = data["username"].strip()
    password = data["password"]
    name = data["name"].strip()
    contact = data["contact"].strip()
    address = data["address"].strip()
    email = data.get("email", "").strip() or None
    city = data.get("city", "").strip() or None
    state = data.get("state", "").strip() or None
    pin_code = data.get("pin_code", "").strip() or None
    id_proof_type = data.get("id_proof_type", "").strip() or None
    id_proof_number = data.get("id_proof_number", "").strip() or None
    gender = data.get("gender", "").strip() or None
    
    policy_plan_type_value = data.get("policy_plan_type", "").strip()
    policy_plan_type = policy_plan_type_value if policy_plan_type_value else None

    conn = get_db_connection()
    if not conn:
        return jsonify({"message": "Database connection failed"}), 500
    
    cursor = conn.cursor(dictionary=True)

    try:
        cursor.execute("SELECT user_id FROM users WHERE username = %s", (username,))
        if cursor.fetchone():
            cursor.close()
            conn.close()
            return jsonify({"message": "Username already exists"}), 400

        if email:
            cursor.execute("SELECT customer_id FROM customers WHERE email = %s", (email,))
            if cursor.fetchone():
                cursor.close()
                conn.close()
                return jsonify({"message": "Email already exists"}), 400

        password_hash = bcrypt.generate_password_hash(password).decode('utf-8')

        cursor.execute("SELECT role_id FROM roles WHERE role_name = 'Customer'")
        role_result = cursor.fetchone()
        
        if not role_result:
            cursor.close()
            conn.close()
            return jsonify({"message": "Customer role not found in database"}), 500
        
        role_id = role_result["role_id"]

        cursor.execute("""
            INSERT INTO users (username, password_hash, role_id, status, created_at)
            VALUES (%s, %s, %s, 'Active', NOW())
        """, (username, password_hash, role_id))
        
        user_id = cursor.lastrowid

        cursor.execute("""
            INSERT INTO customers 
            (user_id, customer_name, contact_number, address, email, city, state, 
             pin_code, id_proof_type, id_proof_number, gender, policy_plan_type, created_at)
            VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, NOW())
        """, (user_id, name, contact, address, email, city, state, pin_code, 
              id_proof_type, id_proof_number, gender, policy_plan_type))

        conn.commit()
        cursor.close()
        conn.close()

        return jsonify({
            "message": "Customer created successfully",
            "customer_id": user_id
        }), 201

    except Exception as e:
        conn.rollback()
        cursor.close()
        conn.close()
        print(f"Database error: {str(e)}")
        traceback.print_exc()
        return jsonify({"message": f"Database error: {str(e)}"}), 500


# VIEW CUSTOMERS

@app.route("/view-customers", methods=["GET"])
def view_customers():
    try:
        verify_jwt_in_request()
        claims = get_jwt()
        user_role = claims.get("role")

        allowed_roles = ["Manager", "PolicyProcessor", "ClaimProcessor"]
        if user_role not in allowed_roles:
            return jsonify({"message": "Access Denied"}), 403
    except Exception as e:
        print(f"Token verification error: {str(e)}")
        return jsonify({"message": "Invalid Token"}), 401

    search_name = request.args.get("search_name", "").strip()
    search_address = request.args.get("search_address", "").strip()
    search_id = request.args.get("search_id", "").strip()
    search_status = request.args.get("search_status", "").strip()

    conn = get_db_connection()
    if not conn:
        return jsonify({"message": "Database connection failed"}), 500
    
    cursor = conn.cursor(dictionary=True)

    try:
        query = """
            SELECT 
                c.customer_id,
                c.user_id,
                c.customer_name,
                c.contact_number,
                c.address,
                c.email,
                c.city,
                c.state,
                c.pin_code,
                c.id_proof_type,
                c.id_proof_number,
                c.gender,
                c.policy_plan_type,
                c.created_at,
                u.username,
                u.status
            FROM customers c
            JOIN users u ON c.user_id = u.user_id
            WHERE 1=1
        """
        
        params = []

        if search_name:
            query += " AND c.customer_name LIKE %s"
            params.append(f"%{search_name}%")

        if search_address:
            query += " AND c.address LIKE %s"
            params.append(f"%{search_address}%")

        if user_role == "Manager":
            if search_id:
                try:
                    query += " AND c.customer_id = %s"
                    params.append(int(search_id))
                except ValueError:
                    pass
            
            if search_status:
                query += " AND u.status = %s"
                params.append(search_status)

        query += " ORDER BY c.created_at DESC"

        if params:
            cursor.execute(query, tuple(params))
        else:
            cursor.execute(query)

        customers = cursor.fetchall()
        
        for customer in customers:
            if customer.get('created_at'):
                if isinstance(customer['created_at'], datetime):
                    customer['created_at'] = customer['created_at'].strftime('%Y-%m-%d %H:%M:%S')
        
        cursor.close()
        conn.close()

        return jsonify(customers), 200

    except Exception as e:
        if cursor:
            cursor.close()
        if conn:
            conn.close()
        print(f"Error: {str(e)}")
        traceback.print_exc()
        return jsonify({"message": f"Error fetching customers: {str(e)}"}), 500

# ==============================
# GET CUSTOMERS
# ==============================
@app.route("/get-customers", methods=["GET"])
def get_customers():
    try:
        verify_jwt_in_request()
        claims = get_jwt()
        user_role = claims.get("role")

        allowed_roles = ["Manager", "PolicyProcessor", "ClaimProcessor"]
        if user_role not in allowed_roles:
            return jsonify({"message": "Access Denied"}), 403
    except Exception as e:
        print(f"Token verification error: {str(e)}")
        return jsonify({"message": "Invalid Token"}), 401

    search = request.args.get("search", "").strip()

    conn = get_db_connection()
    if not conn:
        return jsonify({"message": "Database connection failed"}), 500
    
    cursor = conn.cursor(dictionary=True)

    try:
        query = """
            SELECT 
                c.customer_id,
                c.user_id,
                c.customer_name,
                c.contact_number,
                c.address,
                c.policy_plan_type,
                u.username,
                u.status
            FROM customers c
            JOIN users u ON c.user_id = u.user_id
            WHERE u.status = 'Active'
        """
        params = []

        if search:
            query += " AND (c.customer_name LIKE %s OR u.username LIKE %s OR CAST(c.customer_id AS CHAR) LIKE %s OR c.address LIKE %s)"
            search_param = f"%{search}%"
            params = [search_param, search_param, search_param, search_param]

        query += " ORDER BY c.customer_name ASC"

        if params:
            cursor.execute(query, tuple(params))
        else:
            cursor.execute(query)

        customers = cursor.fetchall()
        cursor.close()
        conn.close()

        return jsonify(customers), 200

    except Exception as e:
        if cursor:
            cursor.close()
        if conn:
            conn.close()
        print(f"Get customers error: {str(e)}")
        traceback.print_exc()
        return jsonify({"message": f"Error fetching customers: {str(e)}"}), 500

# ==============================
# GET CUSTOMER BY ID
# ==============================
@app.route("/get-customer/<int:customer_id>", methods=["GET"])
def get_customer_by_id(customer_id):
    try:
        verify_jwt_in_request()
        claims = get_jwt()

        if claims.get("role") != "Manager":
            return jsonify({"message": "Access Denied"}), 403
    except:
        return jsonify({"message": "Invalid Token"}), 401

    conn = get_db_connection()
    if not conn:
        return jsonify({"message": "Database connection failed"}), 500
    
    cursor = conn.cursor(dictionary=True)

    try:
        cursor.execute("""
            SELECT 
                c.customer_id,
                c.user_id,
                c.customer_name,
                c.contact_number,
                c.address,
                c.email,
                c.city,
                c.state,
                c.pin_code,
                c.id_proof_type,
                c.id_proof_number,
                c.gender,
                c.policy_plan_type,
                c.created_at,
                u.username,
                u.status
            FROM customers c
            JOIN users u ON c.user_id = u.user_id
            WHERE c.customer_id = %s
        """, (customer_id,))

        customer = cursor.fetchone()
        
        if customer and customer.get('created_at'):
            if isinstance(customer['created_at'], datetime):
                customer['created_at'] = customer['created_at'].strftime('%Y-%m-%d')
        
        cursor.close()
        conn.close()

        if not customer:
            return jsonify({"message": "Customer not found"}), 404

        return jsonify(customer), 200

    except Exception as e:
        cursor.close()
        conn.close()
        print(f"Get customer error: {str(e)}")
        traceback.print_exc()
        return jsonify({"message": f"Error fetching customer: {str(e)}"}), 500

# ==============================
# EDIT CUSTOMER
# ==============================
@app.route("/edit-customer/<int:customer_id>", methods=["PUT"])
def edit_customer(customer_id):
    try:
        verify_jwt_in_request()
        claims = get_jwt()

        if claims.get("role") != "Manager":
            return jsonify({"message": "Access Denied - Only Manager can edit customers"}), 403
    except:
        return jsonify({"message": "Invalid Token"}), 401

    data = request.json
    
    required_fields = ["customer_name", "contact_number", "address"]
    for field in required_fields:
        if field not in data or not str(data[field]).strip():
            return jsonify({"message": f"Missing required field: {field}"}), 400

    customer_name = data["customer_name"].strip()
    contact_number = data["contact_number"].strip()
    address = data["address"].strip()
    email = data.get("email", "").strip() or None
    city = data.get("city", "").strip() or None
    state = data.get("state", "").strip() or None
    pin_code = data.get("pin_code", "").strip() or None
    id_proof_type = data.get("id_proof_type", "").strip() or None
    id_proof_number = data.get("id_proof_number", "").strip() or None
    gender = data.get("gender", "").strip() or None
    
    policy_plan_type_value = data.get("policy_plan_type", "").strip()
    policy_plan_type = policy_plan_type_value if policy_plan_type_value else None

    conn = get_db_connection()
    if not conn:
        return jsonify({"message": "Database connection failed"}), 500
    
    cursor = conn.cursor(dictionary=True)

    try:
        cursor.execute("SELECT customer_id FROM customers WHERE customer_id = %s", (customer_id,))
        customer = cursor.fetchone()
        
        if not customer:
            cursor.close()
            conn.close()
            return jsonify({"message": "Customer not found"}), 404

        if email:
            cursor.execute("""
                SELECT customer_id FROM customers 
                WHERE email = %s AND customer_id != %s
            """, (email, customer_id))
            if cursor.fetchone():
                cursor.close()
                conn.close()
                return jsonify({"message": "Email already exists for another customer"}), 400

        cursor.execute("""
            UPDATE customers 
            SET customer_name = %s,
                contact_number = %s,
                address = %s,
                email = %s,
                city = %s,
                state = %s,
                pin_code = %s,
                id_proof_type = %s,
                id_proof_number = %s,
                gender = %s,
                policy_plan_type = %s
            WHERE customer_id = %s
        """, (customer_name, contact_number, address, email, city, state, 
              pin_code, id_proof_type, id_proof_number, gender, 
              policy_plan_type, customer_id))

        conn.commit()
        cursor.close()
        conn.close()

        return jsonify({
            "message": "Customer details updated successfully",
            "customer_id": customer_id
        }), 200

    except Exception as e:
        conn.rollback()
        cursor.close()
        conn.close()
        print(f"Edit customer error: {str(e)}")
        traceback.print_exc()
        return jsonify({"message": f"Error updating customer: {str(e)}"}), 500

# ==============================
# INACTIVATE CUSTOMER
# ==============================
@app.route("/inactivate-customer/<int:customer_id>", methods=["PUT"])
def inactivate_customer(customer_id):
    try:
        verify_jwt_in_request()
        claims = get_jwt()

        if claims.get("role") != "Manager":
            return jsonify({"message": "Access Denied - Only Manager can inactivate customers"}), 403
    except:
        return jsonify({"message": "Invalid Token"}), 401

    conn = get_db_connection()
    if not conn:
        return jsonify({"message": "Database connection failed"}), 500
    
    cursor = conn.cursor(dictionary=True)

    try:
        cursor.execute("SELECT user_id FROM customers WHERE customer_id = %s", (customer_id,))
        customer = cursor.fetchone()
        
        if not customer:
            cursor.close()
            conn.close()
            return jsonify({"message": "Customer not found"}), 404

        user_id = customer["user_id"]

        cursor.execute("""
            UPDATE users 
            SET status = 'Inactive' 
            WHERE user_id = %s
        """, (user_id,))

        conn.commit()
        cursor.close()
        conn.close()

        return jsonify({
            "message": "Customer account inactivated successfully",
            "customer_id": customer_id
        }), 200

    except Exception as e:
        conn.rollback()
        cursor.close()
        conn.close()
        print(f"Inactivate customer error: {str(e)}")
        traceback.print_exc()
        return jsonify({"message": f"Error inactivating customer: {str(e)}"}), 500

# ==============================
# ACTIVATE CUSTOMER
# ==============================
@app.route("/activate-customer/<int:customer_id>", methods=["PUT"])
def activate_customer(customer_id):
    try:
        verify_jwt_in_request()
        claims = get_jwt()

        if claims.get("role") != "Manager":
            return jsonify({"message": "Access Denied - Only Manager can activate customers"}), 403
    except:
        return jsonify({"message": "Invalid Token"}), 401

    conn = get_db_connection()
    if not conn:
        return jsonify({"message": "Database connection failed"}), 500
    
    cursor = conn.cursor(dictionary=True)

    try:
        cursor.execute("SELECT user_id FROM customers WHERE customer_id = %s", (customer_id,))
        customer = cursor.fetchone()
        
        if not customer:
            cursor.close()
            conn.close()
            return jsonify({"message": "Customer not found"}), 404

        user_id = customer["user_id"]

        cursor.execute("""
            UPDATE users 
            SET status = 'Active' 
            WHERE user_id = %s
        """, (user_id,))

        conn.commit()
        cursor.close()
        conn.close()

        return jsonify({
            "message": "Customer account activated successfully",
            "customer_id": customer_id
        }), 200

    except Exception as e:
        conn.rollback()
        cursor.close()
        conn.close()
        print(f"Activate customer error: {str(e)}")
        traceback.print_exc()
        return jsonify({"message": f"Error activating customer: {str(e)}"}), 500

# ==============================
# DELETE CUSTOMER
# ==============================
@app.route("/delete-customer/<int:customer_id>", methods=["DELETE"])
def delete_customer(customer_id):
    try:
        verify_jwt_in_request()
        claims = get_jwt()

        if claims.get("role") != "Manager":
            return jsonify({"message": "Access Denied"}), 403
    except:
        return jsonify({"message": "Invalid Token"}), 401

    conn = get_db_connection()
    if not conn:
        return jsonify({"message": "Database connection failed"}), 500
    
    cursor = conn.cursor(dictionary=True)

    try:
        cursor.execute("SELECT user_id FROM customers WHERE customer_id = %s", (customer_id,))
        customer = cursor.fetchone()
        
        if not customer:
            cursor.close()
            conn.close()
            return jsonify({"message": "Customer not found"}), 404

        user_id = customer["user_id"]

        cursor.execute("DELETE FROM customers WHERE customer_id = %s", (customer_id,))
        cursor.execute("DELETE FROM users WHERE user_id = %s", (user_id,))

        conn.commit()
        cursor.close()
        conn.close()

        return jsonify({"message": "Customer deleted successfully"}), 200

    except Exception as e:
        conn.rollback()
        cursor.close()
        conn.close()
        print(f"Delete error: {str(e)}")
        traceback.print_exc()
        return jsonify({"message": f"Error deleting customer: {str(e)}"}), 500

# ==============================
# CREATE POLICY - FIXED
# ==============================
@app.route("/create-policy", methods=["POST"])
def create_policy():
    try:
        verify_jwt_in_request()
        claims = get_jwt()

        if claims.get("role") != "PolicyProcessor":
            return jsonify({"message": "Access Denied"}), 403
    except:
        return jsonify({"message": "Invalid Token"}), 401

    data = request.json
    identifier = data.get("identifier")

    if not identifier:
        return jsonify({"message": "Customer identifier is required"}), 400

    conn = get_db_connection()
    if not conn:
        return jsonify({"message": "Database connection failed"}), 500
    
    cursor = conn.cursor(dictionary=True)

    try:
        if str(identifier).isdigit():
            cursor.execute("SELECT customer_id FROM customers WHERE customer_id=%s", (identifier,))
        else:
            cursor.execute("""
                SELECT c.customer_id
                FROM customers c
                JOIN users u ON c.user_id = u.user_id
                WHERE u.username=%s
            """, (identifier,))

        customer = cursor.fetchone()

        if not customer:
            cursor.close()
            conn.close()
            return jsonify({"message": "Customer not found"}), 404

        customer_id = customer["customer_id"]

        print(f"✅ Found customer_id: {customer_id}")

        property_value = float(data["property_value"])
        assets_value = float(data["assets_value"])
        coverage_percentage = float(data["coverage_percentage"])

        total_value = property_value + assets_value
        coverage_amount = total_value * (coverage_percentage / 100)
        premium = coverage_amount * 0.02

        cursor.execute("""
            INSERT INTO policies
            (customer_id, policy_group, property_value, date_of_construction,
             assets_value, coverage_percentage, start_date, end_date,
             status, created_at, premium_amount)
            VALUES (%s,%s,%s,%s,%s,%s,%s,%s,%s,NOW(),%s)
        """, (
            customer_id,
            data["policy_group"],
            property_value,
            data["date_of_construction"],
            assets_value,
            coverage_percentage,
            data["start_date"],
            data["end_date"],
            "Pending",
            premium
        ))

        conn.commit()
        policy_id = cursor.lastrowid
        cursor.close()
        conn.close()

        print(f"✅ Policy created successfully - ID: {policy_id}")

        return jsonify({
            "message": "Policy Created Successfully",
            "policy_id": policy_id,
            "premium_amount": premium
        }), 201

    except Exception as e:
        conn.rollback()
        cursor.close()
        conn.close()
        print(f"Create policy error: {str(e)}")
        traceback.print_exc()
        return jsonify({"message": f"Error creating policy: {str(e)}"}), 500

# ==============================
# GET POLICIES
# ==============================
@app.route("/get-policies", methods=["GET"])
def get_policies():
    try:
        verify_jwt_in_request()
        claims = get_jwt()
        
        allowed_roles = ["PolicyProcessor", "Manager"]
        if claims.get("role") not in allowed_roles:
            return jsonify({"message": "Access Denied"}), 403
    except Exception as e:
        print(f"Token error: {str(e)}")
        return jsonify({"message": "Invalid Token"}), 401

    search = request.args.get("search", "").strip()
    status = request.args.get("status", "").strip()
    page = int(request.args.get("page", 1))
    limit = 10
    offset = (page - 1) * limit

    conn = get_db_connection()
    if not conn:
        return jsonify({"message": "Database connection failed"}), 500
    
    cursor = conn.cursor(dictionary=True)

    try:
        cursor.execute("""
            UPDATE policies
            SET status='Expired'
            WHERE end_date < CURDATE() AND status='Active'
        """)
        conn.commit()

        query = """
            SELECT 
                p.policy_id,
                p.customer_id,
                p.policy_group,
                p.property_value,
                p.date_of_construction,
                p.assets_value,
                p.coverage_percentage,
                p.start_date,
                p.end_date,
                p.status,
                p.premium_amount,
                p.created_at,
                c.customer_name
            FROM policies p
            JOIN customers c ON p.customer_id = c.customer_id
        """
        
        conditions = []
        params = []

        if search:
            conditions.append("(c.customer_name LIKE %s OR CAST(p.policy_id AS CHAR) LIKE %s)")
            search_param = f"%{search}%"
            params.extend([search_param, search_param])

        if status:
            conditions.append("p.status = %s")
            params.append(status)

        if conditions:
            query += " WHERE " + " AND ".join(conditions)

        query += " ORDER BY p.created_at DESC LIMIT %s OFFSET %s"
        params.extend([limit, offset])

        cursor.execute(query, tuple(params))
        policies = cursor.fetchall()

        for policy in policies:
            for key in ['date_of_construction', 'start_date', 'end_date', 'created_at']:
                if key in policy and policy[key]:
                    if isinstance(policy[key], datetime):
                        policy[key] = policy[key].strftime('%Y-%m-%d')
                    elif hasattr(policy[key], 'strftime'):
                        policy[key] = policy[key].strftime('%Y-%m-%d')

        cursor.close()
        conn.close()

        return jsonify(policies), 200

    except Exception as e:
        if cursor:
            cursor.close()
        if conn:
            conn.close()
        print(f"Get policies error: {str(e)}")
        traceback.print_exc()
        return jsonify({"message": f"Error fetching policies: {str(e)}"}), 500

# ==============================
# UPDATE POLICY STATUS
# ==============================
@app.route("/update-policy-status", methods=["PUT"])
def update_policy_status():
    try:
        verify_jwt_in_request()
        claims = get_jwt()

        if claims.get("role") != "PolicyProcessor":
            return jsonify({"message": "Access Denied"}), 403
    except:
        return jsonify({"message": "Invalid Token"}), 401

    data = request.json
    policy_id = data.get("policy_id")
    new_status = data.get("status")

    if not policy_id or not new_status:
        return jsonify({"message": "Policy ID and status are required"}), 400

    conn = get_db_connection()
    if not conn:
        return jsonify({"message": "Database connection failed"}), 500
    
    cursor = conn.cursor(dictionary=True)

    try:
        cursor.execute("SELECT status FROM policies WHERE policy_id=%s", (policy_id,))
        policy = cursor.fetchone()
        
        if not policy:
            cursor.close()
            conn.close()
            return jsonify({"message": "Policy not found"}), 404

        old_status = policy["status"]

        cursor.execute("UPDATE policies SET status=%s WHERE policy_id=%s", (new_status, policy_id))

        cursor.execute("""
            CREATE TABLE IF NOT EXISTS policy_logs (
                log_id INT PRIMARY KEY AUTO_INCREMENT,
                policy_id INT NOT NULL,
                old_status VARCHAR(50),
                new_status VARCHAR(50),
                changed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        """)

        cursor.execute("""
            INSERT INTO policy_logs (policy_id, old_status, new_status, changed_at)
            VALUES (%s,%s,%s,NOW())
        """, (policy_id, old_status, new_status))

        conn.commit()
        cursor.close()
        conn.close()

        return jsonify({"message": "Status Updated Successfully"}), 200

    except Exception as e:
        conn.rollback()
        cursor.close()
        conn.close()
        print(f"Update status error: {str(e)}")
        traceback.print_exc()
        return jsonify({"message": f"Error updating status: {str(e)}"}), 500

# ==============================
# MANAGER DASHBOARD STATS
# ==============================
@app.route("/manager-stats", methods=["GET"])
def manager_stats():
    try:
        verify_jwt_in_request()
        claims = get_jwt()
        if claims.get("role") != "Manager":
            return jsonify({"message": "Access Denied"}), 403
    except:
        return jsonify({"message": "Invalid Token"}), 401

    conn = get_db_connection()
    if not conn:
        return jsonify({"message": "Database connection failed"}), 500
    
    cursor = conn.cursor(dictionary=True)

    try:
        cursor.execute("SELECT COUNT(*) AS total_customers FROM customers")
        total_customers = cursor.fetchone()["total_customers"]

        cursor.execute("SELECT COUNT(*) AS total_policies FROM policies")
        total_policies = cursor.fetchone()["total_policies"]

        cursor.execute("SELECT SUM(premium_amount) AS total_premium FROM policies WHERE status='Active'")
        result = cursor.fetchone()
        total_premium = result["total_premium"] if result["total_premium"] else 0

        cursor.execute("SELECT COUNT(*) AS active_customers FROM users WHERE role_id=(SELECT role_id FROM roles WHERE role_name='Customer') AND status='Active'")
        active_customers = cursor.fetchone()["active_customers"]

        cursor.close()
        conn.close()

        return jsonify({
            "total_customers": total_customers,
            "total_policies": total_policies,
            "total_premium": float(total_premium),
            "active_customers": active_customers
        }), 200

    except Exception as e:
        cursor.close()
        conn.close()
        print(f"Manager stats error: {str(e)}")
        traceback.print_exc()
        return jsonify({"message": f"Error fetching stats: {str(e)}"}), 500

# ==============================
# POLICY DASHBOARD STATS
# ==============================
@app.route("/policy-stats", methods=["GET"])
def policy_stats():
    try:
        verify_jwt_in_request()
        claims = get_jwt()
        if claims.get("role") != "PolicyProcessor":
            return jsonify({"message": "Access Denied"}), 403
    except:
        return jsonify({"message": "Invalid Token"}), 401

    conn = get_db_connection()
    if not conn:
        return jsonify({"message": "Database connection failed"}), 500
    
    cursor = conn.cursor(dictionary=True)

    try:
        cursor.execute("SELECT COUNT(*) AS total_policies FROM policies")
        total = cursor.fetchone()["total_policies"]

        cursor.execute("SELECT COUNT(*) AS pending FROM policies WHERE status='Pending'")
        pending = cursor.fetchone()["pending"]

        cursor.execute("SELECT COUNT(*) AS active FROM policies WHERE status='Active'")
        active = cursor.fetchone()["active"]

        cursor.execute("SELECT COUNT(*) AS expired FROM policies WHERE status='Expired'")
        expired = cursor.fetchone()["expired"]

        cursor.close()
        conn.close()

        return jsonify({
            "total_policies": total,
            "pending_policies": pending,
            "active_policies": active,
            "expired_policies": expired
        }), 200

    except Exception as e:
        cursor.close()
        conn.close()
        print(f"Policy stats error: {str(e)}")
        traceback.print_exc()
        return jsonify({"message": f"Error fetching stats: {str(e)}"}), 500

# ==============================
# FILE CLAIM
# ==============================
@app.route("/file-claim", methods=["POST"])
def file_claim():
    try:
        verify_jwt_in_request()
        claims = get_jwt()
        user_id = get_jwt_identity()
        
        allowed_roles = ["ClaimProcessor", "Customer"]
        if claims.get("role") not in allowed_roles:
            return jsonify({"message": "Access Denied"}), 403
    except Exception as e:
        print(f"Token verification error: {str(e)}")
        traceback.print_exc()
        return jsonify({"message": "Invalid Token"}), 401

    data = request.json
    
    required_fields = ["policy_id", "claim_type", "claim_amount", "incident_date", "description"]
    for field in required_fields:
        if field not in data or not data[field]:
            return jsonify({"message": f"Missing required field: {field}"}), 400

    policy_id = data["policy_id"]
    claim_type = data["claim_type"]
    claim_amount = float(data["claim_amount"])
    incident_date = data["incident_date"]
    description = data["description"]

    conn = get_db_connection()
    if not conn:
        return jsonify({"message": "Database connection failed"}), 500
    
    cursor = conn.cursor(dictionary=True)

    try:
        cursor.execute("""
            SELECT p.policy_id, p.customer_id, p.status, p.premium_amount, c.customer_name
            FROM policies p
            JOIN customers c ON p.customer_id = c.customer_id
            WHERE p.policy_id = %s
        """, (policy_id,))
        
        policy = cursor.fetchone()
        
        if not policy:
            cursor.close()
            conn.close()
            return jsonify({"message": "Policy not found"}), 404
        
        if policy["status"] != "Active":
            cursor.close()
            conn.close()
            return jsonify({"message": f"Policy is not active. Current status: {policy['status']}"}), 400

        customer_id = policy["customer_id"]
        claim_number = generate_claim_number()

        cursor.execute("""
            INSERT INTO claims 
            (policy_id, customer_id, claim_number, claim_type, claim_amount, 
             incident_date, description, status, claim_date, created_at)
            VALUES (%s, %s, %s, %s, %s, %s, %s, 'Pending', NOW(), NOW())
        """, (policy_id, customer_id, claim_number, claim_type, claim_amount, 
              incident_date, description))

        claim_id = cursor.lastrowid

        cursor.execute("""
            INSERT INTO claim_logs (claim_id, old_status, new_status, changed_by, comments, changed_at)
            VALUES (%s, NULL, 'Pending', %s, 'Claim filed', NOW())
        """, (claim_id, user_id))

        conn.commit()
        cursor.close()
        conn.close()

        return jsonify({
            "message": "Claim filed successfully",
            "claim_id": claim_id,
            "claim_number": claim_number
        }), 201

    except Exception as e:
        conn.rollback()
        cursor.close()
        conn.close()
        print(f"File claim error: {str(e)}")
        traceback.print_exc()
        return jsonify({"message": f"Error filing claim: {str(e)}"}), 500

# ==============================
# GET ALL CLAIMS
# ==============================
@app.route("/get-claims", methods=["GET"])
def get_claims():
    try:
        verify_jwt_in_request()
        claims = get_jwt()
        
        allowed_roles = ["ClaimProcessor", "Manager"]
        if claims.get("role") not in allowed_roles:
            return jsonify({"message": "Access Denied"}), 403
    except:
        return jsonify({"message": "Invalid Token"}), 401

    search = request.args.get("search", "").strip()
    status = request.args.get("status", "").strip()
    page = int(request.args.get("page", 1))
    limit = 10
    offset = (page - 1) * limit

    conn = get_db_connection()
    if not conn:
        return jsonify({"message": "Database connection failed"}), 500
    
    cursor = conn.cursor(dictionary=True)

    try:
        query = """
            SELECT 
                cl.claim_id,
                cl.claim_number,
                cl.policy_id,
                cl.customer_id,
                cl.claim_type,
                cl.claim_amount,
                cl.approved_amount,
                cl.incident_date,
                cl.claim_date,
                cl.description,
                cl.status,
                cl.rejection_reason,
                cl.processed_date,
                c.customer_name,
                c.contact_number,
                p.policy_group,
                u.username as processed_by_username
            FROM claims cl
            JOIN customers c ON cl.customer_id = c.customer_id
            JOIN policies p ON cl.policy_id = p.policy_id
            LEFT JOIN users u ON cl.processed_by = u.user_id
        """
        
        conditions = []
        params = []

        if search:
            conditions.append("(cl.claim_number LIKE %s OR c.customer_name LIKE %s OR CAST(cl.claim_id AS CHAR) LIKE %s)")
            search_param = f"%{search}%"
            params.extend([search_param, search_param, search_param])

        if status:
            conditions.append("cl.status = %s")
            params.append(status)

        if conditions:
            query += " WHERE " + " AND ".join(conditions)

        query += " ORDER BY cl.claim_date DESC LIMIT %s OFFSET %s"
        params.extend([limit, offset])

        cursor.execute(query, tuple(params))
        claims_data = cursor.fetchall()

        for claim in claims_data:
            for key in ['incident_date', 'claim_date', 'processed_date']:
                if key in claim and claim[key]:
                    if isinstance(claim[key], datetime):
                        claim[key] = claim[key].strftime('%Y-%m-%d')
                    elif hasattr(claim[key], 'strftime'):
                        claim[key] = claim[key].strftime('%Y-%m-%d')

        cursor.close()
        conn.close()

        return jsonify(claims_data), 200

    except Exception as e:
        if cursor:
            cursor.close()
        if conn:
            conn.close()
        print(f"Get claims error: {str(e)}")
        traceback.print_exc()
        return jsonify({"message": f"Error fetching claims: {str(e)}"}), 500

# ==============================
# UPDATE CLAIM STATUS
# ==============================
@app.route("/update-claim-status", methods=["PUT"])
def update_claim_status():
    try:
        verify_jwt_in_request()
        claims = get_jwt()
        user_id = get_jwt_identity()

        if claims.get("role") != "ClaimProcessor":
            return jsonify({"message": "Access Denied"}), 403
    except:
        return jsonify({"message": "Invalid Token"}), 401

    data = request.json
    claim_id = data.get("claim_id")
    new_status = data.get("status")
    approved_amount = data.get("approved_amount")
    rejection_reason = data.get("rejection_reason")
    comments = data.get("comments", "")

    if not claim_id or not new_status:
        return jsonify({"message": "Claim ID and status are required"}), 400

    conn = get_db_connection()
    if not conn:
        return jsonify({"message": "Database connection failed"}), 500
    
    cursor = conn.cursor(dictionary=True)

    try:
        cursor.execute("SELECT status, claim_amount FROM claims WHERE claim_id=%s", (claim_id,))
        claim = cursor.fetchone()
        
        if not claim:
            cursor.close()
            conn.close()
            return jsonify({"message": "Claim not found"}), 404

        old_status = claim["status"]
        claim_amount = claim["claim_amount"]

        if new_status == "Approved":
            if not approved_amount:
                approved_amount = claim_amount
            else:
                approved_amount = float(approved_amount)
                if approved_amount > claim_amount:
                    cursor.close()
                    conn.close()
                    return jsonify({"message": "Approved amount cannot exceed claim amount"}), 400
        else:
            approved_amount = None

        cursor.execute("""
            UPDATE claims 
            SET status=%s, approved_amount=%s, rejection_reason=%s, 
                processed_by=%s, processed_date=NOW()
            WHERE claim_id=%s
        """, (new_status, approved_amount, rejection_reason, user_id, claim_id))

        cursor.execute("""
            INSERT INTO claim_logs (claim_id, old_status, new_status, changed_by, comments, changed_at)
            VALUES (%s, %s, %s, %s, %s, NOW())
        """, (claim_id, old_status, new_status, user_id, comments or f"Status changed to {new_status}"))

        conn.commit()
        cursor.close()
        conn.close()

        return jsonify({"message": "Claim status updated successfully"}), 200

    except Exception as e:
        conn.rollback()
        cursor.close()
        conn.close()
        print(f"Update claim status error: {str(e)}")
        traceback.print_exc()
        return jsonify({"message": f"Error updating claim status: {str(e)}"}), 500

# ==============================
# GET CLAIM DETAILS
# ==============================
@app.route("/get-claim/<int:claim_id>", methods=["GET"])
def get_claim_details(claim_id):
    try:
        verify_jwt_in_request()
        claims = get_jwt()
        
        allowed_roles = ["ClaimProcessor", "Manager", "Customer"]
        if claims.get("role") not in allowed_roles:
            return jsonify({"message": "Access Denied"}), 403
    except:
        return jsonify({"message": "Invalid Token"}), 401

    conn = get_db_connection()
    if not conn:
        return jsonify({"message": "Database connection failed"}), 500
    
    cursor = conn.cursor(dictionary=True)

    try:
        cursor.execute("""
            SELECT 
                cl.*,
                c.customer_name,
                c.contact_number,
                c.email,
                c.address,
                p.policy_group,
                p.premium_amount,
                p.start_date as policy_start_date,
                p.end_date as policy_end_date,
                u.username as processed_by_username
            FROM claims cl
            JOIN customers c ON cl.customer_id = c.customer_id
            JOIN policies p ON cl.policy_id = p.policy_id
            LEFT JOIN users u ON cl.processed_by = u.user_id
            WHERE cl.claim_id = %s
        """, (claim_id,))
        
        claim = cursor.fetchone()
        
        if not claim:
            cursor.close()
            conn.close()
            return jsonify({"message": "Claim not found"}), 404

        cursor.execute("""
            SELECT 
                cl.log_id,
                cl.old_status,
                cl.new_status,
                cl.comments,
                cl.changed_at,
                u.username as changed_by_username
            FROM claim_logs cl
            JOIN users u ON cl.changed_by = u.user_id
            WHERE cl.claim_id = %s
            ORDER BY cl.changed_at DESC
        """, (claim_id,))
        
        logs = cursor.fetchall()

        for key in ['incident_date', 'claim_date', 'processed_date', 'created_at', 'policy_start_date', 'policy_end_date']:
            if key in claim and claim[key]:
                if isinstance(claim[key], datetime):
                    claim[key] = claim[key].strftime('%Y-%m-%d')
                elif hasattr(claim[key], 'strftime'):
                    claim[key] = claim[key].strftime('%Y-%m-%d')

        for log in logs:
            if 'changed_at' in log and log['changed_at']:
                if isinstance(log['changed_at'], datetime):
                    log['changed_at'] = log['changed_at'].strftime('%Y-%m-%d %H:%M:%S')

        claim['logs'] = logs

        cursor.close()
        conn.close()

        return jsonify(claim), 200

    except Exception as e:
        if cursor:
            cursor.close()
        if conn:
            conn.close()
        print(f"Get claim details error: {str(e)}")
        traceback.print_exc()
        return jsonify({"message": f"Error fetching claim details: {str(e)}"}), 500

# ==============================
# CLAIM PROCESSOR DASHBOARD STATS
# ==============================
@app.route("/claim-stats", methods=["GET"])
def claim_stats():
    try:
        verify_jwt_in_request()
        claims = get_jwt()
        if claims.get("role") != "ClaimProcessor":
            return jsonify({"message": "Access Denied"}), 403
    except:
        return jsonify({"message": "Invalid Token"}), 401

    conn = get_db_connection()
    if not conn:
        return jsonify({"message": "Database connection failed"}), 500
    
    cursor = conn.cursor(dictionary=True)

    try:
        cursor.execute("SELECT COUNT(*) AS total_claims FROM claims")
        total = cursor.fetchone()["total_claims"]

        cursor.execute("SELECT COUNT(*) AS pending FROM claims WHERE status='Pending'")
        pending = cursor.fetchone()["pending"]

        cursor.execute("SELECT COUNT(*) AS approved FROM claims WHERE status='Approved'")
        approved = cursor.fetchone()["approved"]

        cursor.execute("SELECT COUNT(*) AS rejected FROM claims WHERE status='Rejected'")
        rejected = cursor.fetchone()["rejected"]

        cursor.execute("SELECT SUM(approved_amount) AS total_approved FROM claims WHERE status='Approved'")
        result = cursor.fetchone()
        total_approved_amount = result["total_approved"] if result["total_approved"] else 0

        cursor.execute("SELECT SUM(claim_amount) AS total_claimed FROM claims")
        result = cursor.fetchone()
        total_claimed_amount = result["total_claimed"] if result["total_claimed"] else 0

        cursor.close()
        conn.close()

        return jsonify({
            "total_claims": total,
            "pending_claims": pending,
            "approved_claims": approved,
            "rejected_claims": rejected,
            "total_approved_amount": float(total_approved_amount),
            "total_claimed_amount": float(total_claimed_amount)
        }), 200

    except Exception as e:
        cursor.close()
        conn.close()
        print(f"Claim stats error: {str(e)}")
        traceback.print_exc()
        return jsonify({"message": f"Error fetching stats: {str(e)}"}), 500

# ==============================
# GET ACTIVE POLICIES
# ==============================
@app.route("/get-active-policies", methods=["GET"])
def get_active_policies():
    try:
        verify_jwt_in_request()
        claims = get_jwt()
        
        allowed_roles = ["ClaimProcessor", "Customer"]
        if claims.get("role") not in allowed_roles:
            return jsonify({"message": "Access Denied"}), 403
    except:
        return jsonify({"message": "Invalid Token"}), 401

    search = request.args.get("search", "").strip()

    conn = get_db_connection()
    if not conn:
        return jsonify({"message": "Database connection failed"}), 500
    
    cursor = conn.cursor(dictionary=True)

    try:
        query = """
            SELECT 
                p.policy_id,
                p.policy_group,
                p.premium_amount,
                p.start_date,
                p.end_date,
                c.customer_id,
                c.customer_name,
                c.contact_number
            FROM policies p
            JOIN customers c ON p.customer_id = c.customer_id
            WHERE p.status = 'Active'
        """
        
        params = []

        if search:
            query += " AND (c.customer_name LIKE %s OR CAST(p.policy_id AS CHAR) LIKE %s)"
            search_param = f"%{search}%"
            params = [search_param, search_param]

        query += " ORDER BY p.policy_id DESC"

        if params:
            cursor.execute(query, tuple(params))
        else:
            cursor.execute(query)

        policies = cursor.fetchall()

        for policy in policies:
            for key in ['start_date', 'end_date']:
                if key in policy and policy[key]:
                    if isinstance(policy[key], datetime):
                        policy[key] = policy[key].strftime('%Y-%m-%d')
                    elif hasattr(policy[key], 'strftime'):
                        policy[key] = policy[key].strftime('%Y-%m-%d')

        cursor.close()
        conn.close()

        return jsonify(policies), 200

    except Exception as e:
        if cursor:
            cursor.close()
        if conn:
            conn.close()
        print(f"Get active policies error: {str(e)}")
        traceback.print_exc()
        return jsonify({"message": f"Error fetching policies: {str(e)}"}), 500

# ==============================
# CUSTOMER DASHBOARD STATS        
# ==============================
@app.route("/customer-stats", methods=["GET"])
def customer_stats():
    try:
        verify_jwt_in_request()
        claims = get_jwt()
        user_id = get_jwt_identity()
        
        if claims.get("role") != "Customer":
            return jsonify({"message": "Access Denied"}), 403
    except:
        return jsonify({"message": "Invalid Token"}), 401

    conn = get_db_connection()
    if not conn:
        return jsonify({"message": "Database connection failed"}), 500
    
    cursor = conn.cursor(dictionary=True)

    try:
        cursor.execute("SELECT customer_id FROM customers WHERE user_id = %s", (user_id,))
        customer = cursor.fetchone()
        
        if not customer:
            cursor.close()
            conn.close()
            return jsonify({"message": "Customer not found"}), 404
        
        customer_id = customer["customer_id"]

        cursor.execute("SELECT COUNT(*) AS total_policies FROM policies WHERE customer_id = %s", (customer_id,))
        total_policies = cursor.fetchone()["total_policies"]

        cursor.execute("SELECT COUNT(*) AS active_policies FROM policies WHERE customer_id = %s AND status='Active'", (customer_id,))
        active_policies = cursor.fetchone()["active_policies"]

        cursor.execute("SELECT SUM(premium_amount) AS total_premium FROM policies WHERE customer_id = %s AND status='Active'", (customer_id,))
        result = cursor.fetchone()
        total_premium = result["total_premium"] if result["total_premium"] else 0

        cursor.execute("SELECT COUNT(*) AS total_claims FROM claims WHERE customer_id = %s", (customer_id,))
        total_claims = cursor.fetchone()["total_claims"]

        cursor.execute("SELECT COUNT(*) AS pending_claims FROM claims WHERE customer_id = %s AND status='Pending'", (customer_id,))
        pending_claims = cursor.fetchone()["pending_claims"]

        cursor.execute("SELECT COUNT(*) AS approved_claims FROM claims WHERE customer_id = %s AND status='Approved'", (customer_id,))
        approved_claims = cursor.fetchone()["approved_claims"]

        cursor.close()
        conn.close()

        return jsonify({
            "total_policies": total_policies,
            "active_policies": active_policies,
            "total_premium": float(total_premium),
            "total_claims": total_claims,
            "pending_claims": pending_claims,
            "approved_claims": approved_claims
        }), 200

    except Exception as e:
        cursor.close()
        conn.close()
        print(f"Customer stats error: {str(e)}")
        traceback.print_exc()
        return jsonify({"message": f"Error fetching stats: {str(e)}"}), 500

# ==============================
# GET CUSTOMER POLICIES
# ==============================
@app.route("/customer-policies", methods=["GET"])
def get_customer_policies():
    try:
        verify_jwt_in_request()
        claims = get_jwt()
        user_id = get_jwt_identity()
        
        if claims.get("role") != "Customer":
            return jsonify({"message": "Access Denied"}), 403
    except:
        return jsonify({"message": "Invalid Token"}), 401

    conn = get_db_connection()
    if not conn:
        return jsonify({"message": "Database connection failed"}), 500
    
    cursor = conn.cursor(dictionary=True)

    try:
        cursor.execute("SELECT customer_id FROM customers WHERE user_id = %s", (user_id,))
        customer = cursor.fetchone()
        
        if not customer:
            cursor.close()
            conn.close()
            return jsonify({"message": "Customer not found"}), 404
        
        customer_id = customer["customer_id"]

        cursor.execute("""
            SELECT 
                policy_id,
                policy_group,
                property_value,
                assets_value,
                coverage_percentage,
                start_date,
                end_date,
                status,
                premium_amount,
                created_at
            FROM policies
            WHERE customer_id = %s
            ORDER BY created_at DESC
        """, (customer_id,))

        policies = cursor.fetchall()

        for policy in policies:
            for key in ['start_date', 'end_date', 'created_at']:
                if key in policy and policy[key]:
                    if isinstance(policy[key], datetime):
                        policy[key] = policy[key].strftime('%Y-%m-%d')
                    elif hasattr(policy[key], 'strftime'):
                        policy[key] = policy[key].strftime('%Y-%m-%d')

        cursor.close()
        conn.close()

        return jsonify(policies), 200

    except Exception as e:
        cursor.close()
        conn.close()
        print(f"Get customer policies error: {str(e)}")
        traceback.print_exc()
        return jsonify({"message": f"Error fetching policies: {str(e)}"}), 500

# ==============================
# GET CUSTOMER CLAIMS
# ==============================
@app.route("/customer-claims", methods=["GET"])
def get_customer_claims():
    try:
        verify_jwt_in_request()
        claims = get_jwt()
        user_id = get_jwt_identity()
        
        if claims.get("role") != "Customer":
            return jsonify({"message": "Access Denied"}), 403
    except:
        return jsonify({"message": "Invalid Token"}), 401

    conn = get_db_connection()
    if not conn:
        return jsonify({"message": "Database connection failed"}), 500
    
    cursor = conn.cursor(dictionary=True)

    try:
        cursor.execute("SELECT customer_id FROM customers WHERE user_id = %s", (user_id,))
        customer = cursor.fetchone()
        
        if not customer:
            cursor.close()
            conn.close()
            return jsonify({"message": "Customer not found"}), 404
        
        customer_id = customer["customer_id"]

        cursor.execute("""
            SELECT 
                cl.claim_id,
                cl.claim_number,
                cl.policy_id,
                cl.claim_type,
                cl.claim_amount,
                cl.approved_amount,
                cl.incident_date,
                cl.claim_date,
                cl.status,
                cl.rejection_reason,
                p.policy_group
            FROM claims cl
            JOIN policies p ON cl.policy_id = p.policy_id
            WHERE cl.customer_id = %s
            ORDER BY cl.claim_date DESC
        """, (customer_id,))

        claims_data = cursor.fetchall()

        for claim in claims_data:
            for key in ['incident_date', 'claim_date']:
                if key in claim and claim[key]:
                    if isinstance(claim[key], datetime):
                        claim[key] = claim[key].strftime('%Y-%m-%d')
                    elif hasattr(claim[key], 'strftime'):
                        claim[key] = claim[key].strftime('%Y-%m-%d')

        cursor.close()
        conn.close()

        return jsonify(claims_data), 200

    except Exception as e:
        cursor.close()
        conn.close()
        print(f"Get customer claims error: {str(e)}")
        traceback.print_exc()
        return jsonify({"message": f"Error fetching claims: {str(e)}"}), 500

# ==============================
# GET CUSTOMER PROFILE
# ==============================
@app.route("/customer-profile", methods=["GET"])
def get_customer_profile():
    try:
        verify_jwt_in_request()
        claims = get_jwt()
        user_id = get_jwt_identity()
        
        if claims.get("role") != "Customer":
            return jsonify({"message": "Access Denied"}), 403
    except:
        return jsonify({"message": "Invalid Token"}), 401

    conn = get_db_connection()
    if not conn:
        return jsonify({"message": "Database connection failed"}), 500
    
    cursor = conn.cursor(dictionary=True)

    try:
        cursor.execute("""
            SELECT 
                c.customer_id,
                c.user_id,
                c.customer_name,
                c.contact_number,
                c.address,
                c.email,
                c.city,
                c.state,
                c.pin_code,
                c.gender,
                c.policy_plan_type,
                c.created_at,
                u.username
            FROM customers c
            JOIN users u ON c.user_id = u.user_id
            WHERE c.user_id = %s
        """, (user_id,))

        profile = cursor.fetchone()
        
        if profile and profile.get('created_at'):
            if isinstance(profile['created_at'], datetime):
                profile['created_at'] = profile['created_at'].strftime('%Y-%m-%d')
        
        cursor.close()
        conn.close()

        if not profile:
            return jsonify({"message": "Profile not found"}), 404

        return jsonify(profile), 200

    except Exception as e:
        cursor.close()
        conn.close()
        print(f"Get customer profile error: {str(e)}")
        traceback.print_exc()
        return jsonify({"message": f"Error fetching profile: {str(e)}"}), 500

# ==============================
# UPDATE CUSTOMER PROFILE
# ==============================
@app.route("/update-customer-profile", methods=["PUT"])
def update_customer_profile():
    try:
        verify_jwt_in_request()
        claims = get_jwt()
        user_id = get_jwt_identity()
        
        if claims.get("role") != "Customer":
            return jsonify({"message": "Access Denied"}), 403
    except:
        return jsonify({"message": "Invalid Token"}), 401

    data = request.json

    conn = get_db_connection()
    if not conn:
        return jsonify({"message": "Database connection failed"}), 500
    
    cursor = conn.cursor(dictionary=True)

    try:
        cursor.execute("SELECT customer_id FROM customers WHERE user_id = %s", (user_id,))
        customer = cursor.fetchone()
        
        if not customer:
            cursor.close()
            conn.close()
            return jsonify({"message": "Customer not found"}), 404

        cursor.execute("""
            UPDATE customers 
            SET contact_number = %s, 
                address = %s, 
                email = %s,
                city = %s,
                state = %s,
                pin_code = %s
            WHERE user_id = %s
        """, (
            data.get("contact_number"),
            data.get("address"),
            data.get("email"),
            data.get("city"),
            data.get("state"),
            data.get("pin_code"),
            user_id
        ))

        conn.commit()
        cursor.close()
        conn.close()

        return jsonify({"message": "Profile updated successfully"}), 200

    except Exception as e:
        conn.rollback()
        cursor.close()
        conn.close()
        print(f"Update profile error: {str(e)}")
        traceback.print_exc()
        return jsonify({"message": f"Error updating profile: {str(e)}"}), 500

# ==============================
# CUSTOMER FILE CLAIM
# ==============================
@app.route("/customer-file-claim", methods=["POST"])
def customer_file_claim():
    try:
        verify_jwt_in_request()
        claims = get_jwt()
        user_id = get_jwt_identity()
        
        if claims.get("role") != "Customer":
            return jsonify({"message": "Access Denied"}), 403
    except:
        return jsonify({"message": "Invalid Token"}), 401

    data = request.json

    required_fields = ["policy_id", "claim_type", "claim_amount", "incident_date", "description"]
    for field in required_fields:
        if field not in data or not data[field]:
            return jsonify({"message": f"Missing required field: {field}"}), 400

    conn = get_db_connection()
    if not conn:
        return jsonify({"message": "Database connection failed"}), 500
    
    cursor = conn.cursor(dictionary=True)

    try:
        cursor.execute("SELECT customer_id FROM customers WHERE user_id = %s", (user_id,))
        customer = cursor.fetchone()
        
        if not customer:
            cursor.close()
            conn.close()
            return jsonify({"message": "Customer not found"}), 404
        
        customer_id = customer["customer_id"]

        cursor.execute("""
            SELECT policy_id, status 
            FROM policies 
            WHERE policy_id = %s AND customer_id = %s
        """, (data["policy_id"], customer_id))
        
        policy = cursor.fetchone()
        
        if not policy:
            cursor.close()
            conn.close()
            return jsonify({"message": "Policy not found or doesn't belong to you"}), 404
        
        if policy["status"] != "Active":
            cursor.close()
            conn.close()
            return jsonify({"message": f"Policy is not active. Status: {policy['status']}"}), 400

        claim_number = generate_claim_number()

        cursor.execute("""
            INSERT INTO claims 
            (policy_id, customer_id, claim_number, claim_type, claim_amount, 
             incident_date, description, status, claim_date, created_at)
            VALUES (%s, %s, %s, %s, %s, %s, %s, 'Pending', NOW(), NOW())
        """, (
            data["policy_id"],
            customer_id,
            claim_number,
            data["claim_type"],
            float(data["claim_amount"]),
            data["incident_date"],
            data["description"]
        ))

        claim_id = cursor.lastrowid

        cursor.execute("""
            INSERT INTO claim_logs (claim_id, old_status, new_status, changed_by, comments, changed_at)
            VALUES (%s, NULL, 'Pending', %s, 'Claim filed by customer', NOW())
        """, (claim_id, user_id))

        conn.commit()
        cursor.close()
        conn.close()

        return jsonify({
            "message": "Claim filed successfully",
            "claim_id": claim_id,
            "claim_number": claim_number
        }), 201

    except Exception as e:
        conn.rollback()
        cursor.close()
        conn.close()
        print(f"Customer file claim error: {str(e)}")
        traceback.print_exc()
        return jsonify({"message": f"Error filing claim: {str(e)}"}), 500

# ==============================
# GET RENEWABLE POLICIES (PolicyProcessor & Customer) - FR 5.1, 5.2
# ==============================
@app.route("/get-renewable-policies", methods=["GET"])
def get_renewable_policies():
    try:
        verify_jwt_in_request()
        claims = get_jwt()
        user_id = get_jwt_identity()
        user_role = claims.get("role")

        allowed_roles = ["PolicyProcessor", "Customer"]
        if user_role not in allowed_roles:
            return jsonify({"message": "Access Denied"}), 403
    except Exception as e:
        print(f"Token verification error: {str(e)}")
        return jsonify({"message": "Invalid Token"}), 401

    search_policy_id = request.args.get("policy_id", "").strip()
    search_customer_name = request.args.get("customer_name", "").strip()

    conn = get_db_connection()
    if not conn:
        return jsonify({"message": "Database connection failed"}), 500
    
    cursor = conn.cursor(dictionary=True)

    try:
        query = """
            SELECT 
                p.policy_id,
                p.customer_id,
                p.policy_group,
                p.property_value,
                p.assets_value,
                p.coverage_percentage,
                p.start_date,
                p.end_date,
                p.premium_amount,
                p.status,
                p.renewal_count,
                p.last_renewed_date,
                c.customer_name,
                c.contact_number,
                c.email,
                DATEDIFF(p.end_date, CURDATE()) as days_to_expiry
            FROM policies p
            JOIN customers c ON p.customer_id = c.customer_id
            WHERE p.status = 'Active'
        """
        
        params = []

        # FR 5.2: Customer can only see their own policies
        if user_role == "Customer":
            cursor.execute("SELECT customer_id FROM customers WHERE user_id = %s", (user_id,))
            customer = cursor.fetchone()
            
            if not customer:
                cursor.close()
                conn.close()
                return jsonify({"message": "Customer not found"}), 404
            
            query += " AND p.customer_id = %s"
            params.append(customer["customer_id"])
        
        # FR 5.2: Search by Policy ID (both roles)
        if search_policy_id:
            try:
                query += " AND p.policy_id = %s"
                params.append(int(search_policy_id))
            except ValueError:
                pass

        # FR 5.2: Search by Customer Name (PolicyProcessor only)
        if user_role == "PolicyProcessor" and search_customer_name:
            query += " AND c.customer_name LIKE %s"
            params.append(f"%{search_customer_name}%")

        query += " ORDER BY p.end_date ASC"

        if params:
            cursor.execute(query, tuple(params))
        else:
            cursor.execute(query)

        policies = cursor.fetchall()
        
        # Format dates and calculate renewal details
        for policy in policies:
            for key in ['start_date', 'end_date', 'last_renewed_date']:
                if key in policy and policy[key]:
                    if isinstance(policy[key], datetime):
                        policy[key] = policy[key].strftime('%Y-%m-%d')
                    elif hasattr(policy[key], 'strftime'):
                        policy[key] = policy[key].strftime('%Y-%m-%d')
            
            # FR 5.3: Calculate renewal details
            policy['can_renew'] = policy['days_to_expiry'] <= 60  # Can renew 60 days before expiry
            policy['renewal_amount'] = float(policy['premium_amount']) * 1.05  # 5% increase
        
        cursor.close()
        conn.close()

        return jsonify(policies), 200

    except Exception as e:
        if cursor:
            cursor.close()
        if conn:
            conn.close()
        print(f"Error: {str(e)}")
        traceback.print_exc()
        return jsonify({"message": f"Error fetching renewable policies: {str(e)}"}), 500

# ==============================
# CREATE POLICY RENEWAL (PolicyProcessor & Customer) - FR 5.1, 5.3, 5.4
# ==============================
@app.route("/create-renewal", methods=["POST"])
def create_renewal():
    try:
        verify_jwt_in_request()
        claims = get_jwt()
        user_id = get_jwt_identity()
        user_role = claims.get("role")

        allowed_roles = ["PolicyProcessor", "Customer"]
        if user_role not in allowed_roles:
            return jsonify({"message": "Access Denied"}), 403
    except Exception as e:
        print(f"Token verification error: {str(e)}")
        return jsonify({"message": "Invalid Token"}), 401

    data = request.json
    policy_id = data.get("policy_id")

    if not policy_id:
        return jsonify({"message": "Policy ID is required"}), 400

    conn = get_db_connection()
    if not conn:
        return jsonify({"message": "Database connection failed"}), 500
    
    cursor = conn.cursor(dictionary=True)

    try:
        # Get policy details
        cursor.execute("""
            SELECT 
                p.policy_id,
                p.customer_id,
                p.policy_group,
                p.start_date,
                p.end_date,
                p.premium_amount,
                p.status,
                p.renewal_count,
                c.customer_name
            FROM policies p
            JOIN customers c ON p.customer_id = c.customer_id
            WHERE p.policy_id = %s
        """, (policy_id,))
        
        policy = cursor.fetchone()
        
        if not policy:
            cursor.close()
            conn.close()
            return jsonify({"message": "Policy not found"}), 404

        # FR 5.1: Check if policy is Active
        if policy["status"] != "Active":
            cursor.close()
            conn.close()
            return jsonify({"message": f"Policy is not in 'Active' status. Current status: {policy['status']}"}), 400

        # If Customer, verify ownership
        if user_role == "Customer":
            cursor.execute("SELECT customer_id FROM customers WHERE user_id = %s", (user_id,))
            customer = cursor.fetchone()
            
            if not customer or customer["customer_id"] != policy["customer_id"]:
                cursor.close()
                conn.close()
                return jsonify({"message": "Access Denied - Not your policy"}), 403

        # Check if renewal already exists
        cursor.execute("""
            SELECT renewal_id FROM policy_renewals 
            WHERE policy_id = %s AND status = 'Pending'
        """, (policy_id,))
        
        if cursor.fetchone():
            cursor.close()
            conn.close()
            return jsonify({"message": "A pending renewal already exists for this policy"}), 400

        # FR 5.4: Generate renewal number
        renewal_number = generate_renewal_number(policy_id)

        # FR 5.3 & 5.4: Calculate renewal details (1 year extension)
        original_start_date = policy["start_date"]
        original_end_date = policy["end_date"]
        
        # New policy starts from the day after current expiry
        if isinstance(original_end_date, str):
            renewal_start_date = datetime.strptime(original_end_date, '%Y-%m-%d') + timedelta(days=1)
        else:
            renewal_start_date = original_end_date + timedelta(days=1)
        
        # Renewal for 1 year
        renewal_end_date = renewal_start_date + timedelta(days=365)
        
        # Renewal amount: 5% increase
        renewal_amount = float(policy["premium_amount"]) * 1.05

        # Create renewal record
        cursor.execute("""
            INSERT INTO policy_renewals 
            (policy_id, customer_id, renewal_number, original_start_date, original_end_date,
             renewal_start_date, renewal_end_date, renewal_date, renewal_amount, status, created_at)
            VALUES (%s, %s, %s, %s, %s, %s, %s, NOW(), %s, 'Pending', NOW())
        """, (
            policy_id,
            policy["customer_id"],
            renewal_number,
            original_start_date,
            original_end_date,
            renewal_start_date.strftime('%Y-%m-%d'),
            renewal_end_date.strftime('%Y-%m-%d'),
            renewal_amount
        ))

        renewal_id = cursor.lastrowid

        conn.commit()
        cursor.close()
        conn.close()

        return jsonify({
            "message": "Policy renewal request created successfully",
            "renewal_id": renewal_id,
            "renewal_number": renewal_number,
            "renewal_start_date": renewal_start_date.strftime('%Y-%m-%d'),
            "renewal_end_date": renewal_end_date.strftime('%Y-%m-%d'),
            "renewal_amount": renewal_amount
        }), 201

    except Exception as e:
        conn.rollback()
        if cursor:
            cursor.close()
        if conn:
            conn.close()
        print(f"Create renewal error: {str(e)}")
        traceback.print_exc()
        return jsonify({"message": f"Error creating renewal: {str(e)}"}), 500

# ==============================
# GET ALL RENEWALS (PolicyProcessor & Manager)
# ==============================
@app.route("/get-renewals", methods=["GET"])
def get_renewals():
    try:
        verify_jwt_in_request()
        claims = get_jwt()
        user_role = claims.get("role")

        allowed_roles = ["PolicyProcessor", "Manager"]
        if user_role not in allowed_roles:
            return jsonify({"message": "Access Denied"}), 403
    except Exception as e:
        print(f"Token verification error: {str(e)}")
        return jsonify({"message": "Invalid Token"}), 401

    search = request.args.get("search", "").strip()
    status = request.args.get("status", "").strip()

    conn = get_db_connection()
    if not conn:
        return jsonify({"message": "Database connection failed"}), 500
    
    cursor = conn.cursor(dictionary=True)

    try:
        query = """
            SELECT 
                r.renewal_id,
                r.policy_id,
                r.customer_id,
                r.renewal_number,
                r.original_start_date,
                r.original_end_date,
                r.renewal_start_date,
                r.renewal_end_date,
                r.renewal_date,
                r.renewal_amount,
                r.status,
                r.processed_date,
                c.customer_name,
                c.contact_number,
                p.policy_group,
                p.premium_amount as original_premium,
                u.username as processed_by_username
            FROM policy_renewals r
            JOIN customers c ON r.customer_id = c.customer_id
            JOIN policies p ON r.policy_id = p.policy_id
            LEFT JOIN users u ON r.processed_by = u.user_id
            WHERE 1=1
        """
        
        params = []

        if search:
            query += " AND (r.renewal_number LIKE %s OR c.customer_name LIKE %s OR CAST(r.policy_id AS CHAR) LIKE %s)"
            search_param = f"%{search}%"
            params.extend([search_param, search_param, search_param])

        if status:
            query += " AND r.status = %s"
            params.append(status)

        query += " ORDER BY r.renewal_date DESC"

        if params:
            cursor.execute(query, tuple(params))
        else:
            cursor.execute(query)

        renewals = cursor.fetchall()
        
        # Format dates
        for renewal in renewals:
            for key in ['original_start_date', 'original_end_date', 'renewal_start_date', 
                       'renewal_end_date', 'renewal_date', 'processed_date']:
                if key in renewal and renewal[key]:
                    if isinstance(renewal[key], datetime):
                        renewal[key] = renewal[key].strftime('%Y-%m-%d %H:%M:%S')
                    elif hasattr(renewal[key], 'strftime'):
                        renewal[key] = renewal[key].strftime('%Y-%m-%d')
        
        cursor.close()
        conn.close()

        return jsonify(renewals), 200

    except Exception as e:
        if cursor:
            cursor.close()
        if conn:
            conn.close()
        print(f"Get renewals error: {str(e)}")
        traceback.print_exc()
        return jsonify({"message": f"Error fetching renewals: {str(e)}"}), 500

# ==============================
# GET CUSTOMER RENEWALS (Customer)
# ==============================
@app.route("/customer-renewals", methods=["GET"])
def get_customer_renewals():
    try:
        verify_jwt_in_request()
        claims = get_jwt()
        user_id = get_jwt_identity()

        if claims.get("role") != "Customer":
            return jsonify({"message": "Access Denied"}), 403
    except:
        return jsonify({"message": "Invalid Token"}), 401

    conn = get_db_connection()
    if not conn:
        return jsonify({"message": "Database connection failed"}), 500
    
    cursor = conn.cursor(dictionary=True)

    try:
        cursor.execute("SELECT customer_id FROM customers WHERE user_id = %s", (user_id,))
        customer = cursor.fetchone()
        
        if not customer:
            cursor.close()
            conn.close()
            return jsonify({"message": "Customer not found"}), 404
        
        customer_id = customer["customer_id"]

        cursor.execute("""
            SELECT 
                r.renewal_id,
                r.policy_id,
                r.renewal_number,
                r.original_start_date,
                r.original_end_date,
                r.renewal_start_date,
                r.renewal_end_date,
                r.renewal_date,
                r.renewal_amount,
                r.status,
                p.policy_group,
                p.premium_amount as original_premium
            FROM policy_renewals r
            JOIN policies p ON r.policy_id = p.policy_id
            WHERE r.customer_id = %s
            ORDER BY r.renewal_date DESC
        """, (customer_id,))

        renewals = cursor.fetchall()
        
        # Format dates
        for renewal in renewals:
            for key in ['original_start_date', 'original_end_date', 'renewal_start_date', 
                       'renewal_end_date', 'renewal_date']:
                if key in renewal and renewal[key]:
                    if isinstance(renewal[key], datetime):
                        renewal[key] = renewal[key].strftime('%Y-%m-%d')
                    elif hasattr(renewal[key], 'strftime'):
                        renewal[key] = renewal[key].strftime('%Y-%m-%d')
        
        cursor.close()
        conn.close()

        return jsonify(renewals), 200

    except Exception as e:
        cursor.close()
        conn.close()
        print(f"Get customer renewals error: {str(e)}")
        traceback.print_exc()
        return jsonify({"message": f"Error fetching renewals: {str(e)}"}), 500

# ==============================
# APPROVE/REJECT RENEWAL (PolicyProcessor Only)
# ==============================
@app.route("/update-renewal-status", methods=["PUT"])
def update_renewal_status():
    try:
        verify_jwt_in_request()
        claims = get_jwt()
        user_id = get_jwt_identity()

        if claims.get("role") != "PolicyProcessor":
            return jsonify({"message": "Access Denied - Only PolicyProcessor can approve renewals"}), 403
    except:
        return jsonify({"message": "Invalid Token"}), 401

    data = request.json
    renewal_id = data.get("renewal_id")
    new_status = data.get("status")  # 'Approved' or 'Rejected'

    if not renewal_id or not new_status:
        return jsonify({"message": "Renewal ID and status are required"}), 400

    if new_status not in ['Approved', 'Rejected']:
        return jsonify({"message": "Status must be 'Approved' or 'Rejected'"}), 400

    conn = get_db_connection()
    if not conn:
        return jsonify({"message": "Database connection failed"}), 500
    
    cursor = conn.cursor(dictionary=True)

    try:
        # Get renewal details
        cursor.execute("""
            SELECT r.*, p.renewal_count
            FROM policy_renewals r
            JOIN policies p ON r.policy_id = p.policy_id
            WHERE r.renewal_id = %s
        """, (renewal_id,))
        
        renewal = cursor.fetchone()
        
        if not renewal:
            cursor.close()
            conn.close()
            return jsonify({"message": "Renewal not found"}), 404

        if renewal["status"] != "Pending":
            cursor.close()
            conn.close()
            return jsonify({"message": f"Renewal is already {renewal['status']}"}), 400

        # Update renewal status
        cursor.execute("""
            UPDATE policy_renewals 
            SET status = %s, 
                processed_by = %s, 
                processed_date = NOW()
            WHERE renewal_id = %s
        """, (new_status, user_id, renewal_id))

        # If approved, update the policy
        if new_status == "Approved":
            cursor.execute("""
                UPDATE policies 
                SET end_date = %s,
                    premium_amount = %s,
                    last_renewed_date = NOW(),
                    renewal_count = renewal_count + 1
                WHERE policy_id = %s
            """, (renewal["renewal_end_date"], renewal["renewal_amount"], renewal["policy_id"]))

        conn.commit()
        cursor.close()
        conn.close()

        return jsonify({
            "message": f"Renewal {new_status.lower()} successfully",
            "renewal_id": renewal_id,
            "status": new_status
        }), 200

    except Exception as e:
        conn.rollback()
        if cursor:
            cursor.close()
        if conn:
            conn.close()
        print(f"Update renewal status error: {str(e)}")
        traceback.print_exc()
        return jsonify({"message": f"Error updating renewal status: {str(e)}"}), 500

# ==============================
# GET RENEWAL DETAILS
# ==============================
@app.route("/get-renewal/<int:renewal_id>", methods=["GET"])
def get_renewal_details(renewal_id):
    try:
        verify_jwt_in_request()
        claims = get_jwt()
        user_role = claims.get("role")

        allowed_roles = ["PolicyProcessor", "Manager", "Customer"]
        if user_role not in allowed_roles:
            return jsonify({"message": "Access Denied"}), 403
    except:
        return jsonify({"message": "Invalid Token"}), 401

    conn = get_db_connection()
    if not conn:
        return jsonify({"message": "Database connection failed"}), 500
    
    cursor = conn.cursor(dictionary=True)

    try:
        cursor.execute("""
            SELECT 
                r.*,
                c.customer_name,
                c.contact_number,
                c.email,
                p.policy_group,
                p.property_value,
                p.assets_value,
                p.coverage_percentage,
                p.premium_amount as original_premium,
                u.username as processed_by_username
            FROM policy_renewals r
            JOIN customers c ON r.customer_id = c.customer_id
            JOIN policies p ON r.policy_id = p.policy_id
            LEFT JOIN users u ON r.processed_by = u.user_id
            WHERE r.renewal_id = %s
        """, (renewal_id,))
        
        renewal = cursor.fetchone()
        
        if not renewal:
            cursor.close()
            conn.close()
            return jsonify({"message": "Renewal not found"}), 404

        # Format dates
        for key in ['original_start_date', 'original_end_date', 'renewal_start_date', 
                   'renewal_end_date', 'renewal_date', 'processed_date', 'created_at']:
            if key in renewal and renewal[key]:
                if isinstance(renewal[key], datetime):
                    renewal[key] = renewal[key].strftime('%Y-%m-%d %H:%M:%S')
                elif hasattr(renewal[key], 'strftime'):
                    renewal[key] = renewal[key].strftime('%Y-%m-%d')
        
        cursor.close()
        conn.close()

        return jsonify(renewal), 200

    except Exception as e:
        if cursor:
            cursor.close()
        if conn:
            conn.close()
        print(f"Get renewal details error: {str(e)}")
        traceback.print_exc()
        return jsonify({"message": f"Error fetching renewal details: {str(e)}"}), 500

if __name__ == "__main__":
    print("=" * 50)
    print("🚀 PCI Backend Server Starting...")
    print("=" * 50)
    print("✅ All endpoints loaded successfully!")
    print("=" * 50)
    app.run(debug=True, host='0.0.0.0', port=5000)