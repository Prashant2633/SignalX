# SignalX — Modern Secure Messaging Platform

> "Private Conversations. Modern Engineering."

**SignalX** is a production-grade secure messaging web application designed to replicate Signal's design language, UX patterns, real-time communication flows, and privacy-focused user experience.

---

## Key Features

- **🔐 Robust Authentication**: OTP verification flow (fixed to `123456` for demo purposes) with JWT authorization and refresh tokens.
- **💬 Secure Direct & Group Messaging**: Seamless 1-to-1 DMs and multi-member group chats.
- **⚡ Real-time Sync**: Instant message delivery, typing indicators, read receipts, and online presence indicators powered by Socket.io.
- **🔄 Message Threading & Edits**: Reply to messages in a thread, edit messages, and delete messages with real-time sync across clients.
- **🌗 Custom Dark Mode**: Premium dark mode support that coordinates with system defaults or can be toggled manually.
- **🌱 Realistic Seed Data**: Automatically populates 10 active users, 20 unique conversations, and over 500 historical messages on backend startup.

---

## Tech Stack

### Backend
- **FastAPI**: Modern, fast ASGI web framework.
- **SQLAlchemy (SQLite)**: Database ORM and schema definitions.
- **python-socketio**: Reliable asynchronous WebSockets.
- **python-jose + passlib**: Secure JWT token signature and password hashing.

### Frontend
- **Next.js 15 (App Router)**: React production framework.
- **TypeScript**: Strict type definitions for core data models.
- **Tailwind CSS v4**: Beautiful utility-first CSS styling matching Signal design tokens.
- **Zustand**: Lightweight client-side state management.
- **TanStack React Query**: Server state cache, retry synchronization, and request lifecycle management.
- **Socket.io Client**: Real-time events connection management.

---

## Project Structure

```text
scaler/
├── backend/                  # FastAPI Application
│   ├── api/                  # API routes (auth, users, chats, groups)
│   ├── database/             # SQLite connection & DB seed script
│   ├── models/               # SQLAlchemy ORM models
│   ├── schemas/              # Pydantic validation schemas
│   ├── services/             # Business logic layer
│   ├── websocket/            # WebSockets managers and event handlers
│   └── main.py               # Combined FastAPI + Socket.io entry point
│
└── frontend/                 # Next.js Application
    ├── app/                  # Onboarding and Chat pages/routes
    ├── components/           # UI components (sidebar, chat area, settings)
    ├── lib/                  # WebSocket singleton client and QueryClient
    ├── services/             # Axios API client handlers
    ├── store/                # Zustand client state stores (auth, chat, socket)
    └── types/                # TypeScript interface contracts
```

---

## Setup & Running

### 1. Backend Server Setup
From the `backend` directory:

1. **Install Python dependencies**:
   ```bash
   pip install -r requirements.txt
   ```
2. **Start the FastAPI + Socket.io server**:
   ```bash
   uvicorn backend.main:app --reload --port 8000
   ```
   *The SQLite database will automatically initialize, create tables, and populate seed data.*

### 2. Frontend Client Setup
From the `frontend` directory:

1. **Install Node modules**:
   ```bash
   npm install
   ```
2. **Run the development server**:
   ```bash
   npm run dev
   ```
3. **Open the application**:
   Navigate to [http://localhost:3000](http://localhost:3000).

---

## Demo Credentials
Use the following seed users to test real-time chats:
- **Phone**: `+15555550001` to `+15555550010`
- **OTP**: `123456` (Hardcoded for all users)
