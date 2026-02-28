# Hyper-Symbiosis AI System

Multi-agent AI system with unified dashboard interface.

## Quick Start

1. Copy `.env.example` to `.env` and configure
2. Start n8n: `docker-compose up -d`
3. Install Python deps: `uv sync`
4. Install Node deps: `npm install`
5. Start orchestrator: `uv run uvicorn src.api.main:app --reload`
6. Start dashboard: `npm run dev`

## Architecture

- **Orchestrator (FastAPI)**: Routes tasks to agents
- **LangGraph Agents**: Python-based AI agents
- **n8n**: External integrations
- **Dashboard (Next.js)**: Unified UI
