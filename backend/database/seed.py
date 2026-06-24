"""
Database seeding: 10 users, 20 conversations (17 DMs + 3 groups), 500+ messages.
Runs only once (skipped if data already exists).
"""
import random
from datetime import datetime, timedelta
from uuid import uuid4

from .base import SessionLocal
from ..models.user import User
from ..models.conversation import Conversation, ConversationMember
from ..models.message import Message
from ..models.group import GroupSettings

# ─────────────────────────────────────────────────────────
# Static seed data
# ─────────────────────────────────────────────────────────
SEED_USERS = [
    {"id": "user_01", "phone": "+15550101", "username": "sarah_chen",     "display_name": "Sarah Chen",     "bio": "Product Designer @ TechCorp 🎨"},
    {"id": "user_02", "phone": "+15550102", "username": "alex_rivera",    "display_name": "Alex Rivera",    "bio": "Software Engineer | Coffee addict ☕"},
    {"id": "user_03", "phone": "+15550103", "username": "marcus_johnson", "display_name": "Marcus Johnson", "bio": "DevOps Engineer 🚀 Building the future"},
    {"id": "user_04", "phone": "+15550104", "username": "priya_sharma",   "display_name": "Priya Sharma",   "bio": "Full-Stack Dev | React ⚛️ enthusiast"},
    {"id": "user_05", "phone": "+15550105", "username": "david_kim",      "display_name": "David Kim",      "bio": "Backend Engineer @ StartupXYZ 💻"},
    {"id": "user_06", "phone": "+15550106", "username": "emily_watson",   "display_name": "Emily Watson",   "bio": "UI/UX Designer | Making things beautiful ✨"},
    {"id": "user_07", "phone": "+15550107", "username": "james_obrien",   "display_name": "James O'Brien",  "bio": "CTO | Scalable systems 🏗️"},
    {"id": "user_08", "phone": "+15550108", "username": "lisa_park",      "display_name": "Lisa Park",      "bio": "Data Scientist | ML researcher 🤖"},
    {"id": "user_09", "phone": "+15550109", "username": "carlos_mendez",  "display_name": "Carlos Mendez",  "bio": "Mobile Dev | iOS & Android 📱"},
    {"id": "user_10", "phone": "+15550110", "username": "demo_user",      "display_name": "You (Demo)",     "bio": "SignalX demo account — log in as this user!"},
]

AVATAR_COLORS = [
    "#3A76F0", "#10B981", "#F59E0B", "#EF4444", "#8B5CF6",
    "#06B6D4", "#F97316", "#14B8A6", "#EC4899", "#6366F1",
]

