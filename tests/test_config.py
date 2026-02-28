import os
os.environ["ANTHROPIC_API_KEY"] = "test_key"

from src.api.config import settings

def test_settings_load():
    assert settings.anthropic_api_key == "test_key"
    assert settings.fastapi_port == 8000
