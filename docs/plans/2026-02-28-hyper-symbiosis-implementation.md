# Hyper-Symbiosis AI System Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Build a multi-agent AI system with unified dashboard that visualizes agents as "office employees" for code writing, design, and automation tasks.

**Architecture:** Hybrid Python (LangGraph/FastAPI) + Node.js (n8n) + Next.js dashboard. Local core with cloud AI APIs. Orchestrator routes tasks to specialized agents via LangGraph; n8n handles external integrations.

**Tech Stack:** Python 3.11+, FastAPI, LangGraph, LangChain, n8n, Next.js 15, TypeScript, WebSocket, Claude API

---

## Phase 1: Project Setup

### Task 1: Create project structure

**Files:**
- Create: `pyproject.toml`
- Create: `package.json`
- Create: `docker-compose.yml`
- Create: `.env.example`
- Create: `README.md`

**Step 1: Create pyproject.toml**

```bash
cat > pyproject.toml << 'EOF'
[project]
name = "hyper-symbiosis"
version = "0.1.0"
description = "Multi-agent AI system with unified dashboard"
requires-python = ">=3.11"
dependencies = [
    "fastapi>=0.115.0",
    "uvicorn>=0.32.0",
    "langgraph>=0.2.0",
    "langchain>=0.3.0",
    "langchain-anthropic>=0.3.0",
    "anthropic>=0.45.0",
    "python-dotenv>=1.0.0",
    "websockets>=14.0",
    "pydantic>=2.10.0",
    "httpx>=0.28.0",
]

[project.optional-dependencies]
dev = [
    "pytest>=8.0",
    "pytest-asyncio>=0.24",
    "black>=24.0",
    "ruff>=0.8",
]
EOF
```

**Step 2: Create package.json**

```bash
cat > package.json << 'EOF'
{
  "name": "hyper-symbiosis-dashboard",
  "version": "0.1.0",
  "private": true,
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "lint": "next lint"
  },
  "dependencies": {
    "next": "^15.1.0",
    "react": "^19.0.0",
    "react-dom": "^19.0.0",
    "@anthropic-ai/sdk": "^0.30.0"
  },
  "devDependencies": {
    "@types/node": "^22",
    "@types/react": "^19",
    "@types/react-dom": "^19",
    "typescript": "^5",
    "tailwindcss": "^3.4.0",
    "eslint": "^9"
  }
}
EOF
```

**Step 3: Create docker-compose.yml**

```bash
cat > docker-compose.yml << 'EOF'
services:
  n8n:
    image: docker.n8n.io/n8nio/n8n
    ports:
      - "5678:5678"
    environment:
      - N8N_BASIC_AUTH_ACTIVE=true
      - N8N_BASIC_AUTH_USER=admin
      - N8N_BASIC_AUTH_PASSWORD=changeme
    volumes:
      - n8n_data:/home/node/.n8n

volumes:
  n8n_data:
EOF
```

**Step 4: Create .env.example**

```bash
cat > .env.example << 'EOF'
# Claude API
ANTHROPIC_API_KEY=your_anthropic_api_key_here

# FastAPI
FASTAPI_PORT=8000
FASTAPI_HOST=0.0.0.0

# Next.js
NEXT_PUBLIC_API_URL=http://localhost:8000

# n8n
N8N_WEBHOOK_URL=http://localhost:5678/webhook
EOF
```

**Step 5: Create README.md**

```bash
cat > README.md << 'EOF'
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
EOF
```

**Step 6: Commit project structure**

```bash
git add pyproject.toml package.json docker-compose.yml .env.example README.md
git commit -m "feat: add project structure and configuration"
```

---

### Task 2: Set up Python environment

**Files:**
- Create: `src/`
- Create: `src/__init__.py`
- Create: `src/api/__init__.py`
- Create: `tests/`
- Create: `tests/__init__.py`

**Step 1: Create directory structure**

```bash
mkdir -p src/api src/agents src/integrations tests
touch src/__init__.py src/api/__init__.py src/agents/__init__.py src/integrations/__init__.py
touch tests/__init__.py
```

**Step 2: Install dependencies**

```bash
pip install -e ".[dev]"
```

Expected: Installation completes without errors

**Step 3: Verify Python version**

```bash
python --version
```

Expected: `Python 3.11` or higher

**Step 4: Commit**

```bash
git add src/ tests/
git commit -m "feat: add Python directory structure"
```

---

### Task 3: Set up Next.js dashboard

**Files:**
- Create: `next.config.ts`
- Create: `tsconfig.json`
- Create: `tailwind.config.ts`
- Create: `app/`
- Create: `app/page.tsx`
- Create: `app/layout.tsx`

**Step 1: Initialize Next.js**

```bash
npx create-next-app@latest dashboard --typescript --tailwind --app --no-src-dir --import-alias "@/*"
```

Interactive prompts: `yes` to TypeScript, Tailwind, App Router

**Step 2: Move files to project root**

```bash
mv dashboard/* .
mv/dashboard/.* . 2>/dev/null || true
rmdir dashboard
```

**Step 3: Update next.config.ts**

```bash
cat > next.config.ts << 'EOF'
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  webpack: (config) => {
    config.externals.push({
      'utf-8-validate': 'commonjs utf-8-validate',
      'bufferutil': 'commonjs bufferutil',
    });
    return config;
  },
};

export default nextConfig;
EOF
```

**Step 4: Create types**

```bash
mkdir -p types
cat > types/agent.ts << 'EOF'
export type AgentRole = 'developer' | 'designer' | 'analyst' | 'manager';

export type AgentStatus = 'idle' | 'working' | 'error';

export type AgentModel = 'claude-opus' | 'claude-sonnet' | 'claude-haiku' | 'gpt-4' | 'local';

export interface Agent {
  id: string;
  name: string;
  role: AgentRole;
  status: AgentStatus;
  currentTask?: string;
  model: AgentModel;
  capabilities: string[];
}

export interface Task {
  id: string;
  type: 'code' | 'design' | 'analysis' | 'automation';
  assignedTo: string;
  status: 'pending' | 'in-progress' | 'completed' | 'failed';
  description: string;
}
EOF
```

**Step 5: Commit**

```bash
git add next.config.ts tsconfig.json tailwind.config.ts types/ app/
git commit -m "feat: add Next.js dashboard structure"
```

---

## Phase 2: Orchestrator API

### Task 4: Create FastAPI base application

**Files:**
- Create: `src/api/main.py`
- Create: `src/api/config.py`

**Step 1: Write failing test for config**

```bash
cat > tests/test_config.py << 'EOF'
import os
from src.api.config import settings

def test_settings_load():
    assert settings.anthropic_api_key == "test_key"
    assert settings.fastapi_port == 8000
EOF
```

**Step 2: Run test to verify it fails**

```bash
pytest tests/test_config.py -v
```

Expected: FAIL with "module 'src.api.config' not found" or similar

**Step 3: Create config module**

```bash
cat > src/api/config.py << 'EOF'
from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    anthropic_api_key: str
    fastapi_port: int = 8000
    fastapi_host: str = "0.0.0.0"

    class Config:
        env_file = ".env"

settings = Settings()
EOF
```

**Step 4: Update test to use env var**

```bash
cat > tests/test_config.py << 'EOF'
import os
os.environ["ANTHROPIC_API_KEY"] = "test_key"

from src.api.config import settings

def test_settings_load():
    assert settings.anthropic_api_key == "test_key"
    assert settings.fastapi_port == 8000
EOF
```

