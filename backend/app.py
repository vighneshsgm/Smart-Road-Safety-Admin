
import os
from functools import wraps
from flask import Flask, jsonify, request
from flask_cors import CORS
from database import get_db_connection
from decimal import Decimal
from datetime import date, datetime
from dotenv import load_dotenv
from itsdangerous import URLSafeTimedSerializer, BadSignature, SignatureExpired
from werkzeug.security import check_password_hash, generate_password_hash

load_dotenv()

app = Flask(__name__)
CORS(app)

app.config["SECRET_KEY"] = os.getenv("AUTH_SECRET_KEY")

if not app.config["SECRET_KEY"]:
    raise RuntimeError("AUTH_SECRET_KEY is missing from environment")

token_serializer = URLSafeTimedSerializer(
    app.config["SECRET_KEY"],
    salt="admin-auth"
)

TOKEN_EXPIRY = 8 * 60 * 60


def close_db(connection, cursor):
    if cursor:
        cursor.close()
    if connection:
        connection.close()


def convert_values(data):
    if isinstance(data, list):
        return [convert_values(item) for item in data]

    if isinstance(data, dict):
        return {key: convert_values(value) for key, value in data.items()}

    if isinstance(data, (datetime, date)):
        return data.isoformat()

    if isinstance(data, Decimal):
        return float(data)

    return data


def get_authenticated_admin():
    auth_header = request.headers.get("Authorization", "")

    if not auth_header.startswith("Bearer "):
        return None

    token = auth_header.split(" ", 1)[1].strip()

    if not token:
        return None

    try:
        payload = token_serializer.loads(
            token,
            max_age=TOKEN_EXPIRY
        )

        if payload.get("role") != "admin":
            return None

        return payload

    except (BadSignature, SignatureExpired):
        return None


def require_admin(function):
    @wraps(function)
    def wrapper(*args, **kwargs):
        admin = get_authenticated_admin()

        if not admin:
            return jsonify({
                "error": "Authentication required or token expired"
            }), 401

        request.admin = admin
        return function(*args, **kwargs)

    return wrapper


@app.route("/", methods=["GET"])
def home():
    return jsonify({
        "message": "Smart Road Safety System API is running"
    })


@app.route("/api/health", methods=["GET"])
def health():
    return jsonify({"status": "healthy"})


@app.route("/api/auth/login", methods=["POST"])
def admin_login():
    connection = None
    cursor = None

    try:
        data = request.get_json(silent=True) or {}

        email = data.get("email", "").strip().lower()
        password = data.get("password", "")

        if not email or not password:
            return jsonify({
                "error": "Email and password are required"
            }), 400

        connection = get_db_connection()
        cursor = connection.cursor(dictionary=True)

        cursor.execute("""
            SELECT id, name, email, password_hash, role
            FROM admin_users
            WHERE email = %s
            LIMIT 1
        """, (email,))

        admin = cursor.fetchone()

        if not admin or not check_password_hash(
            admin["password_hash"],
            password
        ):
            return jsonify({
                "error": "Invalid email or password"
            }), 401

        if admin["role"] != "admin":
            return jsonify({
                "error": "Administrator access required"
            }), 403

        token = token_serializer.dumps({
            "admin_id": admin["id"],
            "email": admin["email"],
            "role": admin["role"]
        })

        return jsonify({
            "message": "Login successful",
            "token": token,
            "admin": {
                "id": admin["id"],
                "name": admin["name"],
                "email": admin["email"],
                "role": admin["role"]
            },
            "expires_in": TOKEN_EXPIRY
        }), 200

    except Exception:
        app.logger.exception("Admin login failed")
        return jsonify({
            "error": "Unable to process login request"
        }), 500

    finally:
        close_db(connection, cursor)


@app.route("/api/auth/verify", methods=["GET"])
@require_admin
def verify_admin():
    return jsonify({
        "authenticated": True,
        "admin": request.admin
    }), 200


@app.route("/api/auth/profile", methods=["GET"])
@require_admin
def get_admin_profile():
    connection = None
    cursor = None

    try:
        connection = get_db_connection()
        cursor = connection.cursor(dictionary=True)

        cursor.execute("""
            SELECT id, name, email, role
            FROM admin_users
            WHERE id = %s
            LIMIT 1
        """, (request.admin["admin_id"],))

        admin = cursor.fetchone()

        if not admin:
            return jsonify({
                "error": "Admin not found"
            }), 404

        return jsonify({
            "admin": admin
        }), 200

    except Exception:
        app.logger.exception("Get admin profile failed")
        return jsonify({
            "error": "Unable to retrieve admin profile"
        }), 500

    finally:
        close_db(connection, cursor)


