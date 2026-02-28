from pydantic import BaseModel, Field, ConfigDict
from enum import Enum
from typing import Optional, List

class AgentRole(str, Enum):
    DEVELOPER = "developer"
    DESIGNER = "designer"
    ANALYST = "analyst"
    MANAGER = "manager"

class AgentStatus(str, Enum):
    IDLE = "idle"
    WORKING = "working"
    ERROR = "error"

class AgentModel(str, Enum):
    CLAUDE_OPUS = "claude-opus"
    CLAUDE_SONNET = "claude-sonnet"
    CLAUDE_HAIKU = "claude-haiku"
    GPT_4 = "gpt-4"
    LOCAL = "local"

class AgentBase(BaseModel):
    name: str
    role: AgentRole
    model: AgentModel
    capabilities: List[str] = []

class AgentCreate(AgentBase):
    pass

class StatusUpdate(BaseModel):
    status: str

class Agent(AgentBase):
    model_config = ConfigDict(
        json_schema_extra={
            "example": {
                "id": "dev-1",
                "name": "DevAgent",
                "role": "developer",
                "status": "idle",
                "model": "claude-opus",
                "capabilities": ["code", "debug", "test"]
            }
        }
    )

    id: str
    status: AgentStatus = AgentStatus.IDLE
    currentTask: Optional[str] = None
