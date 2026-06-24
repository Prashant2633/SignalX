"""
SignalX — FastAPI application entry point.

Run with:
    uvicorn backend.main:app --reload --port 8000
"""
from contextlib import asynccontextmanager

import socketio
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .config import settings
from .database.base import engine, Base

# Import all models so SQLAlchemy registers them before create_all
from .models import (  # noqa: F401
    user,
    conversation,
    message,
    group,
    notification,
)

from .api import auth, users, conversations, messages, groups
from .websocket.manager import sio
from .websocket import handlers  # noqa: F401 — registers all @sio.event handlers
from .database.seed import seed_database


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Create tables
    Base.metadata.create_all(bind=engine)
    # Seed initial data
    await seed_database()
    print(f"[SUCCESS] {settings.APP_NAME} v{settings.APP_VERSION} is ready!")
    yield
    print("[INFO] Shutting down SignalX ...")


fastapi_app = FastAPI(
    title=f"{settings.APP_NAME} API",
    description=(
        "**SignalX** — Modern Secure Messaging Platform\n\n"
        "_Private Conversations. Modern Engineering._\n\n"
        "Use OTP **123456** for all demo logins."
    ),
    version=settings.APP_VERSION,
    lifespan=lifespan,
    docs_url="/api/docs",
    redoc_url="/api/redoc",
    openapi_url="/api/openapi.json",
)

# ── CORS ────────────────────────────────────────────────────────────────────
fastapi_app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Routers ─────────────────────────────────────────────────────────────────
fastapi_app.include_router(auth.router,          prefix="/api/auth",          tags=["🔐 Auth"])
fastapi_app.include_router(users.router,         prefix="/api/users",         tags=["👤 Users"])
fastapi_app.include_router(conversations.router, prefix="/api/conversations", tags=["💬 Conversations"])
fastapi_app.include_router(messages.router,      prefix="/api/messages",      tags=["📨 Messages"])
fastapi_app.include_router(groups.router,        prefix="/api/groups",        tags=["👥 Groups"])


@fastapi_app.get("/", tags=["🏥 Health"])
async def root():
    return {
        "name": settings.APP_NAME,
        "version": settings.APP_VERSION,
        "tagline": "Private Conversations. Modern Engineering.",
        "status": "healthy",
        "docs": "/api/docs",
    }


@fastapi_app.get("/api/health", tags=["🏥 Health"])
async def health():
    return {"status": "ok"}


# ── Combined Socket.io + FastAPI ASGI app ───────────────────────────────────
app = socketio.ASGIApp(sio, fastapi_app)
