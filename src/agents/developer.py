from langchain_core.prompts import ChatPromptTemplate
from src.agents.base import BaseAgent, AgentInput, AgentResult
from src.agents.config import get_llm

class DeveloperAgent(BaseAgent):
    def __init__(self, model: str = "claude-opus"):
        super().__init__(
            name="DevAgent",
            role="developer",
            model=model,
            capabilities=["code", "debug", "test", "refactor", "review"]
        )
        self.llm = get_llm(model)
        self.prompt = ChatPromptTemplate.from_messages([
            ("system", """You are an expert software developer agent.
You write clean, efficient, well-documented code.
When given a task, provide working code with explanations."""),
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
