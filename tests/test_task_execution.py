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