**Step 5: Run test to verify it passes**

```bash
pytest tests/test_config.py -v
```

Expected: PASS

**Step 6: Create main FastAPI app**

```bash
cat > src/api/main.py << 'EOF'
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from src.api.config import settings

app = FastAPI(title="Hyper-Symbiosis Orchestrator")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/health")
async def health_check():
    return {"status": "healthy"}
EOF
```

**Step 7: Test health endpoint**

```bash
curl http://localhost:8000/health
```

Expected: `{"status":"healthy"}` (after starting server)

**Step 8: Commit**

```bash
git add src/api/config.py src/api/main.py tests/test_config.py
git commit -m "feat: add FastAPI base application with config"
```

---

### Task 5: Create agent models and schemas

**Files:**
- Create: `src/api/schemas.py`
- Create: `tests/test_schemas.py`

**Step 1: Write failing test for schemas**

```bash
cat > tests/test_schemas.py << 'EOF'
from pydantic import ValidationError
from src.api.schemas import Agent, AgentCreate

def test_agent_schema():
    agent = Agent(
        id="test-1",
        name="TestAgent",
        role="developer",
        status="idle",
        model="claude-opus"
    )
    assert agent.id == "test-1"
    assert agent.role == "developer"

def test_agent_create_schema():
    agent_data = AgentCreate(
        name="NewAgent",
        role="designer",
        model="claude-sonnet"
    )
    assert agent_data.name == "NewAgent"

def test_invalid_role():
    try:
        Agent(
            id="test-1",
            name="Test",
            role="invalid_role",
            status="idle",
            model="claude-opus"
        )
        assert False, "Should have raised ValidationError"
    except ValidationError:
        pass
EOF
```

**Step 2: Run test to verify it fails**

```bash
pytest tests/test_schemas.py -v
```

Expected: FAIL with "module 'src.api.schemas' not found"

**Step 3: Create schemas module**

```bash
cat > src/api/schemas.py << 'EOF'
from pydantic import BaseModel, Field
from enum import Enum
from typing import Optional, List

class AgentRole(str, Enum):
    DEVELOPER = "developer"
    DESIGNER = "designer"
    ANALYST = "analyst"
    MANAGER = "manager"

class AgentStatus(str, Enum):
    IDLE = "idle"
    WORKING = "working"
    ERROR = "error"

class AgentModel(str, Enum):
    CLAUDE_OPUS = "claude-opus"
    CLAUDE_SONNET = "claude-sonnet"
    CLAUDE_HAIKU = "claude-haiku"
    GPT_4 = "gpt-4"
    LOCAL = "local"

class AgentBase(BaseModel):
    name: str
    role: AgentRole
    model: AgentModel
    capabilities: List[str] = []

class AgentCreate(AgentBase):
    pass

class Agent(AgentBase):
    id: str
    status: AgentStatus = AgentStatus.IDLE
    currentTask: Optional[str] = None

    class Config:
        json_schema_extra = {
            "example": {
                "id": "dev-1",
                "name": "DevAgent",
                "role": "developer",
                "status": "idle",
                "model": "claude-opus",
                "capabilities": ["code", "debug", "test"]
            }
        }
EOF
```

**Step 4: Run tests to verify they pass**

```bash
pytest tests/test_schemas.py -v
```

Expected: All PASS

**Step 5: Commit**

```bash
git add src/api/schemas.py tests/test_schemas.py
git commit -m "feat: add agent schemas with validation"
```

---

### Task 6: Create in-memory agent store

**Files:**
- Create: `src/api/store.py`
- Create: `tests/test_store.py`

**Step 1: Write failing tests for store**

```bash
cat > tests/test_store.py << 'EOF'
from src.api.store import AgentStore
from src.api.schemas import AgentCreate, AgentRole

def test_create_agent():
    store = AgentStore()
    agent = store.create(AgentCreate(
        name="TestAgent",
        role=AgentRole.DEVELOPER,
        model="claude-opus"
    ))
    assert agent.id is not None
    assert agent.name == "TestAgent"
    assert agent.status == "idle"

def test_get_agent():
    store = AgentStore()
    created = store.create(AgentCreate(
        name="TestAgent",
        role=AgentRole.DEVELOPER,
        model="claude-opus"
    ))
    retrieved = store.get(created.id)
    assert retrieved.id == created.id

def test_list_agents():
    store = AgentStore()
    store.create(AgentCreate(name="A1", role=AgentRole.DEVELOPER, model="claude-opus"))
    store.create(AgentCreate(name="A2", role=AgentRole.DESIGNER, model="claude-sonnet"))
    agents = store.list()
    assert len(agents) == 2

def test_update_agent_status():
    store = AgentStore()
    agent = store.create(AgentCreate(
        name="TestAgent",
        role=AgentRole.DEVELOPER,
        model="claude-opus"
    ))
    updated = store.update_status(agent.id, "working")
    assert updated.status == "working"

def test_delete_agent():
    store = AgentStore()
    agent = store.create(AgentCreate(
        name="TestAgent",
        role=AgentRole.DEVELOPER,
        model="claude-opus"
    ))
    store.delete(agent.id)
    assert store.get(agent.id) is None
EOF
```

**Step 2: Run tests to verify they fail**

```bash
pytest tests/test_store.py -v
```

Expected: FAIL with "module 'src.api.store' not found"

**Step 3: Create store module**

```bash
cat > src/api/store.py << 'EOF'
from typing import Optional, List
from uuid import uuid4
from src.api.schemas import Agent, AgentCreate, AgentStatus

class AgentStore:
    def __init__(self):
        self._agents: dict[str, Agent] = {}
        self._initialize_default_agents()

    def _initialize_default_agents(self):
        """Initialize default agents."""
        defaults = [
            {
                "name": "DevAgent",
                "role": "developer",
                "model": "claude-opus",
                "capabilities": ["code", "debug", "test", "refactor"]
            },
            {
                "name": "DesignAgent",
                "role": "designer",
                "model": "claude-opus",
                "capabilities": ["ui-design", "html", "css", "figma-integration"]
            },
            {
                "name": "AnalystAgent",
                "role": "analyst",
                "model": "claude-sonnet",
                "capabilities": ["data-analysis", "reporting", "sheets", "sql"]
            },
            {
                "name": "ManagerAgent",
                "role": "manager",
                "model": "claude-sonnet",
                "capabilities": ["coordination", "scheduling", "notification"]
            }
        ]

        for default in defaults:
            self.create(AgentCreate(**default))

    def create(self, data: AgentCreate) -> Agent:
        agent_id = str(uuid4())
        agent = Agent(
            id=agent_id,
            **data.model_dump(),
            status=AgentStatus.IDLE
        )
        self._agents[agent_id] = agent
        return agent

    def get(self, agent_id: str) -> Optional[Agent]:
        return self._agents.get(agent_id)

    def list(self) -> List[Agent]:
        return list(self._agents.values())

    def update_status(self, agent_id: str, status: str) -> Optional[Agent]:
        agent = self._agents.get(agent_id)
        if agent:
            agent.status = AgentStatus(status)
            return agent
        return None

    def update_task(self, agent_id: str, task: Optional[str]) -> Optional[Agent]:
        agent = self._agents.get(agent_id)
        if agent:
            agent.currentTask = task
            return agent
        return None

    def delete(self, agent_id: str) -> bool:
        if agent_id in self._agents:
            del self._agents[agent_id]
            return True
        return False

# Global store instance
store = AgentStore()
EOF
```

