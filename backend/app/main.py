from __future__ import annotations

from contextlib import asynccontextmanager
from typing import AsyncIterator

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api import calculator, gamification, history
from app.core.config import settings


@asynccontextmanager
async def lifespan(app: FastAPI) -> AsyncIterator[None]:
    """Application lifespan — startup and shutdown hooks."""
    import logging
    logging.basicConfig(level=logging.INFO)
    logging.getLogger(__name__).info("🌱 Carbon Footprint API starting up")
    yield
    logging.getLogger(__name__).info("🌿 Carbon Footprint API shutting down")


app = FastAPI(
    title="Carbon Footprint Awareness Platform API",
    description=(
        "Enterprise-grade carbon footprint tracking with IPCC/EPA emission factors, "
        "Gemini AI insights, and gamification."
    ),
    version="1.0.0",
    lifespan=lifespan,
    docs_url="/docs",
    redoc_url="/redoc",
)

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=[settings.frontend_url, "http://localhost:5173", "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Routers
app.include_router(calculator.router)
app.include_router(gamification.router)
app.include_router(history.router)


@app.get("/health", tags=["health"])
async def health() -> dict[str, str]:
    return {"status": "healthy", "service": "carbon-footprint-api"}
