import json
import os
from auth import hash_password

USERS_FILE = "users.json"

def load_users() -> dict:
    if not os.path.exists(USERS_FILE):
        return {}
    with open(USERS_FILE, "r") as f:
        return json.load(f)

def save_users(users: dict):
    with open(USERS_FILE, "w") as f:
        json.dump(users, f, indent=2)

def get_user(email: str) -> dict:
    users = load_users()
    return users.get(email)

def create_user(email: str, password: str, first_name: str, last_name: str) -> dict:
    users = load_users()
    if email in users:
        return None
    user = {
        "email": email,
        "password": hash_password(password),
        "first_name": first_name,
        "last_name": last_name,
    }
    users[email] = user
    save_users(users)
    return user