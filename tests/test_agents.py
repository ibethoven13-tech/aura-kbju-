from src.agents.base import BaseAgent, AgentInput
from src.api.schemas import AgentRole

def test_base_agent_creation():
    agent = BaseAgent(
        name="TestAgent",
        role=AgentRole.DEVELOPER,
        model="claude-opus"
    )
    assert agent.name == "TestAgent"
    assert agent.role == AgentRole.DEVELOPER

def test_base_agent_execute():
    agent = BaseAgent(
        name="TestAgent",
        role=AgentRole.DEVELOPER,
        model="claude-opus"
    )
    # This will need LLM mocking later
    # For now just test structure
    assert hasattr(agent, 'execute')