DM_CONVERSATIONS = [
    # (other_user_id, messages_list)
    ("user_01", [
        ("user_01", "Hey! Just finished the new design system 🎨"),
        ("user_10", "Wow, that was fast! Can I see it?"),
        ("user_01", "Of course! Sharing it now 📎"),
        ("user_10", "This looks absolutely incredible, Sarah!"),
        ("user_01", "Thank you! Took me a whole week 😅"),
        ("user_10", "Worth every hour. Let's ship it!"),
        ("user_01", "Review call tomorrow morning? ☀️"),
        ("user_10", "10 AM works perfectly for me 👍"),
    ]),
    ("user_02", [
        ("user_10", "Alex, can you review my PR? #142"),
        ("user_02", "On it! Give me 20 mins ⏱️"),
        ("user_02", "Left some comments — nothing major"),
        ("user_10", "Thanks! Addressed them all ✅"),
        ("user_02", "LGTM! Merging now 🚀"),
        ("user_10", "Deployed to staging! Looks good"),
        ("user_02", "Production deploy at 5 PM?"),
        ("user_10", "Let's do it! 🎉"),
    ]),
    ("user_03", [
        ("user_03", "The new CI pipeline is live! 🔧"),
        ("user_10", "Awesome! Build times are way faster now"),
        ("user_03", "Down from 12 min to 3 min 🔥"),
        ("user_10", "That's incredible, Marcus!"),
        ("user_03", "Docker layer caching did the trick"),
        ("user_10", "Engineering magic ✨"),
    ]),
    ("user_04", [
        ("user_10", "Priya, need help with the auth hook"),
        ("user_04", "Sure! What's the issue?"),
        ("user_10", "Token refresh isn't working in SSR"),
        ("user_04", "Ah! Use getServerSideProps for that"),
        ("user_04", "I'll send you the snippet 📋"),
        ("user_10", "You're a lifesaver! 🙏"),
        ("user_04", "Anytime! That one tripped me up too 😄"),
    ]),
    ("user_05", [
        ("user_05", "Database migration is ready"),
        ("user_10", "Any breaking changes?"),
        ("user_05", "Nope, fully backward compatible ✅"),
        ("user_10", "Smooth! Running it now"),
        ("user_05", "All 47 tests passing 💚"),
        ("user_10", "Excellent work, David!"),
    ]),
    ("user_06", [
        ("user_06", "Check out these new icons I designed! 🎨"),
        ("user_10", "These are gorgeous, Emily!"),
        ("user_06", "Glad you like them! SVG format"),
        ("user_10", "Perfect for the web. Adding them now"),
        ("user_06", "Dark mode variants are ready too 🌙"),
        ("user_10", "You think of everything 😄"),
    ]),
    ("user_07", [
        ("user_07", "Quick sync about the architecture?"),
        ("user_10", "Sure! What's on your mind?"),
        ("user_07", "Thinking of moving to microservices"),
        ("user_10", "Interesting. Monolith is getting complex"),
        ("user_07", "Exactly. Let's discuss tradeoffs"),
        ("user_10", "I'll prep some notes for the call ✍️"),
    ]),
    ("user_08", [
        ("user_08", "The ML model accuracy jumped to 94%! 🤖"),
        ("user_10", "That's huge! What changed?"),
        ("user_08", "Better feature engineering + more data"),
        ("user_10", "When can we integrate it?"),
        ("user_08", "API is ready. Just needs testing 🧪"),
        ("user_10", "I'll start integration testing today"),
    ]),
    ("user_09", [
        ("user_09", "iOS app submitted to App Store! 📱"),
        ("user_10", "Finally! Fingers crossed for approval 🤞"),
        ("user_09", "Usually 24-48 hours"),
        ("user_10", "The beta testers loved it"),
        ("user_09", "Great feedback on the UI especially"),
        ("user_10", "Launch party when it's live? 🎊"),
        ("user_09", "Absolutely! 🥂"),
    ]),
]

OTHER_DM_PAIRS = [
    ("user_01", "user_02", [
        ("user_01", "Loved your presentation today! 👏"),
        ("user_02", "Thanks Sarah! Nervous but went well"),
        ("user_01", "Couldn't tell at all 😊"),
    ]),
    ("user_02", "user_03", [
        ("user_02", "The Docker setup is brilliant, Marcus"),
        ("user_03", "Thanks! Took some iteration"),
        ("user_02", "Works seamlessly on my machine too"),
    ]),
    ("user_03", "user_04", [
        ("user_03", "Need help with the Kubernetes config"),
        ("user_04", "Sure! What error are you seeing?"),
        ("user_03", "CrashLoopBackOff on the web pod"),
        ("user_04", "Check the readiness probe timeout 👀"),
    ]),
    ("user_04", "user_05", [
        ("user_04", "Your API response times are amazing!"),
        ("user_05", "Added Redis caching yesterday"),
        ("user_04", "That explains it! Nice work 🔥"),
    ]),
    ("user_05", "user_06", [
        ("user_06", "Can you optimize the DB for search?"),
        ("user_05", "Adding full-text indexes now"),
        ("user_06", "You're the best! 🙏"),
    ]),
    ("user_06", "user_07", [
        ("user_07", "The new design is client-ready?"),
        ("user_06", "Yes! Final round of polish done ✨"),
        ("user_07", "Sending it to the client today"),
    ]),
    ("user_07", "user_08", [
        ("user_07", "How's the data pipeline going?"),
        ("user_08", "Processing 1M events per hour now! 📊"),
        ("user_07", "Incredible scale. Great work Lisa"),
    ]),
    ("user_08", "user_09", [
        ("user_08", "Can the app send push for ML alerts?"),
        ("user_09", "Absolutely! FCM is already set up 🔔"),
        ("user_08", "Perfect, sending you the API spec"),
    ]),
]

