from typing import Any

import pytest
from pydantic import ValidationError

from ai_engine.core.config import Settings
from tests.settings import TestSettings


@pytest.fixture(autouse=True)
def isolate_environment(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    for field_name in Settings.model_fields:
        monkeypatch.delenv(
            f"AI_ENGINE_{field_name.upper()}",
            raising=False,
        )


def test_default_configuration() -> None:
    settings = TestSettings()

    assert settings.app_name == "Local AI Engine"
    assert settings.host == "127.0.0.1"
    assert settings.port == 8001
    assert settings.is_development is True
    assert settings.is_production is False
    assert settings.is_test is False


def test_environment_override(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    monkeypatch.setenv(
        "AI_ENGINE_PORT",
        "9001",
    )

    settings = TestSettings()

    assert settings.port == 9001


@pytest.mark.parametrize(
    "port",
    [0, -1, 65536],
)
def test_invalid_port(port: int) -> None:
    with pytest.raises(ValidationError):
        TestSettings(port=port)


@pytest.mark.parametrize(
    "field,value",
    [
        ("environment", "invalid"),
        ("log_level", "INVALID"),
        ("log_format", "invalid"),
        ("host", "0.0.0.0"),
    ],
)
def test_invalid_configuration(
    field: str,
    value: str,
) -> None:
    overrides: dict[str, Any] = {
        field: value,
    }

    with pytest.raises(ValidationError):
        TestSettings(**overrides)


def test_production_environment() -> None:
    settings = TestSettings(
        environment="production",
    )

    assert settings.is_production is True
    assert settings.is_development is False


def test_configuration_is_immutable() -> None:
    settings = TestSettings()

    with pytest.raises(ValidationError) as exc_info:
        settings.port = 9000  # type: ignore[misc]

    assert exc_info.value.errors()[0]["type"] == "frozen_instance"
    assert settings.port == 8001
