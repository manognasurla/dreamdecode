from flask import Blueprint, request, jsonify
from database.mongodb import dreams_collection, analyses_collection, symbols_collection
from bson import ObjectId
from datetime import datetime

dreams_bp = Blueprint("dreams", __name__)

@dreams_bp.route("/symbols/<email>", methods=["GET"])
def get_symbols(email):
    symbols = list(symbols_collection.find({"user_email": email}, {"_id": 0}))
    return jsonify(symbols)

@dreams_bp.route("/dream", methods=["POST"])
def save_dream():
    data = request.json

    user_email = data.get("user_email")
    title = data.get("title")
    dream_text = data.get("dream_text")
    mood = data.get("mood")
    sleep_quality = data.get("sleep_quality")
    tags = data.get("tags")

    if not user_email or not dream_text:
        return jsonify({
            "success": False,
            "message": "User email and dream text are required"
        }), 400

    dream = {
        "user_email": user_email,
        "title": title or "Untitled Dream",
        "dream_text": dream_text,
        "mood": mood or "Reflective",
        "sleep_quality": sleep_quality if sleep_quality is not None else 7,
        "tags": tags if isinstance(tags, list) else [],
        "created_at": datetime.utcnow().isoformat() + "Z"
    }

    result = dreams_collection.insert_one(dream)
    dream_id = str(result.inserted_id)

    return jsonify({
        "success": True,
        "message": "Dream saved successfully",
        "dream_id": dream_id
    })

@dreams_bp.route("/dreams/<email>", methods=["GET"])
def get_dreams(email):
    # Retrieve all dreams for this user, sorted by creation time descending
    dreams_cursor = dreams_collection.find({"user_email": email}).sort("created_at", -1)
    dreams = []
    for d in dreams_cursor:
        d["id"] = str(d["_id"])
        del d["_id"]
        # Fetch dominant emotion and symbols from analysis if they exist
        analysis = analyses_collection.find_one({"dream_id": d["id"]})
        if analysis and "analysis" in analysis:
            d["emotion"] = analysis["analysis"].get("dominantEmotion", d.get("mood", "Reflective"))
            d["symbols"] = analysis["analysis"].get("symbols", [])
            d["status"] = "analyzed"
            d["analysis"] = analysis["analysis"]
        else:
            d["emotion"] = d.get("mood", "Reflective")
            d["symbols"] = d.get("tags", [])
            d["status"] = "pending"
            d["analysis"] = None
        dreams.append(d)

    return jsonify(dreams)

@dreams_bp.route("/dream/<dream_id>", methods=["PUT"])
def edit_dream(dream_id):
    data = request.json
    user_email = data.get("user_email")

    if not user_email:
        return jsonify({
            "success": False,
            "message": "User email is required"
        }), 400

    # Ensure the dream belongs to this user before updating
    existing = dreams_collection.find_one({"_id": ObjectId(dream_id), "user_email": user_email})
    if not existing:
        return jsonify({
            "success": False,
            "message": "Dream not found or access denied"
        }), 404

    update_fields = {}
    if "title" in data:
        update_fields["title"] = data["title"]
    if "dream_text" in data:
        update_fields["dream_text"] = data["dream_text"]
    if "mood" in data:
        update_fields["mood"] = data["mood"]
    if "sleep_quality" in data:
        update_fields["sleep_quality"] = data["sleep_quality"]
    if "tags" in data:
        update_fields["tags"] = data["tags"]

    if update_fields:
        dreams_collection.update_one(
            {"_id": ObjectId(dream_id)},
            {"$set": update_fields}
        )

    return jsonify({
        "success": True,
        "message": "Dream updated successfully"
    })

@dreams_bp.route("/dream/<dream_id>", methods=["DELETE"])
def delete_dream(dream_id):
    user_email = request.args.get("user_email")

    if not user_email:
        return jsonify({
            "success": False,
            "message": "User email is required"
        }), 400

    # Ensure ownership
    existing = dreams_collection.find_one({"_id": ObjectId(dream_id), "user_email": user_email})
    if not existing:
        return jsonify({
            "success": False,
            "message": "Dream not found or access denied"
        }), 404

    # Delete the dream
    dreams_collection.delete_one({"_id": ObjectId(dream_id)})
    # Delete associated analysis if any
    analyses_collection.delete_many({"dream_id": dream_id})

    return jsonify({
        "success": True,
        "message": "Dream and associated analysis deleted successfully"
    })