**Step 4: Run tests to verify they pass**

```bash
pytest tests/test_store.py -v
```

Expected: All PASS

**Step 5: Commit**

```bash
git add src/api/store.py tests/test_store.py
git commit -m "feat: add in-memory agent store with default agents"
```

---

### Task 7: Add agent endpoints to API

**Files:**
- Modify: `src/api/main.py`
- Create: `tests/test_api_endpoints.py`

**Step 1: Write failing tests for endpoints**

```bash
cat > tests/test_api_endpoints.py << 'EOF'
import pytest
from fastapi.testclient import TestClient
from src.api.main import app

client = TestClient(app)

def test_list_agents():
    response = client.get("/agents")
    assert response.status_code == 200
    data = response.json()
    assert "agents" in data
    assert len(data["agents"]) >= 4  # Default agents

def test_get_agent():
    # First list to get an ID
    agents = client.get("/agents").json()["agents"]
    agent_id = agents[0]["id"]

    response = client.get(f"/agents/{agent_id}")
    assert response.status_code == 200
    data = response.json()
    assert data["id"] == agent_id

def test_create_agent():
    response = client.post(
        "/agents",
        json={
            "name": "CustomAgent",
            "role": "developer",
            "model": "claude-haiku"
        }
    )
    assert response.status_code == 201
    data = response.json()
    assert data["name"] == "CustomAgent"

def test_update_agent_status():
    agents = client.get("/agents").json()["agents"]
    agent_id = agents[0]["id"]

    response = client.patch(
        f"/agents/{agent_id}/status",
        json={"status": "working"}
    )
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "working"
EOF
```

**Step 2: Run tests to verify they fail**

```bash
pytest tests/test_api_endpoints.py -v
```

Expected: FAIL with 404 errors (endpoints not implemented)

**Step 3: Add endpoints to main.py**

```bash
cat > src/api/main.py << 'EOF'
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from typing import List
from src.api.config import settings
from src.api.schemas import Agent, AgentCreate, AgentStatus
from src.api.store import store

app = FastAPI(title="Hyper-Symbiosis Orchestrator")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/health")
async def health_check():
    return {"status": "healthy"}

@app.get("/agents", response_model=dict[str, List[Agent]])
async def list_agents():
    """List all agents."""
    return {"agents": store.list()}

@app.get("/agents/{agent_id}", response_model=Agent)
async def get_agent(agent_id: str):
    """Get agent by ID."""
    agent = store.get(agent_id)
    if not agent:
        raise HTTPException(status_code=404, detail="Agent not found")
    return agent

@app.post("/agents", response_model=Agent, status_code=201)
async def create_agent(data: AgentCreate):
    """Create new agent."""
    return store.create(data)

@app.patch("/agents/{agent_id}/status", response_model=Agent)
async def update_agent_status(agent_id: str, status: str):
    """Update agent status."""
    agent = store.update_status(agent_id, status)
    if not agent:
        raise HTTPException(status_code=404, detail="Agent not found")
    return agent

@app.delete("/agents/{agent_id}")
async def delete_agent(agent_id: str):
    """Delete agent."""
    success = store.delete(agent_id)
    if not success:
        raise HTTPException(status_code=404, detail="Agent not found")
    return {"message": "Agent deleted"}
EOF
```

**Step 4: Run tests to verify they pass**

```bash
pytest tests/test_api_endpoints.py -v
```

Expected: All PASS

**Step 5: Commit**

```bash
git add src/api/main.py tests/test_api_endpoints.py
git commit -m "feat: add agent CRUD endpoints"
```

---

## Phase 3: LangGraph Agents

### Task 8: Set up LangGraph dependencies

**Files:**
- Modify: `pyproject.toml`
- Create: `src/agents/graph.py`

**Step 1: Update dependencies**

```bash
cat > pyproject.toml << 'EOF'
[project]
name = "hyper-symbiosis"
version = "0.1.0"
description = "Multi-agent AI system with unified dashboard"
requires-python = ">=3.11"
dependencies = [
    "fastapi>=0.115.0",
    "uvicorn>=0.32.0",
    "langgraph>=0.2.0",
    "langchain>=0.3.0",
    "langchain-anthropic>=0.3.0",
    "anthropic>=0.45.0",
    "python-dotenv>=1.0.0",
    "websockets>=14.0",
    "pydantic>=2.10.0",
    "pydantic-settings>=2.0",
    "httpx>=0.28.0",
]

[project.optional-dependencies]
dev = [
    "pytest>=8.0",
    "pytest-asyncio>=0.24",
    "black>=24.0",
    "ruff>=0.8",
    "httpx>=0.28.0",
]

[tool.black]
line-length = 100

[tool.ruff]
line-length = 100
EOF
```

**Step 2: Install updated dependencies**

```bash
pip install -e ".[dev]"
```

**Step 3: Create LangGraph configuration**

```bash
cat > src/agents/config.py << 'EOF'
from langchain_anthropic import ChatAnthropic
from src.api.config import settings

def get_llm(model_name: str = "claude-opus-4-6"):
    """Get LLM instance by model name."""
    model_mapping = {
        "claude-opus": "claude-opus-4-6",
        "claude-sonnet": "claude-sonnet-4-6",
        "claude-haiku": "claude-haiku-4-6"
    }

    model = model_mapping.get(model_name, model_name)

    return ChatAnthropic(
        model=model,
        api_key=settings.anthropic_api_key
    )
EOF
```

**Step 4: Commit**

```bash
git add pyproject.toml src/agents/config.py
git commit -m "feat: add LangGraph dependencies and LLM config"
```

---

### Task 9: Create base agent class

**Files:**
- Create: `src/agents/base.py`
- Create: `tests/test_agents.py`

**Step 1: Write failing test**

```bash
cat > tests/test_agents.py << 'EOF'
from src.agents.base import BaseAgent, AgentInput
from src.api.schemas import AgentRole

def test_base_agent_creation():
    agent = BaseAgent(
        name="TestAgent",
        role=AgentRole.DEVELOPER,
        model="claude-opus"
    )
    assert agent.name == "TestAgent"
    assert agent.role == AgentRole.DEVELOPER

def test_base_agent_execute():
    agent = BaseAgent(
        name="TestAgent",
        role=AgentRole.DEVELOPER,
        model="claude-opus"
    )
    # This will need LLM mocking later
    # For now just test structure
    assert hasattr(agent, 'execute')
EOF
```

**Step 2: Run test to verify it fails**

```bash
pytest tests/test_agents.py::test_base_agent_creation -v
```

Expected: FAIL with module not found

**Step 3: Create base agent**

```bash
cat > src/agents/base.py << 'EOF'
from abc import ABC, abstractmethod
from typing import Optional, Any
from pydantic import BaseModel
from src.api.schemas import AgentRole

class AgentInput(BaseModel):
    task: str
    context: Optional[dict[str, Any]] = None

class AgentResult(BaseModel):
    output: str
    metadata: dict[str, Any] = {}

class BaseAgent(ABC):
    def __init__(
        self,
        name: str,
        role: AgentRole,
        model: str,
        capabilities: list[str] = []
    ):
        self.name = name
        self.role = role
        self.model = model
        self.capabilities = capabilities

    @abstractmethod
    async def execute(self, input: AgentInput) -> AgentResult:
        """Execute agent task."""
        pass

    def can_handle(self, task: str) -> bool:
        """Check if agent can handle task based on capabilities."""
        return True  # Simple for now, can be enhanced
EOF
```

