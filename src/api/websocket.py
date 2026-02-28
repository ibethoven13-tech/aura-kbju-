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
