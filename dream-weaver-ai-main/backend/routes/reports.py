from flask import Blueprint, request, jsonify, make_response
from database.mongodb import dreams_collection, analyses_collection, symbols_collection, users_collection
from services.gemini_service import analyze_dream
from datetime import datetime, timedelta
import os
import json
import requests
from fpdf import FPDF
from dotenv import load_dotenv

load_dotenv()

reports_bp = Blueprint("reports", __name__)

class PremiumReportPDF(FPDF):
    def header(self):
        # Draw background color accents
        self.set_fill_color(248, 246, 252) # Soft lavender background
        self.rect(0, 0, 210, 297, "F")
        
        # Draw top color band (Brand Accent: Deep Purple)
        self.set_fill_color(158, 64, 255)
        self.rect(0, 0, 210, 8, "F")
        
        # Title text
        self.set_y(15)
        self.set_text_color(90, 30, 150) # Purple text
        self.set_font("helvetica", "B", 18)
        self.cell(0, 10, "DreamDecode AI", align="L", new_x="LMARGIN", new_y="NEXT")
        
        # Subtitle
        self.set_text_color(120, 120, 130)
        self.set_font("helvetica", "I", 10)
        self.cell(0, 5, "Subconscious Journey & Pattern Report", align="L", new_x="LMARGIN", new_y="NEXT")
        
        # Horizontal divider rule
        self.set_draw_color(220, 210, 240)
        self.set_line_width(0.5)
        self.line(10, 32, 200, 32)
        self.ln(12)

    def footer(self):
        # Footer text
        self.set_y(-15)
        self.set_font("helvetica", "I", 8)
        self.set_text_color(150, 150, 160)
        self.cell(0, 10, f"Page {self.page_no()}  |  Private & Confidential", align="C")

def get_ai_summary(dreams_data, timeframe):
    openrouter_key = os.getenv("OPENROUTER_API_KEY")
    gemini_key = os.getenv("GEMINI_API_KEY")
    
    if not dreams_data:
        return "No dream records were found for this period to compile an AI journey summary. Start logging dreams in the diary/analyzer to begin."
        
    titles_and_moods = [f"Dream: '{d.get('title')}' (Emotion: {d.get('emotion')}, Mood: {d.get('mood')})" for d in dreams_data]
    prompt = f"The user logged the following dreams over the past {timeframe}:\n" + "\n".join(titles_and_moods) + "\n\nProvide a warm, insightful, and professional summary (3-4 sentences) analyzing what these dreams collectively suggest about their emotional state and focus. Do not output JSON, just output a clean text paragraph."
    
    # Try OpenRouter
    if openrouter_key:
        try:
            headers = {
                "Authorization": f"Bearer {openrouter_key}",
                "Content-Type": "application/json"
            }
            payload = {
                "model": "google/gemini-2.5-flash",
                "messages": [
                    {"role": "system", "content": "You are a professional dream interpreter and psychotherapist summarizing a patient's dream history."},
                    {"role": "user", "content": prompt}
                ]
            }
            res = requests.post("https://openrouter.ai/api/v1/chat/completions", json=payload, headers=headers, timeout=20)
            if res.status_code == 200:
                return res.json()["choices"][0]["message"]["content"].strip()
        except Exception:
            pass

    # Try native Gemini
    if gemini_key:
        try:
            url = f"https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key={gemini_key}"
            headers = {"Content-Type": "application/json"}
            payload = {
                "contents": [
                    {
                        "parts": [
                            {"text": prompt}
                        ]
                    }
                ]
            }
            res = requests.post(url, json=payload, headers=headers, timeout=20)
            if res.status_code == 200:
                return res.json()["candidates"][0]["content"]["parts"][0]["text"].strip()
        except Exception:
            pass
            
    # Mock fallback
    return "Your dream journey this period is characterized by emotional processing, reflecting elements of both daily aspirations and subconscious stresses. The frequent themes of flight or water hint at an ongoing transition or a desire for greater self-expression."

