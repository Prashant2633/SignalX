"""
WebSocket event handlers for real-time messaging.
Registers all Socket.io events on the shared `sio` instance.
"""
from datetime import datetime

from .manager import sio, register_user, unregister_user, is_user_online, sid_to_user
from ..auth.jwt import decode_access_token
from ..database.base import SessionLocal
from ..repositories.user_repo import UserRepository
from ..repositories.conversation_repo import ConversationRepository
from ..models.conversation import ConversationMember


def _serialize(obj):
    """Recursively convert datetime → ISO string in dicts/lists."""
    if isinstance(obj, dict):
        return {k: _serialize(v) for k, v in obj.items()}
    if isinstance(obj, list):
        return [_serialize(i) for i in obj]
    if isinstance(obj, datetime):
        return obj.isoformat()
    return obj


# ────────────────────────────────────────────
# Connect / Disconnect
# ────────────────────────────────────────────

@sio.event
async def connect(sid, environ, auth):
    if not auth or "token" not in auth:
        raise ConnectionRefusedError("Authentication required")

    token = auth["token"]
    if token.startswith("Bearer "):
        token = token[7:]

    user_id = decode_access_token(token)
    if not user_id:
        raise ConnectionRefusedError("Invalid token")

    await register_user(sid, user_id)

    db = SessionLocal()
    try:
        UserRepository(db).set_online(user_id, True)

        # Auto-join all conversation rooms
        memberships = (
            db.query(ConversationMember)
            .filter(ConversationMember.user_id == user_id)
            .all()
        )
        for m in memberships:
            await sio.enter_room(sid, f"conv_{m.conversation_id}")

        await sio.emit("user_online", {"user_id": user_id}, skip_sid=sid)
        print(f"[WS] connect  user={user_id} sid={sid}")
    finally:
        db.close()


@sio.event
async def disconnect(sid):
    user_id = await unregister_user(sid)
    if not user_id:
        return

    if not is_user_online(user_id):
        db = SessionLocal()
        try:
            UserRepository(db).set_online(user_id, False)
            await sio.emit(
                "user_offline",
                {"user_id": user_id, "last_seen": datetime.utcnow().isoformat()},
            )
            print(f"[WS] disconnect  user={user_id}")
        finally:
            db.close()


# ────────────────────────────────────────────
# Messaging
# ────────────────────────────────────────────

@sio.event
async def message_send(sid, data):
    user_id = sid_to_user.get(sid)
    if not user_id:
        return {"error": "Not authenticated"}

    conversation_id = data.get("conversation_id")
    content = (data.get("content") or "").strip()
    msg_type = data.get("type", "text")
    reply_to_id = data.get("reply_to_id")

    if not content or not conversation_id:
        return {"error": "Missing required fields"}

    db = SessionLocal()
    try:
        from ..services.message_service import MessageService
        from ..schemas.message import MessageCreate

        conv_repo = ConversationRepository(db)
        if not conv_repo.get_member(conversation_id, user_id):
            return {"error": "Not a member of this conversation"}

        msg = MessageService(db).send_message(
            conversation_id,
            user_id,
            MessageCreate(content=content, type=msg_type, reply_to_id=reply_to_id),
        )
        msg_dict = _serialize(msg.model_dump())

        # Broadcast to every member in the room
        await sio.emit("message_receive", msg_dict, room=f"conv_{conversation_id}")
        return {"status": "sent", "message": msg_dict}
    except Exception as exc:
        print(f"[WS] message_send error: {exc}")
        return {"error": str(exc)}
    finally:
        db.close()


# ────────────────────────────────────────────
# Typing indicators
# ────────────────────────────────────────────

@sio.event
async def typing_start(sid, data):
    user_id = sid_to_user.get(sid)
    if not user_id:
        return
    conv_id = data.get("conversation_id")
    if conv_id:
        await sio.emit(
            "typing_start",
            {"user_id": user_id, "conversation_id": conv_id},
            room=f"conv_{conv_id}",
            skip_sid=sid,
        )


@sio.event
async def typing_stop(sid, data):
    user_id = sid_to_user.get(sid)
    if not user_id:
        return
    conv_id = data.get("conversation_id")
    if conv_id:
        await sio.emit(
            "typing_stop",
            {"user_id": user_id, "conversation_id": conv_id},
            room=f"conv_{conv_id}",
            skip_sid=sid,
        )


# ────────────────────────────────────────────
# Read receipts
# ────────────────────────────────────────────

@sio.event
async def message_read(sid, data):
    user_id = sid_to_user.get(sid)
    if not user_id:
        return
    conv_id = data.get("conversation_id")
    if not conv_id:
        return

    db = SessionLocal()
    try:
        from ..services.message_service import MessageService
        MessageService(db).mark_messages_read(conv_id, user_id)
        await sio.emit(
            "message_read",
            {"user_id": user_id, "conversation_id": conv_id},
            room=f"conv_{conv_id}",
            skip_sid=sid,
        )
    finally:
        db.close()


# ────────────────────────────────────────────
# Room management
# ────────────────────────────────────────────

@sio.event
async def join_conversation(sid, data):
    user_id = sid_to_user.get(sid)
    if not user_id:
        return
    conv_id = data.get("conversation_id")
    if not conv_id:
        return

    db = SessionLocal()
    try:
        if ConversationRepository(db).get_member(conv_id, user_id):
            await sio.enter_room(sid, f"conv_{conv_id}")
    finally:
        db.close()
