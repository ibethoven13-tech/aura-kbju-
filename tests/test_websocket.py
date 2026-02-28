import pytest
from fastapi.testclient import TestClient
from src.api.main import app

client = TestClient(app)

def test_websocket_connection():
    with client.websocket_connect("/ws/agents") as websocket:
        data = websocket.receive_json()
        assert "agents" in data
