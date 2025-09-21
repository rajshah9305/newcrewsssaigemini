# NEWCREWSS - Multi-Agent AI Code Generator

Transform your ideas into production-ready applications with our advanced AI agents. From concept to deployment in minutes.

## Overview

NEWCREWSS is a full-stack application that leverages multi-agent AI systems to automatically generate complete web applications from natural language requirements. It uses CrewAI to orchestrate specialized agents that work together to design, implement, test, and preview a fully functional application.

## How It Works

1. **Requirements Input** - Users describe their application needs through a detailed form
2. **AI Parsing** - Google's Gemini API analyzes the requirements and structures them
3. **Multi-Agent Workflow** - Six specialized AI agents work together to build the application:
   - Requirements Analyzer: Refines and validates the parsed requirements
   - System Architect: Designs the system architecture and file structure
   - Frontend Engineer: Generates React components with TypeScript and Tailwind CSS
   - Backend Engineer: Creates FastAPI endpoints with SQLAlchemy models
   - Integration Tester: Tests and validates the generated code
   - Preview Generator: Bundles the application for live preview
4. **Real-time Visualization** - Users can watch the agents work and see code generation in real-time
5. **Live Preview** - Once generated, applications can be previewed directly in the browser
6. **Export** - Download the complete application as a ZIP file for local development

## Technologies Used

### Frontend
- React with TypeScript
- Vite for build tooling
- Tailwind CSS for styling
- Socket.IO for real-time communication

### Backend
- FastAPI for API development
- CrewAI for multi-agent orchestration
- Google Gemini for AI processing
- SQLAlchemy for database models
- Python for server-side logic

## Project Structure

```
.
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── AgentWorkflow.tsx
│   │   │   ├── AppPreview.tsx
│   │   │   ├── CodeViewer.tsx
│   │   │   ├── HeroSection.tsx
│   │   │   └── InputForm.tsx
│   │   ├── App.tsx
│   │   ├── main.tsx
│   │   └── types.ts
│   ├── package.json
│   ├── tailwind.config.js
│   └── vite.config.ts
├── backend/
│   ├── agents.py
│   ├── app.py
│   └── requirements.txt
├── README.md
├── LICENSE
└── .gitignore
```

## Quick Start

1. Clone the repository:
   ```bash
   git clone <repository-url>
   ```

2. Set up the backend:
   ```bash
   cd backend
   pip install -r requirements.txt
   cp .env.example .env  # Create your .env file with proper API keys
   python app.py
   ```

3. Set up the frontend:
   ```bash
   cd frontend
   npm install
   npm run dev
   ```

4. Visit `http://localhost:5173` to access the application

## Configuration

### Backend Environment Variables

Create a `.env` file in the backend directory with the following variables:

```
GEMINI_API_KEY=your_gemini_api_key
GOOGLE_API_KEY=your_google_api_key
```

You can get your Gemini API key from [Google AI Studio](https://aistudio.google.com/).

## Development

### Frontend Development

The frontend uses React with TypeScript and Tailwind CSS. Key components include:

- `App.tsx` - Main application component orchestrating UI elements
- `InputForm.tsx` - Requirements input form with multiple fields
- `AgentWorkflow.tsx` - Visual representation of the AI agent workflow
- `CodeViewer.tsx` - Component for viewing generated code files
- `AppPreview.tsx` - Live preview of generated applications

To run the frontend in development mode:
```bash
cd frontend
npm run dev
```

### Backend Development

The backend uses FastAPI with CrewAI for multi-agent orchestration. Key files include:

- `app.py` - Main FastAPI application with SocketIO integration
- `agents.py` - CrewAI agent definitions and workflow orchestration

To run the backend:
```bash
cd backend
python app.py
```

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.