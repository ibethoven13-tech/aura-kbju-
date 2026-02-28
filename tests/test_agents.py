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

import pytest
from src.agents.developer import DeveloperAgent
from src.agents.designer import DesignerAgent
from src.agents.base import AgentInput

@pytest.mark.asyncio
async def test_developer_agent_responds():
    agent = DeveloperAgent(model="claude-haiku")
    result = await agent.execute(AgentInput(task="Write a hello world function"))
    assert result.output
    assert "hello" in result.output.lower() or "world" in result.output.lower()

@pytest.mark.asyncio
async def test_designer_agent_responds():
    agent = DesignerAgent(model="claude-haiku")
    result = await agent.execute(AgentInput(task="Design a blue button"))
    assert result.output
    assert any(word in result.output.lower() for word in ["button", "blue", "design", "style"])
