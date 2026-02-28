from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from typing import List
from src.api.config import settings
from src.api.schemas import Agent, AgentCreate, AgentStatus, StatusUpdate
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
async def update_agent_status(agent_id: str, data: StatusUpdate):
    """Update agent status."""
    agent = store.update_status(agent_id, data.status)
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
