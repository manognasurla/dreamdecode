from pymongo import MongoClient

client = MongoClient("mongodb://localhost:27017")

db = client["dreamdecode_ai"]

users_collection = db["users"]
dreams_collection = db["dreams"]
analyses_collection = db["analyses"]
chat_collection = db["chat_history"]
symbols_collection = db["symbols"]