**Step 4: Run tests to verify they pass**

```bash
pytest tests/test_agents.py -v
```

Expected: PASS

**Step 5: Commit**

```bash
git add src/agents/base.py tests/test_agents.py
git commit -m "feat: add base agent class"
```

---

### Task 10: Create Developer Agent

**Files:**
- Create: `src/agents/developer.py`
- Modify: `tests/test_agents.py`

**Step 1: Write failing test**

```bash
cat >> tests/test_agents.py << 'EOF'

import pytest
from src.agents.developer import DeveloperAgent
from src.agents.base import AgentInput

@pytest.mark.asyncio
async def test_developer_agent_responds():
    agent = DeveloperAgent(model="claude-haiku")
    result = await agent.execute(AgentInput(task="Write a hello world function"))
    assert result.output
    assert "hello" in result.output.lower() or "world" in result.output.lower()
EOF
```

**Step 2: Run test to verify it fails**

```bash
pytest tests/test_agents.py::test_developer_agent_responds -v
```

Expected: FAIL with module not found

**Step 3: Create Developer Agent**

```bash
cat > src/agents/developer.py << 'EOF'
from langchain.prompts import ChatPromptTemplate
from src.agents.base import BaseAgent, AgentInput, AgentResult
from src.agents.config import get_llm

class DeveloperAgent(BaseAgent):
    def __init__(self, model: str = "claude-opus"):
        super().__init__(
            name="DevAgent",
            role="developer",
            model=model,
            capabilities=["code", "debug", "test", "refactor", "review"]
        )
        self.llm = get_llm(model)
        self.prompt = ChatPromptTemplate.from_messages([
            ("system", """You are an expert software developer agent.
You write clean, efficient, well-documented code.
When given a task, provide working code with explanations."""),
            ("user", "{task}")
        ])
        self.chain = self.prompt | self.llm

    async def execute(self, input: AgentInput) -> AgentResult:
        response = await self.chain.ainvoke({"task": input.task})
        output = response.content

        return AgentResult(
            output=output,
            metadata={
                "agent": self.name,
                "model": self.model,
                "task": input.task
            }
        )
EOF
```

**Step 4: Run test to verify it passes**

```bash
pytest tests/test_agents.py::test_developer_agent_responds -v
```

Expected: PASS (requires valid ANTHROPIC_API_KEY)

**Step 5: Commit**

```bash
git add src/agents/developer.py tests/test_agents.py
git commit -m "feat: add Developer Agent with LangChain"
```

---

### Task 11: Create Designer Agent

**Files:**
- Create: `src/agents/designer.py`
- Modify: `tests/test_agents.py`

**Step 1: Write failing test**

```bash
cat >> tests/test_agents.py << 'EOF'

@pytest.mark.asyncio
async def test_designer_agent_responds():
    agent = DesignerAgent(model="claude-haiku")
    result = await agent.execute(AgentInput(task="Design a blue button"))
    assert result.output
    assert any(word in result.output.lower() for word in ["button", "blue", "design", "style"])
EOF
```

**Step 2: Run test to verify it fails**

```bash
pytest tests/test_agents.py::test_designer_agent_responds -v
```

Expected: FAIL with module not found

**Step 3: Create Designer Agent**

```bash
cat > src/agents/designer.py << 'EOF'
from langchain.prompts import ChatPromptTemplate
from src.agents.base import BaseAgent, AgentInput, AgentResult
from src.agents.config import get_llm

class DesignerAgent(BaseAgent):
    def __init__(self, model: str = "claude-opus"):
        super().__init__(
            name="DesignAgent",
            role="designer",
            model=model,
            capabilities=["ui-design", "html", "css", "figma-integration", "prototyping"]
        )
        self.llm = get_llm(model)
        self.prompt = ChatPromptTemplate.from_messages([
            ("system", """You are an expert UI/UX designer agent.
You create beautiful, functional designs with clean code.
Provide HTML/CSS implementations with clear explanations."""),
            ("user", "{task}")
        ])
        self.chain = self.prompt | self.llm

    async def execute(self, input: AgentInput) -> AgentResult:
        response = await self.chain.ainvoke({"task": input.task})
        output = response.content

        return AgentResult(
            output=output,
            metadata={
                "agent": self.name,
                "model": self.model,
                "task": input.task
            }
        )
EOF
```

**Step 4: Run test to verify it passes**

```bash
pytest tests/test_agents.py::test_designer_agent_responds -v
```

Expected: PASS

**Step 5: Commit**

```bash
git add src/agents/designer.py tests/test_agents.py
git commit -m "feat: add Designer Agent"
```

---

### Task 12: Create Agent Orchestrator

**Files:**
- Create: `src/agents/orchestrator.py`
- Create: `tests/test_orchestrator.py`

**Step 1: Write failing tests**

```bash
cat > tests/test_orchestrator.py << 'EOF'
import pytest
from src.agents.orchestrator import AgentOrchestrator
from src.agents.base import AgentInput

@pytest.mark.asyncio
async def test_orchestrator_dispatches_to_developer():
    orchestrator = AgentOrchestrator()
    result = await orchestrator.execute(
        AgentInput(task="Write a Python function"),
        agent_type="developer"
    )
    assert result.output
    assert result.metadata["agent_type"] == "developer"

@pytest.mark.asyncio
async def test_orchestrator_dispatches_to_designer():
    orchestrator = AgentOrchestrator()
    result = await orchestrator.execute(
        AgentInput(task="Design a red button"),
        agent_type="designer"
    )
    assert result.output
    assert result.metadata["agent_type"] == "designer"
EOF
```

**Step 2: Run tests to verify they fail**

```bash
pytest tests/test_orchestrator.py -v
```

Expected: FAIL with module not found

**Step 3: Create Orchestrator**

```bash
cat > src/agents/orchestrator.py << 'EOF'
from src.agents.base import AgentInput, AgentResult
from src.agents.developer import DeveloperAgent
from src.agents.designer import DesignerAgent

class AgentOrchestrator:
    def __init__(self):
        self._agents = {
            "developer": DeveloperAgent(),
            "designer": DesignerAgent()
        }

    async def execute(
        self,
        input: AgentInput,
        agent_type: str
    ) -> AgentResult:
        """Execute task with specified agent."""
        agent = self._agents.get(agent_type)

        if not agent:
            return AgentResult(
                output=f"Unknown agent type: {agent_type}",
                metadata={"error": "agent_not_found"}
            )

        result = await agent.execute(input)
        result.metadata["agent_type"] = agent_type

        return result

    def available_agents(self) -> list[str]:
        """List available agent types."""
        return list(self._agents.keys())
EOF
```

**Step 4: Run tests to verify they pass**

```bash
pytest tests/test_orchestrator.py -v
```

Expected: All PASS

**Step 5: Commit**

```bash
git add src/agents/orchestrator.py tests/test_orchestrator.py
git commit -m "feat: add Agent Orchestrator for task routing"
```

---

### Task 13: Connect Orchestrator to API

**Files:**
- Modify: `src/api/main.py`
- Create: `tests/test_task_execution.py`

**Step 1: Write failing tests**

```bash
cat > tests/test_task_execution.py << 'EOF'
import pytest
from fastapi.testclient import TestClient
from src.api.main import app

client = TestClient(app)

@pytest.mark.asyncio
async def test_execute_task():
    response = client.post(
        "/tasks/execute",
        json={
            "task": "Write a hello world function in Python",
            "agentType": "developer"
        }
    )
    assert response.status_code == 200
    data = response.json()
    assert "output" in data
    assert "hello" in data["output"].lower() or "world" in data["output"].lower()
EOF
```

