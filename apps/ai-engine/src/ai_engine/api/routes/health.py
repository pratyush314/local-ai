from typing import cast

from fastapi import APIRouter, Request, Response, status

from ai_engine.core.config import Settings
from ai_engine.schemas.health import (
    HealthResponse,
    LivenessResponse,
    ReadinessResponse,
)

router = APIRouter(
    prefix="/health",
    tags=["Health"],
)


@router.get(
    "",
    response_model=HealthResponse,
)
async def health(request: Request) -> HealthResponse:
    settings = cast(
        Settings,
        request.app.state.settings,
    )

    return HealthResponse(
        service=settings.app_name,
        version=settings.app_version,
    )


@router.get(
    "/live",
    response_model=LivenessResponse,
)
async def liveness() -> LivenessResponse:
    return LivenessResponse()


@router.get(
    "/ready",
    response_model=ReadinessResponse,
    responses={
        503: {
            "model": ReadinessResponse,
            "description": "Service is not ready",
        }
    },
)
async def readiness(
    request: Request,
    response: Response,
) -> ReadinessResponse:
    is_ready = getattr(
        request.app.state,
        "ready",
        False,
    )

    if not is_ready:
        response.status_code = status.HTTP_503_SERVICE_UNAVAILABLE

        return ReadinessResponse(
            status="not_ready",
        )

    return ReadinessResponse(
        status="ready",
    )
