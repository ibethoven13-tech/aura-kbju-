# Hyper-Symbiosis AI System Design

**Date:** 2026-02-28
**Status:** Approved
**Approach:** Claude + N8N + LangGraph

## Overview

Multi-agent AI system with unified dashboard interface that visualizes agents as "office employees" — each with specific roles, responsibilities, and tasks. Combines Claude Code, LangGraph, and n8n into a hybrid code+visual management platform.

## Goals

- Cover all task types: productivity, development, business processes
- Specialize in code writing and unique website design creation
- Hybrid management: code for complex, visual for control/monitoring
- Python for AI agents, Node.js for web/integrations
- Local core + cloud API for heavy compute
- Claude-centric with plugin system for provider switching

## Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                     UNIFIED DASHBOARD (Next.js)                  │
│  Agent Cards: Developer │ Designer │ Analyst │ Manager           │
│  [Status: idle/working/error] │ Current Task │ Model            │
└─────────────────────────────────────────────────────────────────┘
                              ↓
    ┌─────────────────────────────────────────────────────┐
    │           API GATEWAY / ORCHESTRATOR (FastAPI)      │
    │           Routes tasks to appropriate agents        │
    └─────────────────────────────────────────────────────┘
           ↓                            ↓
    ┌──────────────┐          ┌────────────────┐
    │  LangGraph   │ ←→      │     n8n        │
    │  (agents)    │          │  (integrations)│
    └──────────────┘          └────────────────┘
           ↓                            ↓
    ┌────────────────────────────────────────────┐
    │         AI PROVIDER LAYER                   │
    │  Claude │ OpenAI │ Local (Ollama) │ Plugins │
    └────────────────────────────────────────────┘
```

## Components

### 1. Unified Dashboard (Next.js + TypeScript)

**Interface Types:**
```typescript
interface Agent {
  id: string;
  name: string;
  role: 'developer' | 'designer' | 'analyst' | 'manager';
  status: 'idle' | 'working' | 'error';
  currentTask?: string;
  model: 'claude-opus' | 'claude-sonnet' | 'claude-haiku' | 'gpt-4' | 'local';
  capabilities: string[];
}

interface Task {
  id: string;
  type: 'code' | 'design' | 'analysis' | 'automation';
  assignedTo: string;
  status: 'pending' | 'in-progress' | 'completed' | 'failed';
}
```

**Features:**
- Agent cards with real-time status
- Direct chat with specific agents
- Drag-and-drop task assignment
- Agent work history
- WebSocket for real-time updates

### 2. Orchestrator (FastAPI)

**Endpoints:**
```python
POST   /tasks              # Create new task
GET    /agents             # List all agents with status
GET    /agents/{id}        # Get agent details
POST   /agents/{id}/chat   # Direct chat with agent
WS     /agents/{id}/stream # Real-time agent updates
POST   /tasks/{id}/retry   # Retry failed task
```

**Responsibilities:**
- Task routing based on type and complexity
- Agent load balancing
- Error handling and retry logic
- WebSocket connection management

### 3. LangGraph Agents

**Developer Agent:**
```python
developer_agent = Agent(
    name="DevAgent",
    role="developer",
    tools=[git_tool, file_tool, test_tool, terminal_tool],
    model="claude-opus-4-6"
)
```

**Designer Agent:**
```python
designer_agent = Agent(
    name="DesignAgent",
    role="designer",
    tools=[image_gen_tool, figma_tool, css_tool, html_tool],
    model="claude-opus-4-6"
)
```

**Analyst Agent:**
```python
analyst_agent = Agent(
    name="AnalystAgent",
    role="analyst",
    tools=[sql_tool, sheets_tool, web_search_tool],
    model="claude-sonnet-4-6"
)
```

### 4. n8n Integration Layer

**Connections:**
- Google Sheets, Docs, Drive
- Notion, Airtable
- Slack, Discord, Telegram
- Webhooks for external triggers
- Cron/scheduled tasks

**Usage:**
- Trigger workflows from external events
- Persist agent results to databases
- Send notifications and reports
- Scheduled recurring tasks

### 5. AI Provider Layer

```python
class AIProvider:
    def call(self, model: str, messages: list) -> Response:
        # Plugin-based provider switching
        # Automatic fallback and retry
```

**Providers:**
- Claude API (primary)
- OpenAI API (fallback)
- Ollama (local, privacy)
- Extensible plugin system

## Data Flow

### Code Writing Flow:
```
User → Dashboard → Orchestrator → DevAgent(LangGraph) → Claude API
                                                          ↓
User ← Dashboard ← Orchestrator ← DevAgent(LangGraph) ← Code
```

### Design Creation Flow:
```
User → Dashboard → Orchestrator → DesignerAgent(LangGraph) → Claude API
                                                                  ↓
User ← Dashboard ← Orchestrator ← DesignerAgent(LangGraph) ← Design
```

### Automated Workflow:
```
Cron → n8n → Orchestrator → AnalystAgent → Google Sheets → Report
```

## Error Handling

| Level | Strategy |
|-------|----------|
| **AI Provider** | Retry with alternate provider, fallback to haiku |
| **Agent** | Log error, notify UI, attempt reconnect |
| **Orchestrator** | Circuit breaker, failed task queue |
| **UI** | Clear messages, agent status indicators, retry buttons |

## Testing

- **Unit:** Individual agents with mocked AI
- **Integration:** Orchestrator + LangGraph + n8n
- **E2E:** Full UI → Agent → Result flow
- **Load:** 10+ concurrent agents

## Tech Stack Summary

| Layer | Technology |
|-------|-----------|
| **UI** | Next.js, TypeScript, WebSocket |
| **API** | FastAPI, Python |
| **Agents** | LangGraph, LangChain |
| **Integrations** | n8n (Node.js) |
| **AI** | Claude API (primary), extensible |

## Next Steps

1. Create detailed implementation plan
2. Set up project structure
3. Install and configure dependencies
4. Implement core agents
5. Build dashboard UI
6. Integrate n8n workflows
7. Test end-to-end
