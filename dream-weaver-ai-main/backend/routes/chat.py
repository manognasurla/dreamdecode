from flask import Blueprint, request, jsonify
from database.mongodb import chat_collection, dreams_collection, analyses_collection, symbols_collection, users_collection
from datetime import datetime
import uuid

chat_bp = Blueprint("chat", __name__)

@chat_bp.route("/chat-context/<email>", methods=["GET"])
def get_chat_context(email):
    # Find user name
    user = users_collection.find_one({"email": email})
    name = user.get("name", "Dream Explorer") if user else "Dream Explorer"

    # Query user's dreams
    dreams = list(dreams_collection.find({"user_email": email}).sort("created_at", -1))
    analyses = list(analyses_collection.find({"user_email": email}))
    symbols = list(symbols_collection.find({"user_email": email}).sort("frequency", -1))

    total_dreams = len(dreams)

    # Top symbols
    top_symbols = [s["name"] for s in symbols[:5]]

    # Dominant emotions
    emotion_counts = {}
    for a in analyses:
        analysis_data = a.get("analysis", {})
        dom_em = analysis_data.get("dominantEmotion")
        if dom_em:
            emotion_counts[dom_em] = emotion_counts.get(dom_em, 0) + 1
    dominant_emotions = sorted(emotion_counts.keys(), key=lambda x: emotion_counts[x], reverse=True)[:3]

    # Recent dreams details (up to 5)
    recent_dreams = []
    for d in dreams[:5]:
        d_id = str(d["_id"])
        analysis_doc = next((a for a in analyses if a.get("dream_id") == d_id), None)
        emotion = d.get("mood", "Reflective")
        tags = d.get("tags", [])
        if analysis_doc:
            emotion = analysis_doc.get("analysis", {}).get("dominantEmotion", emotion)
            tags = analysis_doc.get("analysis", {}).get("symbols", tags)

        recent_dreams.append({
            "title": d.get("title", "Untitled Dream"),
            "description": d.get("dream_text", ""),
            "emotion": emotion,
            "symbols": tags
        })

    return jsonify({
        "name": name,
        "total_dreams": total_dreams,
        "top_symbols": top_symbols,
        "dominant_emotions": dominant_emotions,
        "recent_dreams": recent_dreams
    })

@chat_bp.route("/chat/history/<email>", methods=["GET"])
def get_chat_history(email):
    # Retrieve messages sorted by timestamp
    messages_cursor = chat_collection.find({"user_email": email}).sort("timestamp", 1)
    history = []
    for msg in messages_cursor:
        # Check both old (createdAt/content) and new (timestamp/message) fields for backward compatibility
        history.append({
            "id": msg.get("msg_id", str(msg["_id"])),
            "role": msg.get("role"),
            "content": msg.get("message") or msg.get("content", ""),
            "createdAt": msg.get("timestamp") or msg.get("createdAt", datetime.utcnow().isoformat() + "Z")
        })
    return jsonify(history)

@chat_bp.route("/chat/message", methods=["POST"])
def save_chat_message():
    data = request.json

    user_email = data.get("user_email")
    role = data.get("role") # 'user' or 'assistant'
    content = data.get("content")
    msg_id = data.get("id") or str(uuid.uuid4())

    if not user_email or not role or not content:
        return jsonify({
            "success": False,
            "message": "user_email, role, and content are required"
        }), 400

    message_doc = {
        "user_email": user_email,
        "msg_id": msg_id,
        "role": role,
        "message": content,
        "timestamp": datetime.utcnow().isoformat() + "Z"
    }

    chat_collection.insert_one(message_doc)

    return jsonify({
        "success": True,
        "message": "Chat message saved successfully",
        "msg_id": msg_id
    })
