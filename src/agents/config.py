from langchain_anthropic import ChatAnthropic
from src.api.config import settings

def get_llm(model_name: str = "claude-opus-4-6"):
    """Get LLM instance by model name."""
    model_mapping = {
        "claude-opus": "claude-opus-4-6",
        "claude-sonnet": "claude-sonnet-4-6",
        "claude-haiku": "claude-haiku-4-6"
    }

    model = model_mapping.get(model_name, model_name)

    return ChatAnthropic(
        model=model,
        api_key=settings.anthropic_api_key
    )
