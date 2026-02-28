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
