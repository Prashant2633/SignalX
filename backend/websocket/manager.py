import socketio
from typing import Dict, Set, Optional

from ..auth.jwt import decode_access_token

# Socket.io async server — CORS wildcard for dev
sio = socketio.AsyncServer(
    async_mode="asgi",
    cors_allowed_origins="*",
    logger=False,
    engineio_logger=False,
)

# user_id -> set of socket session IDs (multiple tabs/devices)
user_sessions: Dict[str, Set[str]] = {}

# socket sid -> user_id
sid_to_user: Dict[str, str] = {}


async def register_user(sid: str, user_id: str) -> None:
    sid_to_user[sid] = user_id
    user_sessions.setdefault(user_id, set()).add(sid)


async def unregister_user(sid: str) -> Optional[str]:
    user_id = sid_to_user.pop(sid, None)
    if user_id and user_id in user_sessions:
        user_sessions[user_id].discard(sid)
        if not user_sessions[user_id]:
            del user_sessions[user_id]
    return user_id


def is_user_online(user_id: str) -> bool:
    return bool(user_sessions.get(user_id))


async def emit_to_user(user_id: str, event: str, data: dict) -> None:
    """Send an event to all sessions of a given user."""
    for sid in list(user_sessions.get(user_id, [])):
        await sio.emit(event, data, to=sid)
