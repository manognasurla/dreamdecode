from flask import Blueprint, jsonify
from database.mongodb import users_collection, dreams_collection, analyses_collection, symbols_collection

profile_bp = Blueprint("profile", __name__)

@profile_bp.route("/profile/<email>", methods=["GET"])
def get_profile(email):
    user = users_collection.find_one({"email": email})
    if not user:
        return jsonify({
            "success": False,
            "message": "User not found"
        }), 404

    name = user.get("name", "Dream Explorer")
    created_at = user.get("created_at", "2026-06-20T00:00:00Z")

    total_dreams_analyzed = analyses_collection.count_documents({"user_email": email})
    total_journal_entries = dreams_collection.count_documents({"user_email": email})

    # Most common symbol
    common_symbol_doc = list(symbols_collection.find({"user_email": email}).sort("frequency", -1).limit(1))
    most_common_symbol = common_symbol_doc[0]["name"] if common_symbol_doc else "None"

    # Most common emotion
    analyses = list(analyses_collection.find({"user_email": email}))
    emotions_count = {}
    for a in analyses:
        analysis_data = a.get("analysis", {})
        dom_em = analysis_data.get("dominantEmotion")
        if dom_em:
            emotions_count[dom_em] = emotions_count.get(dom_em, 0) + 1

    most_common_emotion = max(emotions_count, key=emotions_count.get) if emotions_count else "None"

    return jsonify({
        "name": name,
        "email": email,
        "created_at": created_at,
        "total_dreams_analyzed": total_dreams_analyzed,
        "total_journal_entries": total_journal_entries,
        "most_common_symbol": most_common_symbol,
        "most_common_emotion": most_common_emotion
    })