@reports_bp.route("/report/pdf", methods=["GET"])
def generate_report_pdf():
    email = request.args.get("email")
    report_type = request.args.get("type", "weekly") # weekly or monthly
    
    if not email:
        return jsonify({"success": False, "message": "Email is required"}), 400
        
    user = users_collection.find_one({"email": email})
    user_name = user.get("name", "Dream Explorer") if user else "Dream Explorer"
    
    # Query timeframe
    days = 7 if report_type == "weekly" else 30
    cutoff_date = datetime.utcnow() - timedelta(days=days)
    
    # Fetch user dreams
    all_dreams = list(dreams_collection.find({"user_email": email}))
    period_dreams = []
    
    for d in all_dreams:
        created_at_str = d.get("created_at")
        if created_at_str:
            try:
                dt = datetime.fromisoformat(created_at_str.replace("Z", ""))
                if dt >= cutoff_date:
                    period_dreams.append(d)
            except Exception:
                pass

    # Fetch analyses
    analyses = list(analyses_collection.find({"user_email": email}))
    period_analyses = []
    
    # Inject emotion/symbols fields
    for d in period_dreams:
        d["id"] = str(d["_id"])
        analysis_doc = next((a for a in analyses if a.get("dream_id") == d["id"]), None)
        if analysis_doc and "analysis" in analysis_doc:
            d["emotion"] = analysis_doc["analysis"].get("dominantEmotion", d.get("mood", "Reflective"))
            d["symbols"] = analysis_doc["analysis"].get("symbols", [])
            period_analyses.append(analysis_doc)
        else:
            d["emotion"] = d.get("mood", "Reflective")
            d["symbols"] = d.get("tags", [])

    # Calculate statistics
    total_dreams = len(period_dreams)
    
    # Average sleep quality
    avg_sleep = 0
    if total_dreams > 0:
        avg_sleep = round(sum(d.get("sleep_quality", 7) for d in period_dreams) / total_dreams, 1)
        
    # Top symbols
    symbol_counts = {}
    for d in period_dreams:
        for s in d.get("symbols", []):
            symbol_counts[s] = symbol_counts.get(s, 0) + 1
    top_symbols = sorted(symbol_counts.items(), key=lambda x: x[1], reverse=True)[:3]
    top_symbols_str = ", ".join([f"#{s[0]} (x{s[1]})" for s in top_symbols]) if top_symbols else "None"
    
    # Dominant emotions
    emotion_counts = {}
    for d in period_dreams:
        em = d.get("emotion")
        if em:
            emotion_counts[em] = emotion_counts.get(em, 0) + 1
    top_emotions = sorted(emotion_counts.items(), key=lambda x: x[1], reverse=True)[:2]
    top_emotions_str = ", ".join([f"{e[0]} (x{e[1]})" for e in top_emotions]) if top_emotions else "None"

    # Fetch AI Narrative Summary
    ai_summary = get_ai_summary(period_dreams, f"{days} days")

    # Generate PDF
    pdf = PremiumReportPDF()
    pdf.add_page()
    pdf.set_auto_page_break(auto=True, margin=15)
    
    # Report Meta info block
    pdf.set_fill_color(255, 255, 255)
    pdf.set_draw_color(230, 230, 240)
    pdf.rect(10, 36, 190, 28, "FD")
    
    pdf.set_xy(14, 39)
    pdf.set_text_color(50, 50, 50)
    pdf.set_font("helvetica", "B", 10)
    pdf.cell(50, 5, "Report Type:", new_x="WNEXT", new_y="LAST")
    pdf.set_font("helvetica", "", 10)
    pdf.cell(50, 5, f"{report_type.capitalize()} Analysis Summary")
    
    pdf.set_xy(110, 39)
    pdf.set_font("helvetica", "B", 10)
    pdf.cell(40, 5, "Prepared For:", new_x="WNEXT", new_y="LAST")
    pdf.set_font("helvetica", "", 10)
    pdf.cell(40, 5, user_name)
    
    pdf.set_xy(14, 46)
    pdf.set_font("helvetica", "B", 10)
    pdf.cell(50, 5, "Generated On:", new_x="WNEXT", new_y="LAST")
    pdf.set_font("helvetica", "", 10)
    pdf.cell(50, 5, datetime.utcnow().strftime("%B %d, %Y"))
    
    pdf.set_xy(110, 46)
    pdf.set_font("helvetica", "B", 10)
    pdf.cell(40, 5, "User Email:", new_x="WNEXT", new_y="LAST")
    pdf.set_font("helvetica", "", 10)
    pdf.cell(40, 5, email)
    
    # Section 1: Subconscious Statistics
    pdf.set_xy(10, 70)
    pdf.set_text_color(90, 30, 150)
    pdf.set_font("helvetica", "B", 13)
    pdf.cell(0, 10, "1. Subconscious Journey Overview", new_x="LMARGIN", new_y="NEXT")
    
    # Boxes for metrics
    pdf.set_y(80)
    # Total dreams box
    pdf.set_fill_color(240, 235, 250)
    pdf.rect(10, 80, 58, 25, "F")
    pdf.set_xy(10, 82)
    pdf.set_text_color(100, 100, 110)
    pdf.set_font("helvetica", "B", 9)
    pdf.cell(58, 5, "TOTAL DREAMS LOGGED", align="C", new_x="LMARGIN", new_y="NEXT")
    pdf.set_font("helvetica", "B", 13)
    pdf.set_text_color(90, 30, 150)
    pdf.cell(58, 12, str(total_dreams), align="C", new_x="LMARGIN", new_y="NEXT")
    
    # Avg sleep quality box
    pdf.set_fill_color(240, 235, 250)
    pdf.rect(76, 80, 58, 25, "F")
    pdf.set_xy(76, 82)
    pdf.set_text_color(100, 100, 110)
    pdf.set_font("helvetica", "B", 9)
    pdf.cell(58, 5, "AVERAGE SLEEP QUALITY", align="C", new_x="LMARGIN", new_y="NEXT")
    pdf.set_font("helvetica", "B", 13)
    pdf.set_text_color(90, 30, 150)
    pdf.cell(58, 12, f"{avg_sleep}/10", align="C", new_x="LMARGIN", new_y="NEXT")
    
    # Dominant emotion box
    pdf.set_fill_color(240, 235, 250)
    pdf.rect(142, 80, 58, 25, "F")
    pdf.set_xy(142, 82)
    pdf.set_text_color(100, 100, 110)
    pdf.set_font("helvetica", "B", 9)
    pdf.cell(58, 5, "DOMINANT EMOTION", align="C", new_x="LMARGIN", new_y="NEXT")
    pdf.set_font("helvetica", "B", 12)
    pdf.set_text_color(90, 30, 150)
    # Get highest emotion
    highest_emotion = "None" if not emotion_counts else max(emotion_counts, key=emotion_counts.get)
    pdf.cell(58, 12, highest_emotion, align="C", new_x="LMARGIN", new_y="NEXT")

    # Section 2: Symbols & Emotions
    pdf.set_xy(10, 115)
    pdf.set_text_color(90, 30, 150)
    pdf.set_font("helvetica", "B", 13)
    pdf.cell(0, 10, "2. Emotional & Symbol Mapping", new_x="LMARGIN", new_y="NEXT")
    
    pdf.set_y(125)
    pdf.set_text_color(50, 50, 50)
    pdf.set_font("helvetica", "B", 10)
    pdf.cell(50, 6, "Recurring Symbols:", new_x="WNEXT", new_y="LAST")
    pdf.set_font("helvetica", "", 10)
    pdf.cell(140, 6, top_symbols_str, new_x="LMARGIN", new_y="NEXT")
    
    pdf.set_font("helvetica", "B", 10)
    pdf.cell(50, 6, "Dominant Emotions:", new_x="WNEXT", new_y="LAST")
    pdf.set_font("helvetica", "", 10)
    pdf.cell(140, 6, top_emotions_str, new_x="LMARGIN", new_y="NEXT")
    
    # Section 3: AI Journey Narrative
    pdf.set_xy(10, 145)
    pdf.set_text_color(90, 30, 150)
    pdf.set_font("helvetica", "B", 13)
    pdf.cell(0, 10, "3. AI Journey Summary & Guidance", new_x="LMARGIN", new_y="NEXT")
    
    # Draw summary box
    pdf.set_fill_color(255, 255, 255)
    pdf.set_draw_color(210, 200, 230)
    pdf.set_line_width(0.3)
    pdf.rect(10, 155, 190, 50, "FD")
    
    pdf.set_xy(14, 159)
    pdf.set_text_color(60, 60, 70)
    pdf.set_font("helvetica", "", 10.5)
    pdf.multi_cell(182, 6.5, ai_summary)

    # Section 4: Dream Logs list
    pdf.set_xy(10, 215)
    pdf.set_text_color(90, 30, 150)
    pdf.set_font("helvetica", "B", 13)
    pdf.cell(0, 10, f"4. Logs for the Past {days} Days", new_x="LMARGIN", new_y="NEXT")

    pdf.set_y(225)
    if not period_dreams:
        pdf.set_font("helvetica", "I", 10)
        pdf.set_text_color(100, 100, 100)
        pdf.cell(0, 10, "No dreams were logged in this timeframe.", new_x="LMARGIN", new_y="NEXT")
    else:
        pdf.set_font("helvetica", "B", 9)
        pdf.set_text_color(80, 80, 90)
        # Header Row
        pdf.cell(25, 7, "Date", border=1, align="C")
        pdf.cell(85, 7, "Dream Title", border=1, align="L")
        pdf.cell(30, 7, "Emotion", border=1, align="C")
        pdf.cell(25, 7, "Intensity", border=1, align="C")
        pdf.cell(25, 7, "Sleep Quality", border=1, align="C", new_x="LMARGIN", new_y="NEXT")
        
        pdf.set_font("helvetica", "", 9)
        pdf.set_text_color(50, 50, 50)
        
        # Only output up to 5 dreams in table to avoid overflowing single page
        for d in period_dreams[:5]:
            # Format date
            date_str = d.get("created_at", "")[:10]
            title_text = d.get("title", "Untitled")
            if len(title_text) > 40:
                title_text = title_text[:37] + "..."
            
            emotion = d.get("emotion", "Reflective")
            
            intensity = 60
            analysis_doc = next((a for a in analyses if a.get("dream_id") == d["id"]), None)
            if analysis_doc:
                intensity = analysis_doc.get("analysis", {}).get("intensity", 60)

            pdf.cell(25, 7, date_str, border=1, align="C")
            pdf.cell(85, 7, title_text, border=1, align="L")
            pdf.cell(30, 7, emotion, border=1, align="C")
            pdf.cell(25, 7, str(intensity), border=1, align="C")
            pdf.cell(25, 7, f"{d.get('sleep_quality', 7)}/10", border=1, align="C", new_x="LMARGIN", new_y="NEXT")

    # Outputs PDF to response stream
    response = make_response(pdf.output())
    response.headers['Content-Type'] = 'application/pdf'
    response.headers['Content-Disposition'] = f'attachment; filename=dreamdecode-{report_type}-report.pdf'
    return response
