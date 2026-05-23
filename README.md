# Multi-Agent AI Research Assistant

An autonomous SaaS research platform where multiple AI agents collaborate to perform deep research, scrape the web, fact-check statements, generate interactive charts, and compile publication-grade PDF/Markdown reports.

---

## System Architecture

```mermaid
graph TD
    User([User Query]) -->|1. REST /start| FastAPI[FastAPI Backend]
    FastAPI -->|2. Spawn Worker| BGTask[Background Runner]
    BGTask -->|3. Compile State| LangGraph[LangGraph Swarm]
    
    subgraph Agent Swarm
        LangGraph --> Node1[Research Agent]
        Node1 -->|Tavily API Search / Scraping| Node2[Summarizer Agent]
        Node2 -->|OpenAI GPT-4o Insights| Node3[Fact Checker Agent]
        Node3 -->|Validate Claims against Citations| Node4[Visualization Agent]
        Node4 -->|Format Recharts Datasets| Node5[Report Generator Agent]
        Node5 -->|Aggregate PDF & Markdown| StateEnd([Graph End])
    end
    
    BGTask -.->|4. Live WS Updates| Websocket[FastAPI WebSockets]
    Websocket -.->|5. Stream Logs & Status| Dashboard[Next.js 15 Client]
    
    Node5 -->|Save Report & Citations| Database[(PostgreSQL / SQLite)]
    Database -->|Retrieve History & Exports| FastAPI
```

---

## Features

1. **Autonomous Agent Swarm (LangGraph)**: Stateful sequential graph executing:
   - **Research Agent**: Hits Tavily API, scrapes text, calculates domain credibility scores.
   - **Summarizer Agent**: Extracts key findings and numeric values.
   - **Fact Checker Agent**: Cross-references findings against snippets, flags contradictions, and calculates research confidence scores.
   - **Visualization Agent**: Generates line/bar/pie charts represented in structured JSON schemas.
   - **Report Generator Agent**: Builds structured Markdown and PDF reports using ReportLab.
2. **WebSocket Terminal Console**: Styled CLI console on the dashboard rendering live autoscrolling agent logs.
3. **Interactive Flowchart visualizer**: Shows active node highlighted in real-time.
4. **Data Workspace**: Tabs grouping compiled report, Recharts graphs, and clickable source reference citation blocks.
5. **Secure Authentication**: Password hashing using bcrypt, protected routes, and session mapping via JWT tokens.

---

## Directory Structure

```
multi-agent-research-assistant/
├── backend/
│   ├── app/
│   │   ├── agents/          # LangGraph agents definition and nodes
│   │   ├── routers/         # API routers (auth, research, agents)
│   │   ├── config.py        # Settings configuration
│   │   ├── database.py      # SQLAlchemy session manager
│   │   ├── models.py        # SQLAlchemy schema models
│   │   ├── schemas.py       # Pydantic schemas
│   │   ├── auth.py          # Hashing and JWT validation
│   │   └── main.py          # FastAPI application entrypoint & WS
│   ├── Dockerfile
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── app/             # Next.js App routes (Landing, Login, Dashboard)
│   │   ├── components/      # Sidebar, Terminal, Report, Visualizer UI
│   │   └── lib/             # API client services & typings
│   ├── Dockerfile
│   ├── tailwind.config.js
│   └── package.json
├── docker-compose.yml
└── README.md
```

---

## API Documentation

### Authentication Endpoints
- **POST `/api/auth/register`**: Registers a new user. Expects `{"email": "...", "password": "..."}`.
- **POST `/api/auth/login`**: Returns JWT access token. Expects `{"email": "...", "password": "..."}`.
- **GET `/api/auth/me`**: Returns currently logged-in user profile. Required: `Authorization: Bearer <Token>`.

### Research Orchestration Endpoints
- **POST `/api/research/start`**: Starts a background research task. Expects `{"query": "...", "depth": "fast" | "deep"}`.
- **GET `/api/research/sessions`**: Returns all previous user research sessions.
- **GET `/api/research/status/{id}`**: Returns current state and details of a session.
- **GET `/api/research/report/{id}`**: Returns compiled reports for a completed session.
- **GET `/api/research/export/{id}`**: Returns a downloadable PDF binary of the report.
- **GET `/api/agents/logs/{id}`**: Returns all logs collected by executing agents for this session.

### WebSocket Endpoint
- **WS `/ws/research/{id}`**: Connection endpoint for real-time log streaming.

---

## Installation & Local Startup

### Prerequisites
- Python 3.11+
- Node.js 18+

### Setup Environment Variables
Create `.env` file in `/backend` using `/backend/.env.example` as a template:
```bash
# Obtain search keys from https://tavily.com and OpenAI keys from https://platform.openai.com
TAVILY_API_KEY="your_tavily_key"
OPENAI_API_KEY="your_openai_key"
```
*(If keys are left blank, the backend automatically triggers high-fidelity domain scraper fallbacks to let you run, inspect, and evaluate the dashboard out-of-the-box!)*

### Running with Docker Compose (Recommended)
From the root project directory, run:
```bash
docker-compose up --build
```
This automatically boots up the PostgreSQL DB, executes migrations, starts the FastAPI API server on `http://localhost:8000`, and runs the Next.js 15 client dashboard on `http://localhost:3000`.

### Running Locally without Docker

#### 1. Start the Backend
```bash
cd backend
python -m venv venv
# Windows cmd: venv\Scripts\activate | bash: source venv/bin/activate
pip install -r requirements.txt
# Starts FastAPI server
uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
```

#### 2. Start the Frontend
```bash
cd frontend
# Install dependencies, bypassing legacy version issues for React 19 rc
npm install --legacy-peer-deps
# Starts Next.js development server
npm run dev
```
Open `http://localhost:3000` in your web browser.

---

## Deployment Guide

### Frontend (Vercel)
1. Fork/Push this repository to your GitHub.
2. Link your repository in Vercel.
3. Configure the Root Directory to `frontend`.
4. Set Environment Variables:
   - `NEXT_PUBLIC_BACKEND_URL`: URL of your deployed backend.
   - `NEXT_PUBLIC_WS_URL`: WebSocket URL of your backend (e.g. `wss://backend.railway.app`).
5. Click Deploy.

### Backend (Railway / Render)
1. Link your repository in Railway/Render.
2. Configure the Root Directory to `backend` or build settings:
   - Build Command: `pip install -r requirements.txt`
   - Start Command: `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
3. Provision a PostgreSQL Database add-on.
4. Set Environment Variables:
   - `DATABASE_URL`: Bind the Database connection URL.
   - `SECRET_KEY`: Set a custom hex signature.
   - `TAVILY_API_KEY` & `OPENAI_API_KEY`: Set credentials.
5. Deploy.
