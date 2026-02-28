# Hyper-Symbiosis AI System

Multi-agent AI system with unified dashboard that visualizes agents as "office employees" — each with specific roles for code writing, design, and automation.

![Architecture](docs/architecture.png)

## Features

- 🤖 **Multi-Agent System**: Specialized agents for development, design, and analysis
- 🎨 **Visual Dashboard**: Real-time agent status and task execution UI
- 🔌 **Integration Ready**: n8n for external service integrations
- 🔄 **Real-time Updates**: WebSocket for live agent status
- 🎯 **Claude-Powered**: Uses Claude Opus/Sonnet/Haiku models
- 🐳 **Docker Support**: n8n runs in isolated container

## Quick Start

### Prerequisites

- Python 3.11+
- Node.js 18+
- Docker & Docker Compose
- Anthropic API key

### Installation

```bash
# Clone the repository
git clone <repo-url>
cd hyper-symbiosis

# Run setup script
./scripts/setup.sh

# Edit .env and add your ANTHROPIC_API_KEY
nano .env
```

### Running

**Option 1: Development mode (both servers)**
```bash
./scripts/dev.sh
```

**Option 2: Manual start**
```bash
# Terminal 1: Start API
uv run uvicorn src.api.main:app --reload

# Terminal 2: Start Dashboard
npm run dev

# Terminal 3: n8n (already started by setup)
docker-compose up -d
```

**Access:**
- Dashboard: http://localhost:3000
- API: http://localhost:8000
- API Docs: http://localhost:8000/docs
- n8n: http://localhost:5678

## Usage

### Via Dashboard

1. Open http://localhost:3000
2. Click "New Task"
3. Select agent type (Developer or Designer)
4. Describe your task
5. Click "Execute Task"

### Via API

```bash
# List agents
curl http://localhost:8000/agents

# Execute task
curl -X POST http://localhost:8000/tasks/execute \
  -H "Content-Type: "application/json" \
  -d '{
    "task": "Write a Python hello world function",
    "agentType": "developer"
  }'
```

### Via WebSocket

```javascript
const ws = new WebSocket('ws://localhost:8000/ws/agents');

ws.onmessage = (event) => {
  const data = JSON.parse(event.data);
  if (data.type === 'agents_update') {
    console.log('Agents:', data.agents);
  }
};
```

## Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                     UNIFIED DASHBOARD (Next.js)                  │
│  Agent Cards: Developer │ Designer │ Analyst │ Manager           │
└─────────────────────────────────────────────────────────────────┘
                              ↓
    ┌─────────────────────────────────────────────────────┐
    │           API GATEWAY / ORCHESTRATOR (FastAPI)      │
    └─────────────────────────────────────────────────────┘
           ↓                            ↓
    ┌──────────────┐          ┌────────────────┐
    │  LangGraph   │ ←→      │     n8n        │
    │  (agents)    │          │  (integrations)│
    └──────────────┘          └────────────────┘
           ↓
    ┌────────────────────────────────────────────┐
    │         Claude API (Opus/Sonnet/Haiku)     │
    └────────────────────────────────────────────┘
```

## Agents

### Developer Agent
- **Role**: Software development
- **Model**: Claude Opus (default)
- **Capabilities**: code, debug, test, refactor, review

### Designer Agent
- **Role**: UI/UX design
- **Model**: Claude Opus (default)
- **Capabilities**: ui-design, html, css, figma-integration, prototyping

### Analyst Agent
- **Role**: Data analysis
- **Model**: Claude Sonnet (default)
- **Capabilities**: data-analysis, reporting, sheets, sql

### Manager Agent
- **Role**: Coordination
- **Model**: Claude Sonnet (default)
- **Capabilities**: coordination, scheduling, notification

## Configuration

Environment variables in `.env`:

```bash
# Claude API (required)
ANTHROPIC_API_KEY=your_key_here

# FastAPI
FASTAPI_PORT=8000
FASTAPI_HOST=0.0.0.0

# Next.js
NEXT_PUBLIC_API_URL=http://localhost:8000

# n8n
N8N_WEBHOOK_URL=http://localhost:5678/webhook
```

## Testing

```bash
# Run all tests
pytest

# Run specific test file
pytest tests/test_agents.py -v

# Run with coverage
pytest --cov=src tests/
```

## Development

```bash
# Format code
black src/
ruff check src/

# Type checking
mypy src/
```

## Troubleshooting

**n8n not accessible:**
```bash
docker-compose ps
docker-compose logs n8n
docker-compose restart n8n
```

**API connection errors:**
- Verify API is running: `curl http://localhost:8000/health`
- Check CORS settings in `src/api/main.py`
- Verify `NEXT_PUBLIC_API_URL` in `.env`

**Agent errors:**
- Check `ANTHROPIC_API_KEY` is valid
- Verify API quota at https://console.anthropic.com
- Check agent logs in API server output

## License

MIT

## Contributing

Contributions welcome! Please read our contributing guidelines.