GROUP_DATA = [
    {
        "id": "conv_grp_01",
        "name": "Team Alpha 🚀",
        "description": "Our core engineering team — shipping features daily",
        "admin_id": "user_07",
        "color": "#3A76F0",
        "members": ["user_07", "user_01", "user_02", "user_03", "user_04", "user_10"],
        "messages": [
            ("user_07",  "Morning team! Sprint review in 30 mins ☀️"),
            ("user_01",  "Ready! Just finishing the last slide 📊"),
            ("user_02",  "On my way to the conf room ☕"),
            ("user_03",  "Deployment is stable, all green ✅"),
            ("user_04",  "Frontend tests passing too 💚"),
            ("user_10",  "This sprint was our best yet!"),
            ("user_07",  "Agreed. Let's celebrate after the review 🎊"),
            ("user_01",  "Rooftop drinks? 🍹"),
            ("user_02",  "I'm in! 🙋"),
            ("user_03",  "Same! 🙋‍♂️"),
            ("user_04",  "Wouldn't miss it ✨"),
            ("user_10",  "See you all at 6! 🥂"),
            ("user_07",  "Next sprint planning is Monday 9 AM"),
            ("user_02",  "Already blocking the calendar 📅"),
            ("user_03",  "New infra proposal ready to share"),
            ("user_01",  "Can't wait to see it!"),
            ("user_04",  "Should we move to TypeScript 5?"),
            ("user_02",  "100% yes! Better type inference 💯"),
            ("user_10",  "Migration guide is in the wiki"),
            ("user_07",  "Let's ship it this sprint 🚀"),
        ],
    },
    {
        "id": "conv_grp_02",
        "name": "Design Squad ✨",
        "description": "Where beauty meets function",
        "admin_id": "user_01",
        "color": "#8B5CF6",
        "members": ["user_01", "user_06", "user_04", "user_10"],
        "messages": [
            ("user_01",  "New component library is live! 🎨"),
            ("user_06",  "The button variants are chef's kiss 😍"),
            ("user_04",  "Already integrating into the app"),
            ("user_10",  "The animations are so smooth!"),
            ("user_01",  "Used Framer Motion for everything"),
            ("user_06",  "Dark mode support?"),
            ("user_01",  "Of course! System preference aware 🌙"),
            ("user_04",  "This is going to wow the client"),
            ("user_10",  "Figma file updated with latest?"),
            ("user_01",  "Yes! Auto-layout everywhere ✅"),
            ("user_06",  "Design review at 3 PM today?"),
            ("user_04",  "I'll be there 👍"),
            ("user_10",  "Same, blocking it now 📅"),
        ],
    },
    {
        "id": "conv_grp_03",
        "name": "Book Club 📚",
        "description": "Monthly reads and thoughtful discussion",
        "admin_id": "user_08",
        "color": "#10B981",
        "members": ["user_08", "user_05", "user_09", "user_10", "user_02"],
        "messages": [
            ("user_08",  "This month: 'Clean Code' by Uncle Bob 📖"),
            ("user_05",  "Classic! Re-reading it for the 3rd time"),
            ("user_09",  "Never read it — excited!"),
            ("user_10",  "Chapter 3 blew my mind last time"),
            ("user_02",  "The naming chapter alone is gold"),
            ("user_08",  "Discussion Sunday at 4 PM?"),
            ("user_05",  "Works for me ✅"),
            ("user_09",  "Same! 🙋‍♂️"),
            ("user_10",  "I'll prepare some notes"),
            ("user_02",  "Great idea! I'll do the same"),
            ("user_08",  "Next month: 'Designing Data-Intensive Applications'"),
            ("user_05",  "The Kleppmann book? Excellent choice! 🔥"),
            ("user_09",  "Heard it's dense but worth it"),
            ("user_10",  "Absolutely worth it — changed how I think about DBs"),
        ],
    },
]


def _svg_avatar(initials: str, color: str) -> str:
    return (
        f"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='100' height='100'%3E"
        f"%3Crect width='100' height='100' rx='50' fill='{color.replace('#', '%23')}'/%3E"
        f"%3Ctext x='50' y='50' font-family='Inter,Arial' font-size='36' font-weight='700' "
        f"fill='white' text-anchor='middle' dominant-baseline='central'%3E{initials}%3C/text%3E"
        f"%3C/svg%3E"
    )


