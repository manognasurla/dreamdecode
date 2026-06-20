from flask import Blueprint, jsonify
from database.mongodb import dreams_collection, analyses_collection, symbols_collection
from datetime import datetime

insights_bp = Blueprint("insights", __name__)

@insights_bp.route("/insights/<email>", methods=["GET"])
def get_insights(email):
    dreams = list(dreams_collection.find({"user_email": email}))
    analyses = list(analyses_collection.find({"user_email": email}))
    symbols = list(symbols_collection.find({"user_email": email}))

    total_dreams = len(dreams)
    total_analyses = len(analyses)

    insights_list = []

    # If no dreams/analyses yet, return introductory insights
    if total_dreams == 0:
        return jsonify([
            {
                "title": "Welcome to DreamDecode AI!",
                "body": "Analyze your first dream to start unlocking personalized subconscious patterns.",
                "tone": "primary"
            },
            {
                "title": "Unconscious Reflection",
                "body": "Recording your dreams daily helps improve recall and self-awareness.",
                "tone": "accent"
            },
            {
                "title": "Sleep and Stress Correlation",
                "body": "Over time, we will correlate your sleep quality scores with dream emotions.",
                "tone": "muted"
            }
        ])

    # Insight 1: Symbol frequency (Top Symbol percentage)
    sorted_symbols = sorted(symbols, key=lambda x: x.get("frequency", 0), reverse=True)
    if sorted_symbols and total_dreams > 0:
        top_sym = sorted_symbols[0]
        pct = int((top_sym["frequency"] / total_dreams) * 100)
        insights_list.append({
            "title": f"'{top_sym['name']}' appears in {pct}% of your dreams",
            "body": f"This is your most recurring dream symbol. {top_sym['meaning']}",
            "tone": "primary"
        })
    else:
        insights_list.append({
            "title": "Searching for Dream Symbols",
            "body": "As you analyze more dreams, recurring symbols will appear here with dynamic meanings.",
            "tone": "primary"
        })

    # Insight 2: Dominant Emotion percentage
    emotion_counts = {}
    for a in analyses:
        analysis_data = a.get("analysis", {})
        dom_em = analysis_data.get("dominantEmotion")
        if dom_em:
            emotion_counts[dom_em] = emotion_counts.get(dom_em, 0) + 1

    if emotion_counts and total_analyses > 0:
        dominant_em = max(emotion_counts, key=emotion_counts.get)
        pct = int((emotion_counts[dominant_em] / total_analyses) * 100)
        
        tone = "accent"
        body = f"'{dominant_em}' is your dominant dream emotion. It reflects positive emotional processing in your sleep."
        if dominant_em in ["Fear", "Anxiety", "Sadness"]:
            tone = "destructive"
            body = f"'{dominant_em}' is dominant in {pct}% of your analyzed dreams. This indicates residual stress or unresolved anxiety in waking life."
        
        insights_list.append({
            "title": f"{dominant_em} appears in {pct}% of dreams",
            "body": body,
            "tone": tone
        })
    else:
        insights_list.append({
            "title": "Tracking Your Emotional Landscape",
            "body": "Each dream's emotional distribution is analyzed. We will display the dominant emotions here.",
            "tone": "accent"
        })

    # Insight 3: Sleep quality correlation with stress/anxiety
    low_sleep_anxiety_count = 0
    low_sleep_count = 0
    for d in dreams:
        sq = d.get("sleep_quality", 7)
        if sq <= 5:
            low_sleep_count += 1
            # Check if this dream was anxious/fearful
            dream_id = str(d["_id"])
            analysis_doc = next((a for a in analyses if a.get("dream_id") == dream_id), None)
            if analysis_doc:
                dom_em = analysis_doc.get("analysis", {}).get("dominantEmotion", "")
                if dom_em in ["Anxiety", "Fear"]:
                    low_sleep_anxiety_count += 1

    if low_sleep_count > 0:
        if low_sleep_anxiety_count > 0:
            insights_list.append({
                "title": "Sleep Quality & Stress Link",
                "body": "Dreams logged with lower sleep quality (5/10 or below) strongly correlate with anxiety-themed dreams.",
                "tone": "destructive"
            })
        else:
            insights_list.append({
                "title": "Sleep Quality Analysis",
                "body": "Your sleep quality scores indicate that your body gets rest even during complex dream cycles.",
                "tone": "muted"
            })
    else:
        insights_list.append({
            "title": "Sleep Quality trends",
            "body": "Average sleep quality scores correlate directly with emotional processing efficiency.",
            "tone": "muted"
        })

    # Insight 4: Specific theme patterns (Flying, Exams, etc.)
    flying_count = sum(1 for d in dreams if "flying" in [t.lower() for t in d.get("tags", [])])
    exam_count = sum(1 for d in dreams if "exam" in [t.lower() for t in d.get("tags", [])] or "examination" in [t.lower() for t in d.get("tags", [])])
    
    if flying_count > 0:
        insights_list.append({
            "title": "Sense of Agency & Freedom",
            "body": f"You logged {flying_count} flying dream(s) recently. In psychology, flight denotes rising above problems, ambition, or feeling in control.",
            "tone": "accent"
        })
    elif exam_count > 0:
        insights_list.append({
            "title": "Performance Concerns",
            "body": f"You logged {exam_count} exam-themed dream(s). This is a classic stress dream indicating self-evaluation or feeling unprepared.",
            "tone": "destructive"
        })
    else:
        # Default 4th insight
        insights_list.append({
            "title": "Pattern Seeker active",
            "body": "Your dream diaries are scanned daily for themes like flying, chasing, exams, or falling. We will display these patterns here.",
            "tone": "accent"
        })

    return jsonify(insights_list)
