from fastapi.testclient import TestClient

from ai_engine.core.config import Settings
from ai_engine.main import create_app
from ai_engine.schemas.health import (
    HealthResponse,
    LivenessResponse,
    ReadinessResponse,
)


def test_health(client: TestClient) -> None:
    response = client.get("/api/v1/health")

    assert response.status_code == 200

    body = HealthResponse.model_validate_json(
        response.content,
    )

    assert body.status == "ok"
    assert body.service == "Local AI Engine Test"
    assert body.version == "0.1.0"


def test_liveness(client: TestClient) -> None:
    response = client.get("/api/v1/health/live")

    assert response.status_code == 200

    body = LivenessResponse.model_validate_json(
        response.content,
    )

    assert body.status == "alive"


def test_readiness(client: TestClient) -> None:
    response = client.get("/api/v1/health/ready")

    assert response.status_code == 200

    body = ReadinessResponse.model_validate_json(
        response.content,
    )

    assert body.status == "ready"


def test_readiness_before_startup(
    settings: Settings,
) -> None:
    app = create_app(settings)
    client = TestClient(app)

    try:
        response = client.get("/api/v1/health/ready")

        assert response.status_code == 503

        body = ReadinessResponse.model_validate_json(
            response.content,
        )

        assert body.status == "not_ready"

    finally:
        client.close()


def test_readiness_after_shutdown(
    settings: Settings,
) -> None:
    app = create_app(settings)

    with TestClient(app):
        assert app.state.ready is True

    assert app.state.ready is False


def test_documentation_disabled_in_test(
    client: TestClient,
) -> None:
    assert client.get("/docs").status_code == 404
    assert client.get("/openapi.json").status_code == 404


def test_unknown_route(client: TestClient) -> None:
    response = client.get("/api/v1/unknown")

    assert response.status_code == 404
