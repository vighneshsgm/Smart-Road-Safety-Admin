
from flask import Flask, jsonify, request
from flask_cors import CORS
from database import get_db_connection
from decimal import Decimal
from datetime import date, datetime

app = Flask(__name__)
CORS(app)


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


@app.route("/", methods=["GET"])
def home():
    return jsonify({"message": "Smart Road Safety System API is running"})


@app.route("/api/health", methods=["GET"])
def health():
    return jsonify({"status": "healthy"})


@app.route("/api/dashboard/stats", methods=["GET"])
def dashboard_stats():
    connection = None
    cursor = None

    try:
        connection = get_db_connection()
        cursor = connection.cursor(dictionary=True)

        cursor.execute("SELECT COUNT(*) AS total_cameras FROM cameras")
        cameras = cursor.fetchone()

        cursor.execute("""
            SELECT COUNT(*) AS active_obstructions
            FROM road_obstructions
            WHERE status = 'active'
        """)
        obstructions = cursor.fetchone()

        cursor.execute("SELECT COUNT(*) AS total_detections FROM detection_logs")
        detections = cursor.fetchone()

        cursor.execute("""
            SELECT COUNT(*) AS unread_alerts
            FROM alerts
            WHERE status = 'unread'
        """)
        alerts = cursor.fetchone()

        return jsonify({
            "total_cameras": cameras["total_cameras"],
            "active_obstructions": obstructions["active_obstructions"],
            "total_detections": detections["total_detections"],
            "unread_alerts": alerts["unread_alerts"]
        })

    except Exception as error:
        return jsonify({"error": str(error)}), 500

    finally:
        close_db(connection, cursor)


@app.route("/api/cameras", methods=["GET"])
def get_cameras():
    connection = None
    cursor = None

    try:
        connection = get_db_connection()
        cursor = connection.cursor(dictionary=True)

        cursor.execute("SELECT * FROM cameras ORDER BY id DESC")
        cameras = cursor.fetchall()

        return jsonify(convert_values(cameras))

    except Exception as error:
        return jsonify({"error": str(error)}), 500

    finally:
        close_db(connection, cursor)


@app.route("/api/cameras", methods=["POST"])
def add_camera():
    connection = None
    cursor = None

    try:
        data = request.get_json() or {}

        camera_name = data.get("camera_name")
        location = data.get("location")

        if not camera_name or not location:
            return jsonify({"error": "Camera name and location are required"}), 400

        connection = get_db_connection()
        cursor = connection.cursor()

        cursor.execute("""
            INSERT INTO cameras
            (camera_name, location, latitude, longitude, camera_type, status)
            VALUES (%s, %s, %s, %s, %s, %s)
        """, (
            camera_name,
            location,
            data.get("latitude"),
            data.get("longitude"),
            data.get("camera_type", "CCTV"),
            data.get("status", "offline")
        ))

        connection.commit()

        return jsonify({
            "message": "Camera added successfully",
            "id": cursor.lastrowid
        }), 201

    except Exception as error:
        if connection:
            connection.rollback()

        return jsonify({"error": str(error)}), 400

    finally:
        close_db(connection, cursor)


@app.route("/api/cameras/<int:camera_id>", methods=["PUT"])
def update_camera(camera_id):
    connection = None
    cursor = None

    try:
        data = request.get_json() or {}

        connection = get_db_connection()
        cursor = connection.cursor()

        cursor.execute("""
            UPDATE cameras
            SET camera_name = %s,
                location = %s,
                latitude = %s,
                longitude = %s,
                camera_type = %s,
                status = %s
            WHERE id = %s
        """, (
            data.get("camera_name"),
            data.get("location"),
            data.get("latitude"),
            data.get("longitude"),
            data.get("camera_type", "CCTV"),
            data.get("status", "offline"),
            camera_id
        ))

        if cursor.rowcount == 0:
            cursor.execute("SELECT id FROM cameras WHERE id = %s", (camera_id,))
            if not cursor.fetchone():
                return jsonify({"error": "Camera not found"}), 404

        connection.commit()

        return jsonify({"message": "Camera updated successfully"})

    except Exception as error:
        if connection:
            connection.rollback()

        return jsonify({"error": str(error)}), 400

    finally:
        close_db(connection, cursor)


@app.route("/api/cameras/<int:camera_id>", methods=["DELETE"])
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
            return jsonify({"error": "Camera not found"}), 404

        connection.commit()

        return jsonify({"message": "Camera deleted successfully"})

    except Exception as error:
        if connection:
            connection.rollback()

        return jsonify({"error": str(error)}), 400

    finally:
        close_db(connection, cursor)


@app.route("/api/obstructions", methods=["GET"])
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

    except Exception as error:
        return jsonify({"error": str(error)}), 500

    finally:
        close_db(connection, cursor)


@app.route("/api/obstructions", methods=["POST"])
def add_obstruction():
    connection = None
    cursor = None

    try:
        data = request.get_json() or {}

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

    except Exception as error:
        if connection:
            connection.rollback()

        return jsonify({"error": str(error)}), 400

    finally:
        close_db(connection, cursor)


@app.route("/api/obstructions/<int:obstruction_id>", methods=["PUT"])
def update_obstruction(obstruction_id):
    connection = None
    cursor = None

    try:
        data = request.get_json() or {}

        obstruction_type = data.get("obstruction_type")
        location = data.get("location")
        severity = data.get("severity")
        status = data.get("status")

        if not all([obstruction_type, location, severity, status]):
            return jsonify({
                "error": "Obstruction type, location, severity and status are required"
            }), 400

        if status not in ["active", "resolved"]:
            return jsonify({"error": "Invalid obstruction status"}), 400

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
                return jsonify({"error": "Obstruction not found"}), 404

        connection.commit()

        return jsonify({"message": "Obstruction updated successfully"})

    except Exception as error:
        if connection:
            connection.rollback()

        return jsonify({"error": str(error)}), 400

    finally:
        close_db(connection, cursor)


@app.route("/api/obstructions/<int:obstruction_id>", methods=["DELETE"])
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
            return jsonify({"error": "Obstruction not found"}), 404

        connection.commit()

        return jsonify({"message": "Obstruction deleted successfully"})

    except Exception as error:
        if connection:
            connection.rollback()

        return jsonify({"error": str(error)}), 400

    finally:
        close_db(connection, cursor)


if __name__ == "__main__":
    app.run(host="127.0.0.1", port=5000, debug=True)