@app.route("/api/auth/profile", methods=["PUT"])
@require_admin
def update_admin_profile():
    connection = None
    cursor = None

    try:
        data = request.get_json(silent=True) or {}

        name = data.get("name", "").strip()
        email = data.get("email", "").strip().lower()

        if not name or not email:
            return jsonify({
                "error": "Name and email are required"
            }), 400

        if "@" not in email or "." not in email.split("@")[-1]:
            return jsonify({
                "error": "Enter a valid email address"
            }), 400

        connection = get_db_connection()
        cursor = connection.cursor(dictionary=True)

        cursor.execute("""
            SELECT id
            FROM admin_users
            WHERE email = %s AND id != %s
            LIMIT 1
        """, (email, request.admin["admin_id"]))

        existing_admin = cursor.fetchone()

        if existing_admin:
            return jsonify({
                "error": "This email is already registered"
            }), 409

        cursor.execute("""
            UPDATE admin_users
            SET name = %s,
                email = %s
            WHERE id = %s
        """, (
            name,
            email,
            request.admin["admin_id"]
        ))

        connection.commit()

        return jsonify({
            "message": "Profile updated successfully",
            "admin": {
                "id": request.admin["admin_id"],
                "name": name,
                "email": email,
                "role": request.admin["role"]
            }
        }), 200

    except Exception:
        if connection:
            connection.rollback()

        app.logger.exception("Update admin profile failed")
        return jsonify({
            "error": "Unable to update admin profile"
        }), 500

    finally:
        close_db(connection, cursor)


@app.route("/api/auth/change-password", methods=["POST"])
@require_admin
def change_admin_password():
    connection = None
    cursor = None

    try:
        data = request.get_json(silent=True) or {}

        current_password = data.get("current_password", "")
        new_password = data.get("new_password", "")

        if not current_password or not new_password:
            return jsonify({
                "error": "Both passwords are required"
            }), 400

        if len(new_password) < 8:
            return jsonify({
                "error": "New password must contain at least 8 characters"
            }), 400

        if current_password == new_password:
            return jsonify({
                "error": "New password must be different from current password"
            }), 400

        connection = get_db_connection()
        cursor = connection.cursor(dictionary=True)

        cursor.execute("""
            SELECT password_hash
            FROM admin_users
            WHERE id = %s
            LIMIT 1
        """, (request.admin["admin_id"],))

        admin = cursor.fetchone()

        if not admin or not check_password_hash(
            admin["password_hash"],
            current_password
        ):
            return jsonify({
                "error": "Current password is incorrect"
            }), 401

        new_hash = generate_password_hash(new_password)

        cursor.execute("""
            UPDATE admin_users
            SET password_hash = %s
            WHERE id = %s
        """, (
            new_hash,
            request.admin["admin_id"]
        ))

        connection.commit()

        return jsonify({
            "message": "Password updated successfully"
        }), 200

    except Exception:
        if connection:
            connection.rollback()

        app.logger.exception("Change admin password failed")
        return jsonify({
            "error": "Unable to update password"
        }), 500

    finally:
        close_db(connection, cursor)


@app.route("/api/auth/logout", methods=["POST"])
@require_admin
def admin_logout():
    return jsonify({
        "message": "Logout successful. Clear the token on the client."
    }), 200


@app.route("/api/dashboard/stats", methods=["GET"])
@require_admin
def dashboard_stats():
    connection = None
    cursor = None

    try:
        connection = get_db_connection()
        cursor = connection.cursor(dictionary=True)

        cursor.execute("""
            SELECT COUNT(*) AS total_cameras
            FROM cameras
        """)
        cameras = cursor.fetchone()

        cursor.execute("""
            SELECT
                COUNT(*) AS total_obstructions,
                COALESCE(SUM(
                    CASE WHEN status = 'active' THEN 1 ELSE 0 END
                ), 0) AS active_obstructions,
                COALESCE(SUM(
                    CASE WHEN severity = 'Critical' THEN 1 ELSE 0 END
                ), 0) AS critical_obstructions
            FROM road_obstructions
        """)
        obstructions = cursor.fetchone()

        cursor.execute("""
            SELECT COUNT(*) AS total_detections
            FROM detection_logs
        """)
        detections = cursor.fetchone()

        cursor.execute("""
            SELECT COUNT(*) AS unread_alerts
            FROM alerts
            WHERE status = 'unread'
        """)
        alerts = cursor.fetchone()

        return jsonify({
            "total_cameras": cameras["total_cameras"],
            "total_obstructions": obstructions["total_obstructions"],
            "active_obstructions": obstructions["active_obstructions"],
            "critical_obstructions": obstructions["critical_obstructions"],
            "total_detections": detections["total_detections"],
            "unread_alerts": alerts["unread_alerts"]
        })

    except Exception:
        app.logger.exception("Dashboard stats failed")
        return jsonify({
            "error": "Unable to retrieve dashboard statistics"
        }), 500

    finally:
        close_db(connection, cursor)