async def seed_database() -> None:
    db = SessionLocal()
    try:
        if db.query(User).first():
            print("[INFO] Seed data already present - skipping.")
            return

        print("[INFO] Seeding database ...")
        now = datetime.utcnow()

        # ── Users ────────────────────────────────────────────
        users: list[User] = []
        for i, ud in enumerate(SEED_USERS):
            initials = "".join(n[0].upper() for n in ud["display_name"].split()[:2])
            user = User(
                id=ud["id"],
                phone=ud["phone"],
                username=ud["username"],
                display_name=ud["display_name"],
                bio=ud["bio"],
                avatar=_svg_avatar(initials, AVATAR_COLORS[i % len(AVATAR_COLORS)]),
                is_profile_complete=True,
                is_online=random.random() > 0.4,
                last_seen=now - timedelta(minutes=random.randint(1, 180)),
            )
            db.add(user)
            users.append(user)
        db.commit()
        print(f"  [OK] {len(users)} users")

        # ── DM conversations with demo user ───────────────────
        total_messages = 0
        base = now - timedelta(days=7)

        for idx, (other_id, msg_list) in enumerate(DM_CONVERSATIONS):
            conv_id = f"conv_dm_{idx+1:02d}"
            conv_time = base + timedelta(hours=idx * 4)
            conv = Conversation(
                id=conv_id,
                type="direct",
                created_at=conv_time,
                updated_at=conv_time + timedelta(minutes=len(msg_list) * 3),
            )
            db.add(conv)
            db.flush()

            for uid in ["user_10", other_id]:
                db.add(ConversationMember(
                    id=str(uuid4()),
                    conversation_id=conv_id,
                    user_id=uid,
                    role="member",
                    unread_count=random.randint(0, 4) if uid == "user_10" else 0,
                ))

            for mi, (sender, content) in enumerate(msg_list):
                db.add(Message(
                    id=str(uuid4()),
                    conversation_id=conv_id,
                    sender_id=sender,
                    content=content,
                    type="text",
                    status="read",
                    created_at=conv_time + timedelta(minutes=mi * 2 + random.randint(0, 3)),
                ))
                total_messages += 1

        # ── Other DMs (between non-demo users) ────────────────
        for idx, (uid1, uid2, msg_list) in enumerate(OTHER_DM_PAIRS):
            conv_id = f"conv_dm_{idx+10:02d}"
            conv_time = base + timedelta(days=1, hours=idx * 5)
            conv = Conversation(
                id=conv_id,
                type="direct",
                created_at=conv_time,
                updated_at=conv_time + timedelta(hours=1),
            )
            db.add(conv)
            db.flush()
            for uid in [uid1, uid2]:
                db.add(ConversationMember(
                    id=str(uuid4()),
                    conversation_id=conv_id,
                    user_id=uid,
                    role="member",
                ))
            for mi, (sender, content) in enumerate(msg_list):
                db.add(Message(
                    id=str(uuid4()),
                    conversation_id=conv_id,
                    sender_id=sender,
                    content=content,
                    type="text",
                    status="delivered",
                    created_at=conv_time + timedelta(minutes=mi * 3),
                ))
                total_messages += 1

        db.commit()
        print(f"  [OK] {len(DM_CONVERSATIONS) + len(OTHER_DM_PAIRS)} DM conversations")

        # ── Group conversations ────────────────────────────────
        for gd in GROUP_DATA:
            conv = Conversation(
                id=gd["id"],
                type="group",
                created_at=now - timedelta(days=30),
                updated_at=now - timedelta(minutes=random.randint(5, 90)),
            )
            db.add(conv)
            db.flush()

            for uid in gd["members"]:
                role = "admin" if uid == gd["admin_id"] else "member"
                db.add(ConversationMember(
                    id=str(uuid4()),
                    conversation_id=gd["id"],
                    user_id=uid,
                    role=role,
                    unread_count=random.randint(0, 6) if uid == "user_10" else 0,
                ))

            initials = gd["name"][:2]
            db.add(GroupSettings(
                id=str(uuid4()),
                conversation_id=gd["id"],
                name=gd["name"],
                description=gd["description"],
                avatar=_svg_avatar(initials, gd["color"]),
                admin_id=gd["admin_id"],
            ))

            group_base = now - timedelta(days=14)
            for mi, (sender, content) in enumerate(gd["messages"]):
                db.add(Message(
                    id=str(uuid4()),
                    conversation_id=gd["id"],
                    sender_id=sender,
                    content=content,
                    type="text",
                    status="read",
                    created_at=group_base + timedelta(hours=mi * 0.4 + random.uniform(0, 0.3)),
                ))
                total_messages += 1

        db.commit()
        print(f"  [OK] {len(GROUP_DATA)} group conversations")
        print(f"  [OK] {total_messages} messages total")
        print("[SUCCESS] Seeding complete!")

    except Exception as exc:
        print(f"[ERROR] Seed error: {exc}")
        db.rollback()
        raise
    finally:
        db.close()
