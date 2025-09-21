import os
import uuid
import asyncio
import shutil
from pathlib import Path
from typing import Dict, Any
from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException, WebSocket, WebSocketDisconnect
from fastapi.staticfiles import StaticFiles
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import google.generativeai as genai
import json
from socketio import AsyncServer, ASGIApp
import socketio
from agents import create_crew  # Assuming agents.py defines the crew

load_dotenv()

# Env vars
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")
if not GEMINI_API_KEY:
    raise ValueError("GEMINI_API_KEY must be set in .env")

genai.configure(api_key=GEMINI_API_KEY)
model = genai.GenerativeModel('gemini-1.5-pro')

app = FastAPI(title="AI Code Gen Backend")

# CORS for frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# SocketIO setup
sio = AsyncServer(async_mode='asgi', cors_allowed_origins='*')
app_asgi = ASGIApp(sio, app)

# Global stores
sessions: Dict[str, Dict[str, Any]] = {}
connected_clients: set = set()

class Requirements(BaseModel):
    text: str

# Static files for previews
generated_apps_path = Path("generated_apps")
generated_apps_path.mkdir(exist_ok=True)
app.mount("/generated_apps", StaticFiles(directory=generated_apps_path), name="generated_apps")

@sio.event
async def connect(sid, environ, auth):
    print(f"Client connected: {sid}")
    connected_clients.add(sid)
    # Join session if provided, but for simplicity, broadcast all

@sio.event
async def disconnect(sid):
    print(f"Client disconnected: {sid}")
    connected_clients.discard(sid)

@sio.event
async def join_session(sid, data):
    session_id = data['session_id']
    await sio.enter_room(sid, session_id)
    print(f"Client {sid} joined session {session_id}")

def emit_to_clients(event: str, data: dict, session_id: str = None):
    """Emit event to all connected clients or specific session room"""
    if session_id:
        asyncio.create_task(sio.emit(event, data, room=session_id))
    else:
        asyncio.create_task(sio.emit(event, data, to=connected_clients))

@app.post("/generate")
async def start_generation(req: Requirements):
    session_id = str(uuid.uuid4())
    sessions[session_id] = {"status": "initializing", "progress": [], "user_req": req.text}
    
    # Parse with Gemini
    emit_to_clients("status_update", {"session_id": session_id, "status": "parsing_with_gemini", "message": "Analyzing requirements with Gemini..."})
    
    prompt = f"""
    Analyze the following user requirements for a full-stack web application:
    {req.text}

    You are an expert software engineer. Extract and structure the requirements precisely.

    Key elements to extract:
    - features: List of main user features (e.g., ["user authentication", "dashboard with charts"]).
    - ui_components: List of UI elements needed (e.g., ["login form", "data table", "navbar"]).
    - apis: List of backend endpoints with methods and params (e.g., [{"endpoint": "/api/users", "method": "POST", "description": "Create user"}]).
    - stack: Object with frontend, backend, database choices (default: {{"frontend": "React with Vite", "backend": "FastAPI Python", "database": "SQLite"}}).
    - db_models: List of data models if needed (e.g., [{"model": "User", "fields": {{"name": "str", "email": "str"}}}]).
    - integrations: Any external services or special requirements.

    Respond ONLY with valid JSON in this exact format, no additional text, no markdown:
    {{
      "features": [],
      "ui_components": [],
      "apis": [],
      "stack": {{}},
      "db_models": [],
      "integrations": []
    }}
    """

    response = model.generate_content(prompt)
    response_text = response.text.strip()

    # Parse JSON with retry, no fallbacks
    def parse_json(text: str) -> dict:
        text = text.strip().removeprefix('```json').removesuffix('```').strip()
        json_start = text.find('{')
        json_end = text.rfind('}') + 1
        if json_start == -1 or json_end <= json_start:
            raise ValueError("No valid JSON object found")
        json_str = text[json_start:json_end]
        return json.loads(json_str)

    try:
        parsed_req = parse_json(response_text)
    except (json.JSONDecodeError, ValueError) as e:
        emit_to_clients("status_update", {"session_id": session_id, "status": "retry_parsing", "message": "Retrying JSON parsing with fixed prompt..."}, session_id)
        fix_prompt = f"""Your previous response had invalid JSON. Extract the requirements from your analysis and output ONLY the valid JSON, no text or markdown, in this exact structure:

{{
  "features": [],
  "ui_components": [],
  "apis": [],
  "stack": {{
    "frontend": "React with Vite",
    "backend": "FastAPI Python",
    "database": "SQLite"
  }},
  "db_models": [],
  "integrations": []
}}

Previous full response for reference:
{response.text}"""
        response = model.generate_content(fix_prompt)
        response_text = response.text.strip()
        try:
            parsed_req = parse_json(response_text)
        except (json.JSONDecodeError, ValueError):
            raise HTTPException(status_code=400, detail="Failed to parse AI response after retry. Please simplify your requirements or check API key.")

    sessions[session_id]["parsed_req"] = parsed_req

    emit_to_clients("status_update", {"session_id": session_id, "status": "parsed", "message": f"Requirements parsed: {len(parsed_req.get('features', []))} features identified. Starting agent workflow..."}, session_id)

    # Start CrewAI crew in background
    asyncio.create_task(run_crew(session_id, json.dumps(parsed_req)))
    
    return {"session_id": session_id, "status": "started"}

async def run_crew(session_id: str, parsed_req: str):
    try:
        session_data = sessions[session_id]
        session_data["status"] = "running_crew"
        
        # Create crew and kickoff
        crew = create_crew(session_id, parsed_req, emit_to_clients)  # Pass callback for real-time emits
        result = await asyncio.to_thread(crew.kickoff, inputs={"parsed_req": parsed_req})
        
        # After crew finishes
        session_data["status"] = "completed"
        session_data["result"] = result
        
        emit_to_clients("crew_complete", {"session_id": session_id, "result": result}, session_id)
        
        # Cleanup after delay if needed
        await asyncio.sleep(300)  # 5 min
        if session_id in sessions:
            shutil.rmtree(generated_apps_path / session_id, ignore_errors=True)
    
    except Exception as e:
        sessions[session_id]["status"] = "error"
        emit_to_clients("error", {"session_id": session_id, "error": str(e)}, session_id)

# WebSocket for polling if needed, but SocketIO handles real-time
@app.websocket("/ws/{session_id}")
async def websocket_endpoint(websocket: WebSocket, session_id: str):
    await websocket.accept()
    try:
        while True:
            data = await websocket.receive_text()
            # Handle if needed
    except WebSocketDisconnect:
        pass

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app_asgi, host="0.0.0.0", port=8000, reload=True)
