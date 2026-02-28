from typing import Optional, Any
from pydantic import BaseModel
from src.api.schemas import AgentRole

class AgentInput(BaseModel):
    task: str
    context: Optional[dict[str, Any]] = None

class AgentResult(BaseModel):
    output: str
    metadata: dict[str, Any] = {}

class BaseAgent:
    def __init__(
        self,
        name: str,
        role: AgentRole,
        model: str,
        capabilities: list[str] = []
    ):
        self.name = name
        self.role = role
        self.model = model
        self.capabilities = capabilities

    async def execute(self, input: AgentInput) -> AgentResult:
        """Execute agent task."""
        raise NotImplementedError("Subclasses must implement execute method")

    def can_handle(self, task: str) -> bool:
        """Check if agent can handle task based on capabilities."""
        return True  # Simple for now, can be enhanced