@app.route("/api/cameras", methods=["GET"])
@require_admin
def get_cameras():
    connection = None
    cursor = None

    try:
        connection = get_db_connection()
        cursor = connection.cursor(dictionary=True)

        cursor.execute("SELECT * FROM cameras ORDER BY id DESC")
        cameras = cursor.fetchall()

        return jsonify(convert_values(cameras))

    except Exception:
        app.logger.exception("Get cameras failed")
        return jsonify({
            "error": "Unable to retrieve cameras"
        }), 500

    finally:
        close_db(connection, cursor)


@app.route("/api/cameras", methods=["POST"])
@require_admin
def add_camera():
    connection = None
    cursor = None

    try:
        data = request.get_json(silent=True) or {}

        camera_name = data.get("camera_name")
        camera_code = data.get("camera_code")
        location = data.get("location")

        if not camera_name or not camera_code or not location:
            return jsonify({
                "error": "Camera name, camera code and location are required"
            }), 400

        connection = get_db_connection()
        cursor = connection.cursor()

        cursor.execute("""
            INSERT INTO cameras
            (camera_name, camera_code, location, latitude, longitude, status)
            VALUES (%s, %s, %s, %s, %s, %s)
        """, (
            camera_name,
            camera_code,
            location,
            data.get("latitude"),
            data.get("longitude"),
            data.get("status", "offline")
        ))

        connection.commit()

        return jsonify({
            "message": "Camera added successfully",
            "id": cursor.lastrowid
        }), 201

    except Exception:
        if connection:
            connection.rollback()

        app.logger.exception("Add camera failed")
        return jsonify({
            "error": "Unable to add camera"
        }), 400

    finally:
        close_db(connection, cursor)


@app.route("/api/cameras/<int:camera_id>", methods=["PUT"])
@require_admin
def update_camera(camera_id):
    connection = None
    cursor = None

    try:
        data = request.get_json(silent=True) or {}

        camera_name = data.get("camera_name")
        camera_code = data.get("camera_code")
        location = data.get("location")

        if not camera_name or not camera_code or not location:
            return jsonify({
                "error": "Camera name, camera code and location are required"
            }), 400

        connection = get_db_connection()
        cursor = connection.cursor()

        cursor.execute("""
            UPDATE cameras
            SET camera_name = %s,
                camera_code = %s,
                location = %s,
                latitude = %s,
                longitude = %s,
                status = %s
            WHERE id = %s
        """, (
            camera_name,
            camera_code,
            location,
            data.get("latitude"),
            data.get("longitude"),
            data.get("status", "offline"),
            camera_id
        ))

        if cursor.rowcount == 0:
            cursor.execute(
                "SELECT id FROM cameras WHERE id = %s",
                (camera_id,)
            )

            if not cursor.fetchone():
                return jsonify({
                    "error": "Camera not found"
                }), 404

        connection.commit()

        return jsonify({
            "message": "Camera updated successfully"
        })

    except Exception:
        if connection:
            connection.rollback()

        app.logger.exception("Update camera failed")
        return jsonify({
            "error": "Unable to update camera"
        }), 400

    finally:
        close_db(connection, cursor)


@app.route("/api/cameras/<int:camera_id>", methods=["DELETE"])
@require_admin
def delete_camera(camera_id):
    connection = None
    cursor = None

    try:
        connection = get_db_connection()
        cursor = connection.cursor()

        cursor.execute(
            "DELETE FROM cameras WHERE id = %s",
            (camera_id,)
        )

        if cursor.rowcount == 0:
            return jsonify({
                "error": "Camera not found"
            }), 404

        connection.commit()

        return jsonify({
            "message": "Camera deleted successfully"
        })

    except Exception:
        if connection:
            connection.rollback()

        app.logger.exception("Delete camera failed")
        return jsonify({
            "error": "Unable to delete camera"
        }), 400

    finally:
        close_db(connection, cursor)


