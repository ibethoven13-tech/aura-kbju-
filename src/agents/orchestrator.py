from src.agents.base import AgentInput, AgentResult
from src.agents.developer import DeveloperAgent
from src.agents.designer import DesignerAgent

class AgentOrchestrator:
    def __init__(self):
        self._agents = {
            "developer": DeveloperAgent(),
            "designer": DesignerAgent()
        }

    async def execute(
        self,
        input: AgentInput,
        agent_type: str
    ) -> AgentResult:
        """Execute task with specified agent."""
        agent = self._agents.get(agent_type)

        if not agent:
            return AgentResult(
                output=f"Unknown agent type: {agent_type}",
                metadata={"error": "agent_not_found"}
            )

        result = await agent.execute(input)
        result.metadata["agent_type"] = agent_type

        return result

    def available_agents(self) -> list[str]:
        """List available agent types."""
        return list(self._agents.keys())
