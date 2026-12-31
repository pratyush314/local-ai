from functools import lru_cache
from typing import Literal

from pydantic import Field
from pydantic_settings import BaseSettings, SettingsConfigDict

Environment = Literal[
    "development",
    "production",
    "test",
]

LogLevel = Literal[
    "DEBUG",
    "INFO",
    "WARNING",
    "ERROR",
    "CRITICAL",
]

LogFormat = Literal["console", "json"]


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_prefix="AI_ENGINE_",
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=False,
        extra="ignore",
        frozen=True,
    )

    app_name: str = Field(
        default="Local AI Engine",
        min_length=1,
    )

    app_version: str = Field(
        default="0.1.0",
        min_length=1,
    )

    environment: Environment = "development"

    host: Literal["127.0.0.1", "::1"] = "127.0.0.1"

    port: int = Field(
        default=8001,
        ge=1,
        le=65535,
    )

    log_level: LogLevel = "INFO"

    log_format: LogFormat = "console"

    @property
    def is_development(self) -> bool:
        return self.environment == "development"

    @property
    def is_production(self) -> bool:
        return self.environment == "production"

    @property
    def is_test(self) -> bool:
        return self.environment == "test"


@lru_cache(maxsize=1)
def get_settings() -> Settings:
    return Settings()
