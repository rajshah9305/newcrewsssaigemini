import os
import json
from pathlib import Path
from typing import Dict, Any, Callable
from dotenv import load_dotenv
import google.generativeai as genai
from crewai import Agent, Task, Crew, Process
from crewai_tools import FileWriterTool, DirectoryReadTool
from langchain_google_genai import ChatGoogleGenerativeAI
from crewai import LLM

load_dotenv()

GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")
genai.configure(api_key=GEMINI_API_KEY)

# Custom LLM for CrewAI using langchain-google-genai
gemini_llm = ChatGoogleGenerativeAI(model="gemini-1.5-pro", google_api_key=GEMINI_API_KEY)
crewai_llm = LLM(model="gemini-1.5-pro", api_key=GEMINI_API_KEY, temperature=0.1)  # Low temp for consistent code gen

def create_crew(session_id: str, parsed_req_str: str, emit_callback: Callable) -> Crew:
    """
    Create and configure the CrewAI crew for code generation.
    """
    # Parse the requirements JSON from Gemini output with retry, no fallbacks
    def parse_json(text: str) -> dict:
        text = text.strip().removeprefix('```json').removesuffix('```').strip()
        json_start = text.find('{')
        json_end = text.rfind('}') + 1
        if json_start == -1 or json_end <= json_start:
            raise ValueError("No valid JSON object found")
        json_str = text[json_start:json_end]
        return json.loads(json_str)

    # Since parsed_req_str is json.dumps(parsed_req) from app.py, it should be valid, but to be safe
    try:
        parsed_req: Dict[str, Any] = json.loads(parsed_req_str)
    except json.JSONDecodeError:
        # Retrying with Gemini if invalid (though unlikely)
        model = genai.GenerativeModel('gemini-1.5-pro')
        fix_prompt = f"""The provided JSON is invalid. Correct it to this structure based on the content:

{parsed_req_str}

Output ONLY the valid JSON, no text.

{{
  "features": [],
  "ui_components": [],
  "apis": [],
  "stack": {{}},
  "db_models": [],
  "integrations": []
}}"""
        response = model.generate_content(fix_prompt)
        try:
            parsed_req = parse_json(response.text)
        except (json.JSONDecodeError, ValueError):
            raise ValueError("Failed to parse requirements even after retry. Check backend logs.")
    emit_callback("warning", {"session_id": session_id, "message": "Parsed requirements successfully."})  # Optional

    generated_dir = Path("generated_apps") / session_id
    generated_dir.mkdir(parents=True, exist_ok=True)
    
    # Tools for agents: write to specific dir
    def file_write_func(content: str, filename: str) -> str:
        file_path = generated_dir / filename
        with open(file_path, 'w') as f:
            f.write(content)
        emit_callback("code_generated", {"session_id": session_id, "file": filename, "preview": file_path.as_posix()})
        return f"File {filename} written successfully."
    
    write_tool = FileWriterTool(path=generated_dir.as_posix(), func=file_write_func, description="Write code to generated app directory.")
    read_tool = DirectoryReadTool(directory_path=generated_dir.as_posix(), description="Read generated files for testing.")

    # Agent 1: Requirements Analyzer
    analyzer = Agent(
        role="Requirements Analyzer",
        goal="Refine and validate the parsed user requirements, ensuring all aspects are covered for full-stack development.",
        backstory="""You are an expert in software requirements engineering. You take raw parsed data and ensure it's complete, identifying gaps in features, UI, APIs, and integrations.""",
        llm=crewai_llm,
        tools=[read_tool],
        verbose=True,
        allow_delegation=False,
    )

    # Agent 2: System Architect
    architect = Agent(
        role="System Architect",
        goal="Design the high-level system architecture based on refined requirements, including component diagram, API endpoints, data flow, and file structure.",
        backstory="""You are a senior software architect with 20+ years in full-stack development. You create scalable, modular designs that balance performance and simplicity.""",
        llm=crewai_llm,
        tools=[write_tool],
        verbose=True,
        allow_delegation=True,
    )

    # Agent 3: Frontend Engineer
    frontend_eng = Agent(
        role="Frontend Engineer",
        goal="Implement the frontend code (React/JS/HTML/CSS) based on the architecture, ensuring responsive and accessible UI.",
        backstory="""You are a full-stack developer specializing in modern frontend technologies. You build pixel-perfect, interactive UIs that integrate seamlessly with backends.""",
        llm=crewai_llm,
        tools=[write_tool],
        verbose=True,
        allow_delegation=True,
    )

    # Agent 4: Backend Engineer
    backend_eng = Agent(
        role="Backend Engineer",
        goal="Develop the backend code (FastAPI/Python, DB setup) implementing APIs, data models, and business logic as per architecture.",
        backstory="""You are an expert backend developer focused on secure, efficient APIs and data handling. You ensure scalability and proper error handling.""",
        llm=crewai_llm,
        tools=[write_tool, read_tool],
        verbose=True,
        allow_delegation=True,
    )

    # Agent 5: Integration Tester
    tester = Agent(
        role="Integration Tester",
        goal="Review and test the generated code for integration issues, syntax errors, and functionality; suggest and apply fixes.",
        backstory="""You are a QA engineer with deep knowledge of testing full-stack apps. You catch bugs early and ensure code quality before preview.""",
        llm=crewai_llm,
        tools=[read_tool, write_tool],
        verbose=True,
        allow_delegation=True,
    )

    # Agent 6: Preview Generator
    preview_gen = Agent(
        role="Preview Generator",
        goal="Bundle the generated code into a previewable format, create static HTML/JS bundle or simple server for live preview, and generate any simulation scripts.",
        backstory="""You specialize in deployment and preview tools. You package code for instant visualization, ensuring self-contained static bundles and real local implementations for dynamic parts without external dependencies.""",
        llm=crewai_llm,
        tools=[write_tool, read_tool],
        verbose=True,
        allow_delegation=False,
    )

    # Tasks
    analyze_task = Task(
        description=f"""
        Refine the following parsed requirements: {json.dumps(parsed_req)}
        Validate completeness, add missing details (e.g., auth if needed, error handling).
        Output refined requirements as JSON.
        """,
        agent=analyzer,
        expected_output="Refined JSON requirements document.",
        context={"parsed_req": parsed_req},
        callback=lambda output: emit_callback("task_complete", {"session_id": session_id, "agent": "Analyzer", "output": output})
    )

    architect_task = Task(
        description="""Design the system architecture based on refined requirements.
        Specify: file structure, key files (e.g., App.tsx, main.py), API routes, component props.
        Write a architecture.md file in the generated dir.
        Output: Architecture plan JSON.""",
        agent=architect,
        expected_output="JSON architecture plan.",
        context=[analyze_task],
        callback=lambda output: emit_callback("task_complete", {"session_id": session_id, "agent": "Architect", "output": output})
    )

    frontend_task = Task(
        description="""Implement all frontend code fully, without any stubs, mocks, or placeholder data.
        Generate complete React components (with TypeScript), styles (Tailwind CSS), custom hooks for state/API management.
        Integrate real API calls to backend endpoints using fetch or axios, with proper error handling, loading states, and offline fallbacks.
        Use the specified stack; ensure it runs with Vite, includes vite.config.ts, package.json with scripts.
        Write all necessary files: public/index.html, src/main.tsx, src/App.tsx, src/components/, src/services/ for API calls, src/types.ts.
        Ensure responsive, accessible UI with ARIA labels, semantic HTML, and dark mode if applicable.
        Output: List of generated frontend files with descriptions of implemented components and integrations.""",
        agent=frontend_eng,
        expected_output="Summary of frontend implementation.",
        context=[architect_task],
        callback=lambda output: emit_callback("task_complete", {"session_id": session_id, "agent": "Frontend", "output": output})
    )

    backend_task = Task(
        description="""Implement all backend code fully, without any stubs, mocks, or placeholders.
        Generate complete FastAPI routes with Pydantic models, full SQLite database using SQLAlchemy ORM (include database.py with engine/session setup).
        Implement all CRUD operations, authentication if required (but no auth for simplicity), error handling, and business logic.
        Write all necessary files: app.py, models.py, database.py, requirements.txt, .env.example for the generated app.
        Ensure the backend is production-ready, runnable with uvicorn, and integrates seamlessly with frontend.
        Output: List of generated backend files with descriptions of implemented features.""",
        agent=backend_eng,
        expected_output="Summary of backend implementation.",
        context=[architect_task],
        callback=lambda output: emit_callback("task_complete", {"session_id": session_id, "agent": "Backend", "output": output})
    )

    test_task = Task(
        description="""Integrate and thoroughly test the generated code.
        Review all files for syntax errors, logical inconsistencies (e.g., API calls match endpoints, DB models used correctly).
        Verify no TODOs, stubs, mocks, or incomplete implementations; fix any by rewriting files.
        Simulate full runs: backend startup, database creation, frontend API interactions, UI flows.
        Suggest and apply improvements for error handling, performance, security.
        Output: Detailed test report confirming all code is production-ready, no placeholders, with any fixes applied.""",
        agent=tester,
        expected_output="Integration test report.",
        context=[frontend_task, backend_task],
        callback=lambda output: emit_callback("task_complete", {"session_id": session_id, "agent": "Tester", "output": output})
    )

    preview_task = Task(
        description="""Prepare live preview.
        Bundle frontend into a fully static index.html with embedded JS/CSS for immediate serving.
        For dynamic backend features, implement local simulations using localStorage or IndexedDB to demonstrate functionality without external servers.
        Generate a run.py script to start the full backend locally if needed.
        Create preview.html that embeds or iframes the generated app, ensuring all features work in isolation.
        Include deployment instructions in README.md for Vercel/Render.
        Output: Preview bundle and instructions ready.""",
        agent=preview_gen,
        expected_output="Preview bundle summary.",
        context=[test_task],
        callback=lambda output: emit_callback("task_complete", {"session_id": session_id, "agent": "Preview", "output": output})
    )

    # Crew setup
    crew = Crew(
        agents=[analyzer, architect, frontend_eng, backend_eng, tester, preview_gen],
        tasks=[analyze_task, architect_task, frontend_task, backend_task, test_task, preview_task],
        process=Process.hierarchical,
        manager_llm=crewai_llm,
        verbose=2,
        memory=True,
        cache=True,
        share_crew=False
    )
    
    emit_callback("crew_started", {"session_id": session_id, "message": "Crew initialized and running..."})
    
    return crew
