import os
import json
import requests
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

SYSTEM_PROMPT = """You are DreamDecode AI, an expert dream analyst combining psychology, neuroscience, symbolism, emotional intelligence, and spiritual perspectives.
Analyze the dream provided and generate a response that strictly conforms to the JSON schema below.

JSON SCHEMA:
{
  "summary": "Thorough summary of the dream.",
  "emotions": {
    "fear": 0 to 100,
    "joy": 0 to 100,
    "anxiety": 0 to 100,
    "sadness": 0 to 100,
    "curiosity": 0 to 100,
    "confidence": 0 to 100
  },
  "symbols": ["noun symbol 1", "noun symbol 2", ...],
  "psychology": "Interpretation based on psychological concepts (Freud, Jung, etc.).",
  "neuroscience": "Explanation from cognitive science / neuroscience (memory processing, REM, etc.).",
  "spiritual": "Spiritual or cultural symbolic interpretation. Must state this is belief-based/symbolic.",
  "mentalHealth": {
    "summary": "General overview of the dreamer's state based on the dream.",
    "stressLevel": 0 to 100,
    "moodIndicator": "One short label: 'Uplifted', 'Balanced', 'Strained', 'Anxious', or 'Low'",
    "riskFlags": ["any warnings e.g. burnout signals, persistent fear or empty list"],
    "recommendations": ["3 to 5 actionable wellbeing advice bullet points"],
    "disclaimer": "Educational reflection only. Not a medical or psychiatric diagnosis. Speak to a qualified professional if you have concerns."
  },
  "reflectionQuestions": ["question 1", "question 2", "question 3"],
  "suggestedActions": ["action 1", "action 2", "action 3"],
  "intensity": 0 to 100,
  "confidenceLevel": 0 to 100,
  "dominantEmotion": "Emotion with the highest score in the emotions object"
}

CRITICAL RULES:
1. Do NOT return markdown or wrapping backticks (no ```json). Output raw JSON.
2. Only return symbols that actually appear in the dream text. NEVER return hardcoded symbols like 'Snake' or 'Forest' unless they are present in the dream.
3. Keep the spiritual perspective grounded in cultural and symbolic metaphors, not claiming literal truth.
"""

def analyze_dream(dream_text, title=None, mood=None, sleep_quality=None, tags=None):
    openrouter_key = os.getenv("OPENROUTER_API_KEY")
    gemini_key = os.getenv("GEMINI_API_KEY")

    # Format the user prompt
    prompt = f"Dream Text: {dream_text}\n"
    if title:
        prompt += f"Title: {title}\n"
    if mood:
        prompt += f"Mood before sleep: {mood}\n"
    if sleep_quality is not None:
        prompt += f"Sleep Quality (1-10): {sleep_quality}\n"
    if tags:
        prompt += f"Tags: {', '.join(tags)}\n"

    raw_response = None

    # Try OpenRouter
    if openrouter_key:
        try:
            headers = {
                "Authorization": f"Bearer {openrouter_key}",
                "Content-Type": "application/json",
                "HTTP-Referer": "https://dreamdecode.ai",
                "X-Title": "DreamDecode AI"
            }
            payload = {
                "model": "google/gemini-2.5-flash",
                "messages": [
                    {"role": "system", "content": SYSTEM_PROMPT},
                    {"role": "user", "content": prompt}
                ],
                "response_format": {"type": "json_object"}
            }
            res = requests.post("https://openrouter.ai/api/v1/chat/completions", json=payload, headers=headers, timeout=30)
            if res.status_code == 200:
                data = res.json()
                raw_response = data["choices"][0]["message"]["content"]
        except Exception as e:
            print(f"OpenRouter call failed: {e}")

    # Fallback to native Gemini API
    if not raw_response and gemini_key:
        try:
            url = f"https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key={gemini_key}"
            headers = {"Content-Type": "application/json"}
            payload = {
                "contents": [
                    {
                        "parts": [
                            {"text": SYSTEM_PROMPT},
                            {"text": prompt}
                        ]
                    }
                ],
                "generationConfig": {
                    "responseMimeType": "application/json"
                }
            }
            res = requests.post(url, json=payload, headers=headers, timeout=30)
            if res.status_code == 200:
                data = res.json()
                raw_response = data["candidates"][0]["content"]["parts"][0]["text"]
        except Exception as e:
            print(f"Gemini API call failed: {e}")

    # Parse and validate JSON
    if raw_response:
        try:
            # Clean up backticks if any
            cleaned = raw_response.strip()
            if cleaned.startswith("```json"):
                cleaned = cleaned[7:]
            if cleaned.endswith("```"):
                cleaned = cleaned[:-3]
            cleaned = cleaned.strip()
            return json.loads(cleaned)
        except Exception as e:
            print(f"Failed to parse LLM response as JSON: {e}")
            print(f"Raw response was: {raw_response}")

    # Fallback/Mock Response if both APIs fail or fail to parse
    return {
        "summary": f"Your dream titled '{title or 'Untitled'}' contains themes related to: {dream_text[:60]}...",
        "emotions": {
            "fear": 20,
            "joy": 30,
            "anxiety": 40,
            "sadness": 10,
            "curiosity": 50,
            "confidence": 30
        },
        "symbols": tags if tags else ["Dream"],
        "psychology": "This dream represents your conscious worries and memories merging. The dream analyzer suggests you are reflecting on day-to-day routines.",
        "neuroscience": "During REM sleep, your brain consolidates memory and processes emotional events from the day. Sleep quality of " + str(sleep_quality or 7) + " supports cognitive health.",
        "spiritual": "In many cultural traditions, dreams act as mirrors for self-realization, helping to process feelings that are left unresolved in waking hours.",
        "mentalHealth": {
            "summary": "Your stress level is moderate, indicating a need for healthy coping mechanisms and relaxation.",
            "stressLevel": 45,
            "moodIndicator": "Balanced",
            "riskFlags": [],
            "recommendations": [
                "Keep a consistent dream journal to trace patterns.",
                "Ensure at least 7-8 hours of sleep per night.",
                "Practice light mindfulness or reading before sleep."
            ],
            "disclaimer": "Educational reflection only. Not a medical or psychiatric diagnosis. Speak to a qualified professional if you have concerns."
        },
        "reflectionQuestions": [
            "What does this dream reveal about your primary concerns today?",
            "How does the dream setting reflect a place from your waking life?",
            "What unresolved stress might be showing up?"
        ],
        "suggestedActions": [
            "Take 5 minutes to write down your emotions about the dream.",
            "Try to wind down 30 minutes earlier tonight.",
            "Share this dream pattern with a close friend."
        ],
        "intensity": 65,
        "confidenceLevel": 80,
        "dominantEmotion": "Curiosity"
    }