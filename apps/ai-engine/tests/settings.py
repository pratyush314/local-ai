from pydantic_settings import SettingsConfigDict

from ai_engine.core.config import Settings


class TestSettings(Settings):
    __test__ = False

    model_config = SettingsConfigDict(
        env_file=None,
    )