**Step 2: Run tests to verify they fail**

```bash
pytest tests/test_task_execution.py -v
```

Expected: FAIL with 404 (endpoint not exists)

**Step 3: Add task execution endpoint**

```bash
cat > src/api/main.py << 'EOF'
from fastapi import FastAPI, HTTPException, BackgroundTasks
from fastapi.middleware.cors import CORSMiddleware
from typing import List, Optional
from src.api.config import settings
from src.api.schemas import Agent, AgentCreate, AgentStatus
from src.api.store import store
from src.agents.orchestrator import AgentOrchestrator
from src.agents.base import AgentInput

app = FastAPI(title="Hyper-Symbiosis Orchestrator")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

orchestrator = AgentOrchestrator()

@app.get("/health")
async def health_check():
    return {"status": "healthy"}

@app.get("/agents", response_model=dict[str, List[Agent]])
async def list_agents():
    """List all agents."""
    return {"agents": store.list()}

@app.get("/agents/{agent_id}", response_model=Agent)
async def get_agent(agent_id: str):
    """Get agent by ID."""
    agent = store.get(agent_id)
    if not agent:
        raise HTTPException(status_code=404, detail="Agent not found")
    return agent

@app.post("/agents", response_model=Agent, status_code=201)
async def create_agent(data: AgentCreate):
    """Create new agent."""
    return store.create(data)

@app.patch("/agents/{agent_id}/status", response_model=Agent)
async def update_agent_status(agent_id: str, status: str):
    """Update agent status."""
    agent = store.update_status(agent_id, status)
    if not agent:
        raise HTTPException(status_code=404, detail="Agent not found")
    return agent

@app.delete("/agents/{agent_id}")
async def delete_agent(agent_id: str):
    """Delete agent."""
    success = store.delete(agent_id)
    if not success:
        raise HTTPException(status_code=404, detail="Agent not found")
    return {"message": "Agent deleted"}

class TaskRequest(BaseModel):
    task: str
    agentType: str
    context: Optional[dict] = None

@app.post("/tasks/execute")
async def execute_task(request: TaskRequest):
    """Execute task with specified agent."""
    try:
        result = await orchestrator.execute(
            AgentInput(task=request.task, context=request.context),
            agent_type=request.agentType
        )
        return {
            "output": result.output,
            "metadata": result.metadata
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
EOF
```

**Step 4: Fix imports (add BaseModel)**

```bash
sed -i '' 's/from src.api.store import store/from src.api.store import store\nfrom pydantic import BaseModel/' src/api/main.py
```

Actually, let me rewrite properly:

```bash
cat > src/api/main.py << 'EOF'
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from typing import List, Optional
from pydantic import BaseModel
from src.api.config import settings
from src.api.schemas import Agent, AgentCreate, AgentStatus
from src.api.store import store
from src.agents.orchestrator import AgentOrchestrator
from src.agents.base import AgentInput

app = FastAPI(title="Hyper-Symbiosis Orchestrator")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

orchestrator = AgentOrchestrator()

@app.get("/health")
async def health_check():
    return {"status": "healthy"}

@app.get("/agents", response_model=dict[str, List[Agent]])
async def list_agents():
    """List all agents."""
    return {"agents": store.list()}

@app.get("/agents/{agent_id}", response_model=Agent)
async def get_agent(agent_id: str):
    """Get agent by ID."""
    agent = store.get(agent_id)
    if not agent:
        raise HTTPException(status_code=404, detail="Agent not found")
    return agent

@app.post("/agents", response_model=Agent, status_code=201)
async def create_agent(data: AgentCreate):
    """Create new agent."""
    return store.create(data)

@app.patch("/agents/{agent_id}/status", response_model=Agent)
async def update_agent_status(agent_id: str, status: str):
    """Update agent status."""
    agent = store.update_status(agent_id, status)
    if not agent:
        raise HTTPException(status_code=404, detail="Agent not found")
    return agent

@app.delete("/agents/{agent_id}")
async def delete_agent(agent_id: str):
    """Delete agent."""
    success = store.delete(agent_id)
    if not success:
        raise HTTPException(status_code=404, detail="Agent not found")
    return {"message": "Agent deleted"}

class TaskRequest(BaseModel):
    task: str
    agentType: str
    context: Optional[dict] = None

@app.post("/tasks/execute")
async def execute_task(request: TaskRequest):
    """Execute task with specified agent."""
    try:
        result = await orchestrator.execute(
            AgentInput(task=request.task, context=request.context),
            agent_type=request.agentType
        )
        return {
            "output": result.output,
            "metadata": result.metadata
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
EOF
```

**Step 5: Run tests to verify they pass**

```bash
pytest tests/test_task_execution.py -v
```

Expected: PASS

**Step 6: Commit**

```bash
git add src/api/main.py tests/test_task_execution.py
git commit -m "feat: add task execution endpoint with agent integration"
```

---

## Phase 4: n8n Integration

### Task 14: Start n8n with Docker

**Files:**
- Modify: `docker-compose.yml`

**Step 1: Verify docker-compose.yml exists**

```bash
cat docker-compose.yml
```

Expected: Shows n8n service configuration

**Step 2: Start n8n**

```bash
docker-compose up -d
```

Expected: n8n container starts

**Step 3: Verify n8n is running**

```bash
curl -I http://localhost:5678
```

Expected: HTTP 200 response

**Step 4: Commit docker-compose (if not already committed)**

```bash
git add docker-compose.yml
git commit -m "chore: add n8n docker configuration" || echo "Already committed"
```

---

### Task 15: Create n8n integration module

**Files:**
- Create: `src/integrations/n8n.py`
- Create: `tests/test_n8n_integration.py`

**Step 1: Write failing tests**

```bash
cat > tests/test_n8n_integration.py << 'EOF'
from src.integrations.n8n import N8NWebhookClient

def test_n8n_client_creation():
    client = N8NWebhookClient()
    assert client.webhook_url == "http://localhost:5678/webhook"

def test_n8n_webhook_url_format():
    client = N8NWebhookClient(webhook_path="test-webhook")
    expected = "http://localhost:5678/webhook/test-webhook"
    assert client.webhook_url == expected
EOF
```

**Step 2: Run tests to verify they fail**

```bash
pytest tests/test_n8n_integration.py -v
```

Expected: FAIL with module not found

**Step 3: Create n8n integration**

```bash
cat > src/integrations/n8n.py << 'EOF'
import os
from typing import Any, Optional
import httpx

class N8NWebhookClient:
    def __init__(
        self,
        base_url: str = "http://localhost:5678",
        webhook_path: str = ""
    ):
        if webhook_path:
            self.webhook_url = f"{base_url}/webhook/{webhook_path}"
        else:
            self.webhook_url = f"{base_url}/webhook"
        self.client = httpx.AsyncClient(timeout=30.0)

    async def trigger(
        self,
        data: dict[str, Any],
        webhook_path: Optional[str] = None
    ) -> dict[str, Any]:
        """Trigger n8n webhook with data."""
        url = self.webhook_url
        if webhook_path:
            url = f"{self.client.base_url}/webhook/{webhook_path}"

        try:
            response = await self.client.post(url, json=data)
            response.raise_for_status()
            return response.json()
        except httpx.HTTPError as e:
            return {"error": str(e)}

    async def close(self):
        """Close HTTP client."""
        await self.client.aclose()
EOF
```

