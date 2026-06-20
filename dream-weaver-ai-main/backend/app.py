from flask import Flask
from flask_cors import CORS
from database.mongodb import users_collection
from routes.auth import auth_bp
from routes.dreams import dreams_bp
from routes.analysis import analysis_bp
from routes.profile import profile_bp
from routes.analytics import analytics_bp
from routes.insights import insights_bp
from routes.reports import reports_bp
from routes.chat import chat_bp
from services.gemini_service import analyze_dream

app = Flask(__name__)
CORS(app)

@app.route("/")
def home():
    return {"message": "Backend Running"}

@app.route("/test-ai")
def test_ai():
    result = analyze_dream(
        "I was flying above a huge ocean."
    )
    return {
        "result": result
    }

@app.route("/test-db")
def test_db():
    users_collection.insert_one({
        "name": "test user"
    })
    return {
        "message": "MongoDB Connected"
    }

app.register_blueprint(auth_bp)
app.register_blueprint(dreams_bp)
app.register_blueprint(analysis_bp)
app.register_blueprint(profile_bp)
app.register_blueprint(analytics_bp)
app.register_blueprint(insights_bp)
app.register_blueprint(reports_bp)
app.register_blueprint(chat_bp)

if __name__ == "__main__":
    app.run(debug=True)