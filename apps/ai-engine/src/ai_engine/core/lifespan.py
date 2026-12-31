from collections.abc import AsyncGenerator, Callable
from contextlib import AbstractAsyncContextManager, asynccontextmanager

import structlog
from fastapi import FastAPI

from ai_engine.core.config import Settings

logger = structlog.get_logger(__name__)


def create_lifespan(
    settings: Settings,
) -> Callable[[FastAPI], AbstractAsyncContextManager[None]]:
    @asynccontextmanager
    async def lifespan(
        app: FastAPI,
    ) -> AsyncGenerator[None, None]:
        app.state.ready = False

        logger.info(
            "ai_engine_starting",
            environment=settings.environment,
            version=settings.app_version,
        )

        try:
            app.state.ready = True

            logger.info(
                "ai_engine_started",
                environment=settings.environment,
                version=settings.app_version,
            )

            yield

        finally:
            app.state.ready = False

            logger.info(
                "ai_engine_stopped",
                version=settings.app_version,
            )

    return lifespan
