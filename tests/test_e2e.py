import pytest
import asyncio
from httpx import AsyncClient, ASGITransport
from src.api.main import app

@pytest.mark.asyncio
async def test_full_workflow():
    """Test complete workflow: list agents, execute task, verify result."""
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:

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
