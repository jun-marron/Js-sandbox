# Dockerized TODO App with AI Agent

A full-stack TODO application using React, Go, and PostgreSQL, featuring an **embedded AI Agent** for context-aware assistance.

## 🚀 Getting Started

### Prerequisites
- Docker & Docker Compose

### Start the Application
```bash
docker compose up --build
```
- **Frontend**: [http://localhost:3100](http://localhost:3100)
- **Backend API**: [http://localhost:18080](http://localhost:18080)

### Stop the Application
```bash
docker compose down
```

## 🤖 AI Agent Features
This application includes an "Atlas-like" persistent AI sidebar.

- **Context Awareness**: The AI knows which page you are on (List, Create, Edit) and the content of that page.
- **Visual Action Execution**: 
  - Instead of silent changes, the Agent **navigates** to the appropriate page.
  - **Auto-fills** forms with "ghost typing" visualization.
  - **Auto-saves** changes and guides you to the result.
- **Interactive Sidebar**: Chat with the agent to "Summarize this page" or "Create a task".
- **Mock Mode**: Works without an expensive LLM API key for testing (responds to keywords like "作成", "要約").

## 🏗 Architecture
- **Frontend**: React + Vite (TypeScript)
  - `src/components/AgentSidebar.tsx`: Core Agent Logic & UI
  - `src/hooks/useAgent.ts`: API Connector
  - `src/contexts/PageContext.tsx`: Context Provider
- **Backend**: Go (Standard Lib)
  - `internal/handler/agent_handler.go`: Agent Endpoint & Mock Logic
- **Database**: PostgreSQL 15

## 📝 Usage
1. Open the app.
2. Type `新しいタスクを作って` (Create new task) in the sidebar.
3. Approve the proposed action.
4. Watch the Agent navigate, fill the form, and save the task automatically!
