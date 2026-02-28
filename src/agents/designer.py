from langchain_core.prompts import ChatPromptTemplate
from src.agents.base import BaseAgent, AgentInput, AgentResult
from src.agents.config import get_llm

class DesignerAgent(BaseAgent):
    def __init__(self, model: str = "claude-opus"):
        super().__init__(
            name="DesignAgent",
            role="designer",
            model=model,
            capabilities=["ui-design", "html", "css", "figma-integration", "prototyping"]
        )
        self.llm = get_llm(model)
        self.prompt = ChatPromptTemplate.from_messages([
            ("system", """You are an expert UI/UX designer agent.
You create beautiful, functional designs with clean code.
Provide HTML/CSS implementations with clear explanations."""),
            ("user", "{task}")
        ])
        self.chain = self.prompt | self.llm

    async def execute(self, input: AgentInput) -> AgentResult:
        response = await self.chain.ainvoke({"task": input.task})
        output = response.content

        return AgentResult(
            output=output,
            metadata={
                "agent": self.name,
                "model": self.model,
                "task": input.task
            }
        )
