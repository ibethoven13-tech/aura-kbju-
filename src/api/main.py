from fastapi import FastAPI, HTTPException, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from typing import List, Optional
from pydantic import BaseModel
from src.api.config import settings
from src.api.schemas import Agent, AgentCreate, AgentStatus, StatusUpdate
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
async def update_agent_status(agent_id: str, data: StatusUpdate):
    """Update agent status."""
    agent = store.update_status(agent_id, data.status)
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
