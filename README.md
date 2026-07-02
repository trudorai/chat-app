# ForgeLink

A secure, professional internal collaboration + remote support platform with desktop (Tauri) and web portal.

## Features

- Domain-restricted team chat (corporate email only)
- Real-time messaging with Socket.io
- Role-based access control (user, room_admin, superuser)
- Admin-created persistent rooms + user-created side chats/DMs
- @mention pings with desktop notifications
- Emoji reactions
- Message archiving & search
- Remote desktop viewer (superuser feature, view-only via WebRTC)
- Works as Windows desktop app (.exe) and web portal

## Tech Stack

**Frontend:** Tauri v2 + Vite + React 19 + TypeScript + Tailwind + shadcn/ui  
**Backend:** Node.js + Hono + Socket.io + Prisma + PostgreSQL  
**Other:** Redis (presence), JWT auth, bcrypt

## Project Structure

```
chat-app/
├── backend/           # Node.js + Hono server
│   ├── src/
│   ├── prisma/        # Database schema
│   └── docker-compose.yml
├── frontend/          # Tauri + React + Vite
│   ├── src/
│   └── src-tauri/
└── README.md
```

## Quick Start

### Phase 1: Scaffolding & Auth

1. **Start PostgreSQL:**
   ```bash
   cd backend
   docker-compose up -d
   ```

2. **Backend setup:**
   ```bash
   cd backend
   npm install
   npx prisma migrate dev --name init
   npm run dev
   ```
   Runs on `http://localhost:3001`

3. **Frontend setup:**
   ```bash
   cd frontend
   npm install
   npm run dev
   ```
   Web: `http://localhost:5173`  
   Desktop: `npm run tauri dev`

4. **Test Auth:**
   - Sign up: email `testuser@localhost`, password `Test123!`
   - Backend validates domain from `ALLOWED_EMAIL_DOMAINS` in `.env`
   - JWT tokens stored in localStorage (web) / Tauri store (desktop)

## Environment Variables

### Backend (.env)

```
DATABASE_URL=postgresql://forgelink:forgelink@localhost:5432/forgelink
REDIS_URL=redis://localhost:6379
JWT_SECRET=your-super-secret-key-change-in-production
ALLOWED_EMAIL_DOMAINS=localhost,company.com
NODE_ENV=development
CORS_ORIGIN=http://localhost:5173,http://localhost:3000
```

## Architecture

- **Auth Flow:** Email + password → JWT access + refresh tokens
- **Real-time:** Socket.io for messaging, presence, notifications
- **Roles:** Enforced on backend for all sensitive operations
- **Database:** Prisma migrations, fully normalized schema

## Phase Roadmap

1. ✅ Scaffolding & Auth
2. Core Real-time Chat
3. Roles, Admin Panel & User Management
4. Side Chats / DMs + Room Archiving
5. Pings + Notifications (Hot Pop)
6. Emoji Reactions
7. Remote Desktop Viewer (Superuser)
8. Polish, Self-hosting & Packaging
