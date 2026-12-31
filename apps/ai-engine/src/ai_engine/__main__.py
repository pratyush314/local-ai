import uvicorn

from ai_engine.core.config import get_settings


def main() -> None:
    settings = get_settings()

    uvicorn.run(
        "ai_engine.main:create_app",
        factory=True,
        host=settings.host,
        port=settings.port,
        reload=settings.is_development,
        reload_dirs=(["src"] if settings.is_development else None),
        workers=1,
        log_level=settings.log_level.lower(),
        access_log=True,
    )


if __name__ == "__main__":
    main()