**Step 4: Run tests to verify they pass**

```bash
pytest tests/test_n8n_integration.py -v
```

Expected: PASS

**Step 5: Commit**

```bash
git add src/integrations/n8n.py tests/test_n8n_integration.py
git commit -m "feat: add n8n webhook client"
```

---

### Task 16: Add n8n trigger endpoint to API

**Files:**
- Modify: `src/api/main.py`
- Create: `tests/test_n8n_trigger.py`

**Step 1: Write failing test**

```bash
cat > tests/test_n8n_trigger.py << 'EOF'
import pytest
from fastapi.testclient import TestClient
from src.api.main import app

client = TestClient(app)

def test_trigger_n8n_workflow():
    response = client.post(
        "/integrations/n8n/trigger",
        json={
            "workflow": "test-workflow",
            "data": {"message": "test"}
        }
    )
    # Should return success even if n8n not configured
    assert response.status_code == 200
EOF
```

**Step 2: Run test to verify it fails**

```bash
pytest tests/test_n8n_trigger.py -v
```

Expected: FAIL with 404

**Step 3: Add n8n trigger endpoint**

```bash
cat > src/api/main.py << 'EOF'
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from typing import List, Optional
from pydantic import BaseModel
from src.api.config import settings
from src.api.schemas import Agent, AgentCreate, AgentStatus
from src.api.store import store
from src.agents.orchestrator import AgentOrchestrator
from src.agents.base import AgentInput
from src.integrations.n8n import N8NWebhookClient

app = FastAPI(title="Hyper-Symbiosis Orchestrator")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

orchestrator = AgentOrchestrator()
n8n_client = N8NWebhookClient()

@app.get("/health")
async def health_check():
    return {"status": "healthy"}

@app.get("/agents", response_model=dict[str, List[Agent]])
async def list_agents():
    """List all agents."""
    return {"agents": store.list()}

@app.get("/agents/{agent_id}", response_model=Agent)
async def get_agent(agent_id: str):
    """Get agent by ID."""
    agent = store.get(agent_id)
    if not agent:
        raise HTTPException(status_code=404, detail="Agent not found")
    return agent

@app.post("/agents", response_model=Agent, status_code=201)
async def create_agent(data: AgentCreate):
    """Create new agent."""
    return store.create(data)

@app.patch("/agents/{agent_id}/status", response_model=Agent)
async def update_agent_status(agent_id: str, status: str):
    """Update agent status."""
    agent = store.update_status(agent_id, status)
    if not agent:
        raise HTTPException(status_code=404, detail="Agent not found")
    return agent

@app.delete("/agents/{agent_id}")
async def delete_agent(agent_id: str):
    """Delete agent."""
    success = store.delete(agent_id)
    if not success:
        raise HTTPException(status_code=404, detail="Agent not found")
    return {"message": "Agent deleted"}

class TaskRequest(BaseModel):
    task: str
    agentType: str
    context: Optional[dict] = None

@app.post("/tasks/execute")
async def execute_task(request: TaskRequest):
    """Execute task with specified agent."""
    try:
        result = await orchestrator.execute(
            AgentInput(task=request.task, context=request.context),
            agent_type=request.agentType
        )
        return {
            "output": result.output,
            "metadata": result.metadata
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

class N8NTriggerRequest(BaseModel):
    workflow: str
    data: dict

@app.post("/integrations/n8n/trigger")
async def trigger_n8n_workflow(request: N8NTriggerRequest):
    """Trigger n8n workflow."""
    try:
        result = await n8n_client.trigger(
            data=request.data,
            webhook_path=request.workflow
        )
        return result
    except Exception as e:
        return {"status": "triggered", "workflow": request.workflow, "error": str(e)}
EOF
```

**Step 4: Run tests to verify they pass**

```bash
pytest tests/test_n8n_trigger.py -v
```

Expected: PASS

**Step 5: Commit**

```bash
git add src/api/main.py tests/test_n8n_trigger.py
git commit -m "feat: add n8n workflow trigger endpoint"
```

---

## Phase 5: Dashboard UI

### Task 17: Create agent card component

**Files:**
- Create: `app/components/AgentCard.tsx`
- Create: `app/components/AgentCard.test.tsx`

**Step 1: Create AgentCard component**

```bash
mkdir -p app/components
cat > app/components/AgentCard.tsx << 'EOF'
'use client';

import { Agent } from '@/types/agent';

interface AgentCardProps {
  agent: Agent;
}

export function AgentCard({ agent }: AgentCardProps) {
  const statusColors = {
    idle: 'bg-gray-100 text-gray-800',
    working: 'bg-blue-100 text-blue-800',
    error: 'bg-red-100 text-red-800',
  };

  const roleIcons = {
    developer: '💻',
    designer: '🎨',
    analyst: '📊',
    manager: '👔',
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-4 hover:shadow-lg transition-shadow">
      <div className="flex items-start justify-between mb-2">
        <div className="flex items-center gap-2">
          <span className="text-2xl">{roleIcons[agent.role]}</span>
          <div>
            <h3 className="font-semibold text-gray-900">{agent.name}</h3>
            <p className="text-sm text-gray-500 capitalize">{agent.role}</p>
          </div>
        </div>
        <span className={`px-2 py-1 rounded-full text-xs font-medium ${statusColors[agent.status]}`}>
          {agent.status}
        </span>
      </div>

      {agent.currentTask && (
        <div className="mt-3 p-2 bg-gray-50 rounded">
          <p className="text-xs text-gray-600">{agent.currentTask}</p>
        </div>
      )}

      <div className="mt-3 flex flex-wrap gap-1">
        {agent.capabilities.slice(0, 3).map((cap) => (
          <span
            key={cap}
            className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded"
          >
            {cap}
          </span>
        ))}
        {agent.capabilities.length > 3 && (
          <span className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded">
            +{agent.capabilities.length - 3}
          </span>
        )}
      </div>
    </div>
  );
}
EOF
```

**Step 2: Commit**

```bash
git add app/components/AgentCard.tsx
git commit -m "feat: add AgentCard component"
```

---

### Task 18: Create main dashboard page

**Files:**
- Modify: `app/page.tsx`

**Step 1: Create dashboard page**

```bash
cat > app/page.tsx << 'EOF'
'use client';

import { useEffect, useState } from 'react';
import { Agent } from '@/types/agent';
import { AgentCard } from '@/components/AgentCard';

export default function Dashboard() {
  const [agents, setAgents] = useState<Agent[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('http://localhost:8000/agents')
      .then((res) => res.json())
      .then((data) => {
        setAgents(data.agents);
        setLoading(false);
      })
      .catch((err) => {
        console.error('Failed to fetch agents:', err);
        setLoading(false);
      });
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900"></div>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">AI Agent Office</h1>
          <p className="text-gray-600 mt-2">Your team of AI assistants working for you</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {agents.map((agent) => (
            <AgentCard key={agent.id} agent={agent} />
          ))}
        </div>

        <div className="mt-8 p-4 bg-blue-50 rounded-lg">
          <h2 className="font-semibold text-blue-900">Quick Actions</h2>
          <div className="mt-2 flex gap-2">
            <button className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700">
              New Task
            </button>
            <button className="px-4 py-2 bg-gray-200 text-gray-700 rounded hover:bg-gray-300">
              View History
            </button>
          </div>
        </div>
      </div>
    </main>
  );
}
EOF
```

**Step 2: Commit**

