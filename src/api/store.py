from typing import Optional, List
from uuid import uuid4
from src.api.schemas import Agent, AgentCreate, AgentStatus

class AgentStore:
    def __init__(self):
        self._agents: dict[str, Agent] = {}
        self._initialize_default_agents()

    def _initialize_default_agents(self):
        """Initialize default agents."""
        defaults = [
            {
                "name": "DevAgent",
                "role": "developer",
                "model": "claude-opus",
                "capabilities": ["code", "debug", "test", "refactor"]
            },
            {
                "name": "DesignAgent",
                "role": "designer",
                "model": "claude-opus",
                "capabilities": ["ui-design", "html", "css", "figma-integration"]
            },
            {
                "name": "AnalystAgent",
                "role": "analyst",
                "model": "claude-sonnet",
                "capabilities": ["data-analysis", "reporting", "sheets", "sql"]
            },
            {
                "name": "ManagerAgent",
                "role": "manager",
                "model": "claude-sonnet",
                "capabilities": ["coordination", "scheduling", "notification"]
            }
        ]

        for default in defaults:
            self.create(AgentCreate(**default))

    def create(self, data: AgentCreate) -> Agent:
        agent_id = str(uuid4())
        agent = Agent(
            id=agent_id,
            **data.model_dump(),
            status=AgentStatus.IDLE
        )
        self._agents[agent_id] = agent
        return agent

    def get(self, agent_id: str) -> Optional[Agent]:
        return self._agents.get(agent_id)

    def list(self) -> List[Agent]:
        return list(self._agents.values())

    def update_status(self, agent_id: str, status: str) -> Optional[Agent]:
        agent = self._agents.get(agent_id)
        if agent:
            agent.status = AgentStatus(status)
            return agent
        return None

    def update_task(self, agent_id: str, task: Optional[str]) -> Optional[Agent]:
        agent = self._agents.get(agent_id)
        if agent:
            agent.currentTask = task
            return agent
        return None

    def delete(self, agent_id: str) -> bool:
        if agent_id in self._agents:
            del self._agents[agent_id]
            return True
        return False

# Global store instance
store = AgentStore()
