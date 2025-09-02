# Collab App (minimal demo)

This repo contains a minimal collaborative editor demo:
- Backend: Express + y-websocket + Postgres + Redis (presence + chat)
- Frontend: React + Yjs + Quill

## Quick start (using Docker Compose)
1. Copy `backend/.env.example` to `backend/.env` and edit if needed.
2. Run:
   ```
   docker compose up --build
   ```
3. Open the frontend at http://localhost:5173/login
4. Login with any username, create a doc, open same doc in another browser to see realtime editing.

## Notes
- This is a minimal demo for local testing. For production, add:
  - Proper WS authentication
  - Persist Yjs document snapshots (currently in-memory)
  - Rate-limiting and input sanitization
  - TLS, CORS hardening, and monitoring