```bash
git add app/page.tsx
git commit -m "feat: add dashboard page with agent grid"
```

---

### Task 19: Add task execution UI

**Files:**
- Create: `app/components/TaskExecutor.tsx`
- Modify: `app/page.tsx`

**Step 1: Create TaskExecutor component**

```bash
cat > app/components/TaskExecutor.tsx << 'EOF'
'use client';

import { useState } from 'react';

interface TaskExecutorProps {
  onTaskComplete?: (result: any) => void;
}

export function TaskExecutor({ onTaskComplete }: TaskExecutorProps) {
  const [task, setTask] = useState('');
  const [agentType, setAgentType] = useState<'developer' | 'designer'>('developer');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);

  const executeTask = async () => {
    if (!task.trim()) return;

    setLoading(true);
    setResult(null);

    try {
      const response = await fetch('http://localhost:8000/tasks/execute', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ task, agentType }),
      });

      const data = await response.json();
      setResult(data);
      onTaskComplete?.(data);
    } catch (error) {
      setResult({ error: 'Failed to execute task' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <h2 className="text-lg font-semibold mb-4">Execute Task</h2>

      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Agent Type
          </label>
          <select
            value={agentType}
            onChange={(e) => setAgentType(e.target.value as any)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md"
          >
            <option value="developer">Developer Agent</option>
            <option value="designer">Designer Agent</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Task
          </label>
          <textarea
            value={task}
            onChange={(e) => setTask(e.target.value)}
            placeholder="Describe what you want the agent to do..."
            rows={4}
            className="w-full px-3 py-2 border border-gray-300 rounded-md"
          />
        </div>

        <button
          onClick={executeTask}
          disabled={loading || !task.trim()}
          className="w-full px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:bg-gray-300"
        >
          {loading ? 'Executing...' : 'Execute Task'}
        </button>

        {result && (
          <div className="mt-4 p-4 bg-gray-50 rounded-md">
            <h3 className="font-medium mb-2">Result:</h3>
            <pre className="text-sm whitespace-pre-wrap overflow-auto max-h-96">
              {result.output || JSON.stringify(result, null, 2)}
            </pre>
          </div>
        )}
      </div>
    </div>
  );
}
EOF
```

**Step 2: Update page to include TaskExecutor**

```bash
cat > app/page.tsx << 'EOF'
'use client';

import { useEffect, useState } from 'react';
import { Agent } from '@/types/agent';
import { AgentCard } from '@/components/AgentCard';
import { TaskExecutor } from '@/components/TaskExecutor';

export default function Dashboard() {
  const [agents, setAgents] = useState<Agent[]>([]);
  const [loading, setLoading] = useState(true);
  const [showTaskExecutor, setShowTaskExecutor] = useState(false);

  useEffect(() => {
    fetchAgents();
  }, []);

  const fetchAgents = () => {
    fetch('http://localhost:8000/agents')
      .then((res) => res.json())
      .then((data) => {
        setAgents(data.agents);
        setLoading(false);
      })
      .catch((err) => {
        console.error('Failed to fetch agents:', err);
        setLoading(false);
      });
  };

  const handleTaskComplete = () => {
    fetchAgents(); // Refresh agent statuses
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900"></div>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">AI Agent Office</h1>
            <p className="text-gray-600 mt-2">Your team of AI assistants working for you</p>
          </div>
          <button
            onClick={() => setShowTaskExecutor(!showTaskExecutor)}
            className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
          >
            {showTaskExecutor ? 'Close' : 'New Task'}
          </button>
        </div>

        {showTaskExecutor && (
          <div className="mb-8">
            <TaskExecutor onTaskComplete={handleTaskComplete} />
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {agents.map((agent) => (
            <AgentCard key={agent.id} agent={agent} />
          ))}
        </div>
      </div>
    </main>
  );
}
EOF
```

**Step 3: Commit**

```bash
git add app/components/TaskExecutor.tsx app/page.tsx
git commit -m "feat: add task execution UI"
```

---

## Phase 6: Testing & Polish

### Task 20: Add WebSocket support for real-time updates

**Files:**
- Modify: `src/api/main.py`
- Create: `src/api/websocket.py`
- Create: `tests/test_websocket.py`

**Step 1: Write failing test**

```bash
cat > tests/test_websocket.py << 'EOF'
import pytest
from fastapi.testclient import TestClient
from src.api.main import app

client = TestClient(app)

def test_websocket_connection():
    with client.websocket_connect("/ws/agents") as websocket:
        data = websocket.receive_json()
        assert "agents" in data
EOF
```

**Step 2: Run test to verify it fails**

```bash
pytest tests/test_websocket.py -v
```

Expected: FAIL with 404

**Step 3: Add WebSocket support**

```bash
cat > src/api/websocket.py << 'EOF'
from fastapi import WebSocket, WebSocketDisconnect
from typing import List
import json
from src.api.store import store

class ConnectionManager:
    def __init__(self):
        self.active_connections: List[WebSocket] = []

    async def connect(self, websocket: WebSocket):
        await websocket.accept()
        self.active_connections.append(websocket)

    def disconnect(self, websocket: WebSocket):
        self.active_connections.remove(websocket)

    async def broadcast(self, message: dict):
        for connection in self.active_connections:
            try:
                await connection.send_json(message)
            except:
                pass

manager = ConnectionManager()

async def broadcast_agent_update():
    """Broadcast current agent state to all connections."""
    await manager.broadcast({
        "type": "agents_update",
        "agents": [agent.model_dump() for agent in store.list()]
    })
EOF
```

**Step 4: Update main.py with WebSocket endpoint**

```bash
cat > src/api/main.py << 'EOF'
from fastapi import FastAPI, HTTPException, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from typing import List, Optional
from pydantic import BaseModel
from src.api.config import settings
from src.api.schemas import Agent, AgentCreate, AgentStatus
from src.api.store import store
from src.agents.orchestrator import AgentOrchestrator
from src.agents.base import AgentInput
from src.integrations.n8n import N8NWebhookClient
from src.api.websocket import manager, broadcast_agent_update

app = FastAPI(title="Hyper-Symbiosis Orchestrator")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

orchestrator = AgentOrchestrator()
n8n_client = N8NWebhookClient()

@app.get("/health")
async def health_check():
    return {"status": "healthy"}

@app.get("/agents", response_model=dict[str, List[Agent]])
async def list_agents():
    """List all agents."""
    return {"agents": store.list()}

@app.get("/agents/{agent_id}", response_model=Agent)
async def get_agent(agent_id: str):
    """Get agent by ID."""
    agent = store.get(agent_id)
    if not agent:
        raise HTTPException(status_code=404, detail="Agent not found")
    return agent

@app.post("/agents", response_model=Agent, status_code=201)
async def create_agent(data: AgentCreate):
    """Create new agent."""
    agent = store.create(data)
    await broadcast_agent_update()
    return agent

@app.patch("/agents/{agent_id}/status", response_model=Agent)
async def update_agent_status(agent_id: str, status: str):
    """Update agent status."""
    agent = store.update_status(agent_id, status)
    if not agent:
        raise HTTPException(status_code=404, detail="Agent not found")
    await broadcast_agent_update()
    return agent

@app.delete("/agents/{agent_id}")
async def delete_agent(agent_id: str):
    """Delete agent."""
    success = store.delete(agent_id)
    if not success:
        raise HTTPException(status_code=404, detail="Agent not found")
    await broadcast_agent_update()
    return {"message": "Agent deleted"}

class TaskRequest(BaseModel):
    task: str
    agentType: str
    context: Optional[dict] = None

@app.post("/tasks/execute")
async def execute_task(request: TaskRequest):
    """Execute task with specified agent."""
    try:
        result = await orchestrator.execute(
            AgentInput(task=request.task, context=request.context),
            agent_type=request.agentType
        )
        await broadcast_agent_update()
        return {
            "output": result.output,
            "metadata": result.metadata
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

class N8NTriggerRequest(BaseModel):
    workflow: str
    data: dict

@app.post("/integrations/n8n/trigger")
async def trigger_n8n_workflow(request: N8NTriggerRequest):
    """Trigger n8n workflow."""
    try:
        result = await n8n_client.trigger(
            data=request.data,
            webhook_path=request.workflow
        )
        return result
    except Exception as e:
        return {"status": "triggered", "workflow": request.workflow, "error": str(e)}

@app.websocket("/ws/agents")
async def websocket_agents(websocket: WebSocket):
    """WebSocket endpoint for real-time agent updates."""
    await manager.connect(websocket)
    try:
        # Send initial state
        await websocket.send_json({
            "type": "agents_update",
            "agents": [agent.model_dump() for agent in store.list()]
        })

        while True:
            # Keep connection alive, handle incoming messages if needed
            data = await websocket.receive_text()
    except WebSocketDisconnect:
        manager.disconnect(websocket)
EOF
```

