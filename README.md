# Dockerized TODO App

A full-stack TODO application using React, Go, and PostgreSQL, managed with Docker Compose.

## 🚀 Getting Started

### Prerequisites
- Docker & Docker Compose

### Start the Application
```bash
docker compose up --build
```
- **Frontend**: [http://localhost:3100](http://localhost:3100)
- **Backend API**: [http://localhost:18080](http://localhost:18080)
- **Database**: Port 15432 (externally) / 5432 (internal)

### Stop the Application
```bash
docker compose down
```
To remove volumes (reset DB):
```bash
docker compose down -v
```

## 🏗 Architecture
- **Frontend**: React + Vite (TypeScript), served on port 3100.
- **Backend**: Go (Standard Lib), served on port 18080.
- **Database**: PostgreSQL 15, data persisted in `db_data` volume.

## 🛠 Development
- **Backend**: Located in `backend/`. 
  - `make migrate` (optional, auto-migration is enabled on startup).
- **Frontend**: Located in `frontend/`.
  - Connects to backend via `VITE_API_BASE_URL`.

## 📝 Features
- CRUD Operations for Todos.
- Real-time updates (persistence).
- Responsive UI.