@app.route("/api/obstructions", methods=["GET"])
@require_admin
def get_obstructions():
    connection = None
    cursor = None

    try:
        connection = get_db_connection()
        cursor = connection.cursor(dictionary=True)

        cursor.execute("""
            SELECT id, obstruction_type, description, location,
                   latitude, longitude, severity, status,
                   detected_at, resolved_at
            FROM road_obstructions
            ORDER BY id DESC
        """)

        records = cursor.fetchall()

        return jsonify(convert_values(records))

    except Exception:
        app.logger.exception("Get obstructions failed")
        return jsonify({
            "error": "Unable to retrieve obstructions"
        }), 500

    finally:
        close_db(connection, cursor)


@app.route("/api/obstructions", methods=["POST"])
@require_admin
def add_obstruction():
    connection = None
    cursor = None

    try:
        data = request.get_json(silent=True) or {}

        obstruction_type = data.get("obstruction_type")
        location = data.get("location")

        if not obstruction_type or not location:
            return jsonify({
                "error": "Obstruction type and location are required"
            }), 400

        connection = get_db_connection()
        cursor = connection.cursor()

        cursor.execute("""
            INSERT INTO road_obstructions
            (obstruction_type, description, location, latitude,
             longitude, severity, status)
            VALUES (%s, %s, %s, %s, %s, %s, %s)
        """, (
            obstruction_type,
            data.get("description"),
            location,
            data.get("latitude"),
            data.get("longitude"),
            data.get("severity", "medium"),
            data.get("status", "active")
        ))

        connection.commit()

        return jsonify({
            "message": "Obstruction added successfully",
            "id": cursor.lastrowid
        }), 201

    except Exception:
        if connection:
            connection.rollback()

        app.logger.exception("Add obstruction failed")
        return jsonify({
            "error": "Unable to add obstruction"
        }), 400

    finally:
        close_db(connection, cursor)


@app.route("/api/obstructions/<int:obstruction_id>", methods=["PUT"])
@require_admin
def update_obstruction(obstruction_id):
    connection = None
    cursor = None

    try:
        data = request.get_json(silent=True) or {}

        obstruction_type = data.get("obstruction_type")
        location = data.get("location")
        severity = data.get("severity")
        status = data.get("status")

        if not all([obstruction_type, location, severity, status]):
            return jsonify({
                "error": "Obstruction type, location, severity and status are required"
            }), 400

        if status not in ["active", "resolved"]:
            return jsonify({
                "error": "Invalid obstruction status"
            }), 400

        connection = get_db_connection()
        cursor = connection.cursor()

        cursor.execute("""
            UPDATE road_obstructions
            SET obstruction_type = %s,
                description = %s,
                location = %s,
                latitude = %s,
                longitude = %s,
                severity = %s,
                status = %s,
                resolved_at = %s
            WHERE id = %s
        """, (
            obstruction_type,
            data.get("description"),
            location,
            data.get("latitude"),
            data.get("longitude"),
            severity,
            status,
            datetime.now() if status == "resolved" else None,
            obstruction_id
        ))

        if cursor.rowcount == 0:
            cursor.execute(
                "SELECT id FROM road_obstructions WHERE id = %s",
                (obstruction_id,)
            )

            if not cursor.fetchone():
                return jsonify({
                    "error": "Obstruction not found"
                }), 404

        connection.commit()

        return jsonify({
            "message": "Obstruction updated successfully"
        })

    except Exception:
        if connection:
            connection.rollback()

        app.logger.exception("Update obstruction failed")
        return jsonify({
            "error": "Unable to update obstruction"
        }), 400

    finally:
        close_db(connection, cursor)


@app.route("/api/obstructions/<int:obstruction_id>", methods=["DELETE"])
@require_admin
def delete_obstruction(obstruction_id):
    connection = None
    cursor = None

    try:
        connection = get_db_connection()
        cursor = connection.cursor()

        cursor.execute(
            "DELETE FROM road_obstructions WHERE id = %s",
            (obstruction_id,)
        )

        if cursor.rowcount == 0:
            return jsonify({
                "error": "Obstruction not found"
            }), 404

        connection.commit()

        return jsonify({
            "message": "Obstruction deleted successfully"
        })

    except Exception:
        if connection:
            connection.rollback()

        app.logger.exception("Delete obstruction failed")
        return jsonify({
            "error": "Unable to delete obstruction"
        }), 400

    finally:
        close_db(connection, cursor)


if __name__ == "__main__":
    app.run(host="127.0.0.1", port=5000, debug=True)