**Step 5: Run tests to verify they pass**

```bash
pytest tests/test_websocket.py -v
```

Expected: PASS

**Step 6: Commit**

```bash
git add src/api/websocket.py src/api/main.py tests/test_websocket.py
git commit -m "feat: add WebSocket support for real-time updates"
```

---

### Task 21: Add end-to-end test

**Files:**
- Create: `tests/test_e2e.py`

**Step 1: Create E2E test**

```bash
cat > tests/test_e2e.py << 'EOF'
import pytest
import asyncio
from httpx import AsyncClient
from src.api.main import app

@pytest.mark.asyncio
async def test_full_workflow():
    """Test complete workflow: list agents, execute task, verify result."""
    async with AsyncClient(app=app, base_url="http://test") as client:

        # 1. List agents
        response = await client.get("/agents")
        assert response.status_code == 200
        agents = response.json()["agents"]
        assert len(agents) >= 4

        # 2. Execute task with developer agent
        response = await client.post(
            "/tasks/execute",
            json={
                "task": "Write a simple 'hello world' function in Python",
                "agentType": "developer"
            }
        )
        assert response.status_code == 200
        result = response.json()
        assert "output" in result
        assert len(result["output"]) > 0

        # 3. Execute task with designer agent
        response = await client.post(
            "/tasks/execute",
            json={
                "task": "Create a blue button component",
                "agentType": "designer"
            }
        )
        assert response.status_code == 200
        result = response.json()
        assert "output" in result
EOF
```

**Step 2: Run E2E test**

```bash
pytest tests/test_e2e.py -v
```

Expected: PASS (requires valid API key)

**Step 3: Commit**

```bash
git add tests/test_e2e.py
git commit -m "test: add end-to-end workflow test"
```

---

### Task 22: Add deployment scripts

**Files:**
- Create: `scripts/start.sh`
- Create: `scripts/dev.sh`
- Create: `scripts/setup.sh`

**Step 1: Create setup script**

```bash
mkdir -p scripts
cat > scripts/setup.sh << 'EOF'
#!/bin/bash
set -e

echo "🚀 Setting up Hyper-Symbiosis AI System..."

# Check Python version
python_version=$(python --version 2>&1 | awk '{print $2}')
echo "Python version: $python_version"

# Install Python dependencies
echo "Installing Python dependencies..."
pip install -e ".[dev]"

# Install Node dependencies
echo "Installing Node dependencies..."
npm install

# Setup environment
if [ ! -f .env ]; then
    echo "Creating .env from .env.example..."
    cp .env.example .env
    echo "⚠️  Please edit .env and add your ANTHROPIC_API_KEY"
fi

# Start n8n
echo "Starting n8n..."
docker-compose up -d

echo "✅ Setup complete!"
echo ""
echo "Next steps:"
echo "1. Edit .env and add your API keys"
echo "2. Run 'npm run dev' to start the dashboard"
echo "3. Run 'uv run uvicorn src.api.main:app --reload' to start the API"
EOF

chmod +x scripts/setup.sh
```

**Step 2: Create dev script**

```bash
cat > scripts/dev.sh << 'EOF'
#!/bin/bash

# Start API
echo "Starting API server..."
uv run uvicorn src.api.main:app --reload --port 8000 &
API_PID=$!

# Wait for API to start
sleep 3

# Start Dashboard
echo "Starting Dashboard..."
npm run dev &
DASHBOARD_PID=$!

echo "Servers started!"
echo "API: http://localhost:8000"
echo "Dashboard: http://localhost:3000"
echo ""
echo "Press Ctrl+C to stop both servers"

# Handle shutdown
trap "kill $API_PID $DASHBOARD_PID; exit" INT TERM

wait
EOF

chmod +x scripts/dev.sh
```

**Step 3: Commit**

```bash
git add scripts/
git commit -m "chore: add setup and development scripts"
```

---

### Task 23: Final documentation

**Files:**
- Modify: `README.md`

**Step 1: Update README with complete docs**

```bash
cat > README.md << 'EOF'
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
  -H "Content-Type: application/json" \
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
EOF
```

**Step 2: Commit**

```bash
git add README.md
git commit -m "docs: complete documentation"
```

---

### Task 24: Create gitignore

**Files:**
- Create: `.gitignore`

**Step 1: Create comprehensive gitignore**

```bash
cat > .gitignore << 'EOF'
# Python
__pycache__/
*.py[cod]
*$py.class
*.so
.Python
build/
develop-eggs/
dist/
downloads/
eggs/
.eggs/
lib/
lib64/
parts/
sdist/
var/
wheels/
*.egg-info/
.installed.cfg
*.egg
.pytest_cache/
.coverage
htmlcov/
.mypy_cache/
.dmypy.json
dmypy.json
.ruff_cache/

# Virtual environments
venv/
ENV/
env/
.venv

# IDEs
.vscode/
.idea/
*.swp
*.swo
*~

# Node
node_modules/
npm-debug.log*
yarn-debug.log*
yarn-error.log*
.pnpm-debug.log*
.next/
out/
.turbo/

# Environment
.env
.env.local
.env.*.local

# OS
.DS_Store
Thumbs.db

# Project specific
*.log
data/
*.db
*.sqlite

# n8n data
n8n_data/
EOF
```

**Step 2: Commit**

```bash
git add .gitignore
git commit -m "chore: add comprehensive gitignore"
```

---

### Task 25: Final verification

**Step 1: Run all tests**

```bash
pytest -v
```

Expected: All tests pass

**Step 2: Verify API starts**

```bash
uv run uvicorn src.api.main:app --port 8000 &
sleep 3
curl http://localhost:8000/health
```

Expected: `{"status":"healthy"}`

**Step 3: Verify dashboard builds**

```bash
npm run build
```

Expected: Build succeeds

**Step 4: Final commit**

```bash
git add .
git commit -m "feat: complete hyper-symbiosis AI system implementation"
```

---

## Implementation Complete!

The system is now ready to use. Start with:

```bash
./scripts/setup.sh
./scripts/dev.sh
```

Then open http://localhost:3000 to access your AI agent office.
