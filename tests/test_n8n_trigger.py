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
