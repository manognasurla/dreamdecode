from flask import Blueprint, request, jsonify
from datetime import datetime
from database.mongodb import users_collection

auth_bp = Blueprint("auth", __name__)

@auth_bp.route("/register", methods=["POST"])
def register():

    data = request.json

    name = data.get("name")
    email = data.get("email")
    password = data.get("password")

    existing_user = users_collection.find_one({"email": email})

    if existing_user:
        return jsonify({
            "success": False,
            "message": "User already exists"
        })

    users_collection.insert_one({
        "name": name,
        "email": email,
        "password": password,
        "created_at": datetime.utcnow().isoformat() + "Z"
    })

    return jsonify({
        "success": True,
        "message": "Registration successful"
    })


@auth_bp.route("/login", methods=["POST"])
def login():

    data = request.json

    email = data.get("email")
    password = data.get("password")

    user = users_collection.find_one({
        "email": email
    })

    if not user:
        return jsonify({
            "success": False,
            "message": "User not found"
        })

    if user["password"] != password:
        return jsonify({
            "success": False,
            "message": "Incorrect password"
        })

    return jsonify({
        "success": True,
        "message": "Login successful",
        "user": {
            "name": user["name"],
            "email": user["email"]
        }
    })