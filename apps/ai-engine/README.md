# Local AI Engine

Internal Python service for the Local AI application.

## Requirements

- Python 3.12
- uv

## Setup

Copy `.env.example` to `.env`.

Install dependencies:

    uv sync --locked

## Development

Start the service:

    uv run python -m ai_engine

Default address:

    http://127.0.0.1:8001

## Health endpoints

- GET /api/v1/health
- GET /api/v1/health/live
- GET /api/v1/health/ready

Development API documentation:

    http://127.0.0.1:8001/docs

## Quality checks

    uv run ruff check .
    uv run ruff format --check .
    uv run mypy
    uv run pytest

## Architecture

- api: HTTP routes and API composition
- core: configuration, logging and lifecycle
- schemas: typed API contracts
- tests: automated verification

The AI engine is an internal service.
NestJS remains responsible for application state
and database persistence.

## Dependency management

Dependencies are managed with uv.

Commit pyproject.toml and uv.lock.
Never commit .venv or .env.
