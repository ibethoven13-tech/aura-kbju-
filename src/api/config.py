from pydantic_settings import BaseSettings, SettingsConfigDict

class Settings(BaseSettings):
    anthropic_api_key: str
    fastapi_port: int = 8000
    fastapi_host: str = "0.0.0.0"

    model_config = SettingsConfigDict(env_file=".env")

settings = Settings()
