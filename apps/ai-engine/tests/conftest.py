from collections.abc import Iterator

import pytest
from fastapi.testclient import TestClient

from ai_engine.core.config import Settings
from ai_engine.main import create_app
from tests.settings import TestSettings


@pytest.fixture
def settings() -> Settings:
    return TestSettings(
        app_name="Local AI Engine Test",
        app_version="0.1.0",
        environment="test",
        host="127.0.0.1",
        port=8001,
        log_level="WARNING",
        log_format="json",
    )


@pytest.fixture
def client(
    settings: Settings,
) -> Iterator[TestClient]:
    app = create_app(settings)

    with TestClient(app) as test_client:
        yield test_client
