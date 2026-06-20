from flask import Blueprint, request, jsonify
from services.gemini_service import analyze_dream
from database.mongodb import analyses_collection, symbols_collection

analysis_bp = Blueprint("analysis", __name__)

SYMBOL_MAP = {
    "water": {"category": "Nature", "meaning": "Emotions, the unconscious, transformation."},
    "snake": {"category": "Animal", "meaning": "Hidden fears, healing, rebirth."},
    "fire": {"category": "Element", "meaning": "Passion, destruction, purification."},
    "flying": {"category": "Action", "meaning": "Freedom, ambition, transcendence."},
    "forest": {"category": "Place", "meaning": "Unknown territory, the unconscious mind."},
    "stars": {"category": "Sky", "meaning": "Hope, destiny, guidance."},
    "ocean": {"category": "Nature", "meaning": "Depth of feeling, vastness, mystery."},
    "death": {"category": "Symbolic", "meaning": "Endings, transformation, new beginnings."},
    "school": {"category": "Place", "meaning": "Self-evaluation, social pressure."},
    "house": {"category": "Place", "meaning": "The self, identity, memory."},
    "sky": {"category": "Nature", "meaning": "Possibility, perspective, the divine."},
    "library": {"category": "Place", "meaning": "Knowledge, searching, the inner mind."}
}

@analysis_bp.route("/analyze-dream", methods=["POST"])
def analyze():
    data = request.json

    user_email = data.get("user_email")
    dream_id = data.get("dream_id")
    dream_text = data.get("dream_text")
    title = data.get("title")
    mood = data.get("mood")
    sleep_quality = data.get("sleep_quality")
    tags = data.get("tags")

    if not user_email or not dream_text:
        return jsonify({
            "success": False,
            "message": "User email and dream text are required"
        }), 400

    # Call AI service
    result = analyze_dream(
        dream_text=dream_text,
        title=title,
        mood=mood,
        sleep_quality=sleep_quality,
        tags=tags
    )

    # Store analysis linked to user and dream
    analyses_collection.update_one(
        {"dream_id": dream_id},
        {
            "$set": {
                "user_email": user_email,
                "dream_id": dream_id,
                "dream_text": dream_text,
                "analysis": result
            }
        },
        upsert=True
    )

    # Process and store detected symbols
    for s in result.get("symbols", []):
        s_lower = s.lower()
        mapping = SYMBOL_MAP.get(
            s_lower,
            {
                "category": "Personal",
                "meaning": f"A symbol of '{s}' representing personal associations in your dream '{title or 'Untitled'}'."
            }
        )

        symbols_collection.update_one(
            {"user_email": user_email, "name": s},
            {
                "$set": {
                    "category": mapping["category"],
                    "meaning": mapping["meaning"]
                },
                "$inc": {"frequency": 1}
            },
            upsert=True
        )

    return jsonify(result)