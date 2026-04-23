from fastapi import FastAPI, UploadFile, File, HTTPException, Depends
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
import pandas as pd
import uuid
import os
import json
from dotenv import load_dotenv
from eda_engine import EDAEngine
from ai_analyst import AIAnalyst
from auth import create_access_token, verify_password, decode_token
from users import get_user, create_user

load_dotenv()

app = FastAPI(title="AutoEDA Studio")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

sessions = {}
security = HTTPBearer()

def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    token = credentials.credentials
    payload = decode_token(token)
    if not payload:
        raise HTTPException(status_code=401, detail="Invalid or expired token")
    return payload

@app.get("/")
def root():
    return {"status": "AutoEDA Studio is running"}

@app.post("/register")
def register(data: dict):
    email = data.get("email")
    password = data.get("password")
    first_name = data.get("first_name")
    last_name = data.get("last_name")

    if not all([email, password, first_name, last_name]):
        raise HTTPException(status_code=400, detail="All fields are required")

    user = create_user(email, password, first_name, last_name)
    if not user:
        raise HTTPException(status_code=400, detail="Email already registered")

    token = create_access_token({"sub": email, "name": first_name})
    return {"access_token": token, "token_type": "bearer", "first_name": first_name}

@app.post("/login")
def login(data: dict):
    email = data.get("email")
    password = data.get("password")

    user = get_user(email)
    if not user or not verify_password(password, user["password"]):
        raise HTTPException(status_code=401, detail="Invalid email or password")

    token = create_access_token({"sub": email, "name": user["first_name"]})
    return {"access_token": token, "token_type": "bearer", "first_name": user["first_name"]}

@app.get("/me")
def me(current_user: dict = Depends(get_current_user)):
    return {"email": current_user["sub"], "name": current_user["name"]}

@app.post("/upload")
async def upload_file(file: UploadFile = File(...), current_user: dict = Depends(get_current_user)):
    if not file.filename.endswith(".csv"):
        raise HTTPException(status_code=400, detail="Only CSV files are supported")

    session_id = str(uuid.uuid4())
    df = pd.read_csv(file.file)

    engine = EDAEngine(df)
    profile = engine.profile_dataframe()

    analyst = AIAnalyst()
    recommendations = await analyst.analyze(profile)

    sessions[session_id] = {
        "df": df,
        "profile": profile,
        "recommendations": recommendations,
        "transforms": recommendations
    }

    return {
        "session_id": session_id,
        "shape": {"rows": df.shape[0], "cols": df.shape[1]},
        "profile": profile,
        "recommendations": recommendations
    }

@app.post("/preview/{session_id}")
async def preview(session_id: str, transforms: dict, current_user: dict = Depends(get_current_user)):
    if session_id not in sessions:
        raise HTTPException(status_code=404, detail="Session not found")

    df = sessions[session_id]["df"].copy()
    sessions[session_id]["transforms"] = transforms

    engine = EDAEngine(df)
    cleaned_df, audit_log = engine.apply_transforms(transforms)

    preview_data = cleaned_df.head(20).fillna("").to_dict(orient="records")

    return {
        "preview": preview_data,
        "columns": list(cleaned_df.columns),
        "shape": {"rows": cleaned_df.shape[0], "cols": cleaned_df.shape[1]},
        "audit_log": audit_log
    }

@app.get("/download/{session_id}")
def download(session_id: str, current_user: dict = Depends(get_current_user)):
    if session_id not in sessions:
        raise HTTPException(status_code=404, detail="Session not found")

    df = sessions[session_id]["df"].copy()
    transforms = sessions[session_id]["transforms"]

    engine = EDAEngine(df)
    cleaned_df, audit_log = engine.apply_transforms(transforms)

    os.makedirs("outputs", exist_ok=True)
    csv_path = f"outputs/{session_id}_cleaned.csv"
    log_path = f"outputs/{session_id}_audit.json"

    cleaned_df.to_csv(csv_path, index=False)
    with open(log_path, "w") as f:
        json.dump(audit_log, f, indent=2)

    return FileResponse(csv_path, filename="cleaned_data.csv", media_type="text/csv")