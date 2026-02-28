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
