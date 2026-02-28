import pytest
from src.agents.orchestrator import AgentOrchestrator
from src.agents.base import AgentInput

@pytest.mark.asyncio
async def test_orchestrator_dispatches_to_developer():
    orchestrator = AgentOrchestrator()
    result = await orchestrator.execute(
        AgentInput(task="Write a Python function"),
        agent_type="developer"
    )
    assert result.output
    assert result.metadata["agent_type"] == "developer"

@pytest.mark.asyncio
async def test_orchestrator_dispatches_to_designer():
    orchestrator = AgentOrchestrator()
    result = await orchestrator.execute(
        AgentInput(task="Design a red button"),
        agent_type="designer"
    )
    assert result.output
    assert result.metadata["agent_type"] == "designer"
