from fastapi import FastAPI

from ai_engine.api.router import api_router
from ai_engine.core.config import Settings, get_settings
from ai_engine.core.lifespan import create_lifespan
from ai_engine.core.logging import configure_logging


def create_app(
    settings: Settings | None = None,
) -> FastAPI:
    resolved_settings = settings if settings is not None else get_settings()

    configure_logging(resolved_settings)

    app = FastAPI(
        title=resolved_settings.app_name,
        version=resolved_settings.app_version,
        description=("Internal AI engine for the Local AI application."),
        lifespan=create_lifespan(resolved_settings),
        docs_url=("/docs" if resolved_settings.is_development else None),
        redoc_url=None,
        openapi_url=("/openapi.json" if resolved_settings.is_development else None),
    )

    app.state.settings = resolved_settings
    app.state.ready = False

    app.include_router(api_router)

    return app
