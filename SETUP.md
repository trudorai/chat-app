# ForgeLink Phase 1 - Setup & Running Guide

## Folder Structure

```
chat-app/
├── backend/
│   ├── src/
│   │   ├── index.ts                 # Main server entry
│   │   ├── lib/
│   │   │   ├── auth.ts              # Password hashing, JWT, domain validation
│   │   │   └── prisma.ts            # DB client
│   │   ├── middleware/
│   │   │   └── auth.ts              # JWT auth middleware
│   │   ├── routes/
│   │   │   ├── auth.ts              # POST /signup, /login, /refresh, GET /me
│   │   │   ├── users.ts             # User management (admin)
│   │   │   ├── rooms.ts             # Room CRUD
│   │   │   └── messages.ts          # Message history + reactions
│   │   └── socket/
│   │       └── index.ts             # Socket.io event handlers
│   ├── prisma/
│   │   ├── schema.prisma            # Database schema
│   │   └── seed.ts                  # Seed test data
│   ├── package.json
│   ├── tsconfig.json
│   ├── docker-compose.yml
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── main.tsx                 # React entry
│   │   ├── App.tsx                  # Routes
│   │   ├── index.css                # Tailwind
│   │   ├── pages/
│   │   │   ├── LoginPage.tsx
│   │   │   ├── SignupPage.tsx
│   │   │   └── DashboardPage.tsx
│   │   ├── lib/
│   │   │   └── api.ts               # Axios + auto-token refresh
│   │   └── store/
│   │       └── auth.ts              # Zustand auth store
│   ├── index.html
│   ├── vite.config.ts
│   ├── tsconfig.json
│   ├── package.json
│   ├── postcss.config.js
│   └── .env.example
└── README.md
```

## Quick Start (Local Development)

### Prerequisites

- Node.js 18+
- Docker & Docker Compose
- Git

### 1. Start PostgreSQL & Redis

```bash
cd backend
docker-compose up -d
# Wait for containers to be healthy (~10s)
```

### 2. Setup Backend

```bash
cd backend
npm install

# Setup database and seed test data
npx prisma migrate dev --name init
npm run prisma:seed

# Start dev server
npm run dev
```

Backend runs on `http://localhost:3001`

**Test the health check:**
```bash
curl http://localhost:3001/health
# Response: {"status":"ok"}
```

### 3. Setup Frontend

In a new terminal:

```bash
cd frontend
npm install
npm run dev
```

Frontend runs on `http://localhost:5173`

### 4. Test Login

Open http://localhost:5173 in your browser.

**Use any of these test accounts:**

| Email | Password | Role |
|-------|----------|------|
| admin@localhost | Admin123! | superuser |
| manager@localhost | Manager123! | room_admin |
| user@localhost | User123! | user |

Or sign up a new account with your email (change `ALLOWED_EMAIL_DOMAINS` in backend `.env` if needed).

### 5. (Optional) Test Backend Endpoints

```bash
# Sign up
curl -X POST http://localhost:3001/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@localhost",
    "password": "Test123!",
    "name": "Test User"
  }'

# Login
curl -X POST http://localhost:3001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@localhost",
    "password": "Admin123!"
  }'

# Get current user (replace TOKEN with your accessToken)
curl http://localhost:3001/api/users \
  -H "Authorization: Bearer TOKEN"
```

## Environment Variables

### Backend `.backend/.env`

```env
DATABASE_URL=postgresql://forgelink:forgelink@localhost:5432/forgelink
REDIS_URL=redis://localhost:6379
JWT_SECRET=your-super-secret-key-change-in-production
ALLOWED_EMAIL_DOMAINS=localhost,company.com
NODE_ENV=development
CORS_ORIGIN=http://localhost:5173,http://localhost:3000,tauri://localhost
PORT=3001
```

### Frontend `frontend/.env.local`

```env
VITE_API_URL=http://localhost:3001/api
```

## Architecture Overview

### Authentication Flow

1. **Signup/Login** → Backend validates email domain (from `ALLOWED_EMAIL_DOMAINS`)
2. **Password hashing** → bcrypt (10 rounds)
3. **JWT tokens** → `accessToken` (15m) + `refreshToken` (7d)
4. **Token storage** → localStorage (web), Tauri secure store (desktop - Phase 8)
5. **Auto-refresh** → Axios interceptor refreshes on 401
6. **Protected routes** → Frontend guard + backend enforcement

### Real-time Communication (Coming Phase 2)

- Socket.io server on same port as HTTP (3001)
- Client connects with JWT token in `handshake.auth`
- Events: `join_room`, `send_message`, `leave_room`, `ping_received`, etc.

### Database

- **Prisma ORM** with PostgreSQL
- **Automatic migrations** with `prisma migrate dev`
- **Type-safe** queries with generated Prisma Client

## What's Working in Phase 1

✅ Email signup/login with domain whitelist  
✅ JWT auth (access + refresh tokens)  
✅ Role-based access control (user, room_admin, superuser)  
✅ User management endpoints  
✅ Room CRUD endpoints  
✅ Message history endpoints  
✅ Auth UI (login + signup pages)  
✅ Protected dashboard layout  
✅ Automatic token refresh  

## What's Coming in Phase 2

- Real-time messaging via Socket.io
- Typing indicators
- Online presence
- Message loading + pagination
- Room joining/switching

## Troubleshooting

**Port 5173 already in use?**
```bash
# Kill process on Windows
netstat -ano | findstr :5173
taskkill /PID <PID> /F
```

**PostgreSQL connection refused?**
```bash
# Check Docker containers
docker-compose ps

# View logs
docker-compose logs postgres
```

**Prisma migration issues?**
```bash
# Reset database (warning: deletes all data)
npx prisma migrate reset
```

**Can't sign up - "Email domain not allowed"?**
- Update `ALLOWED_EMAIL_DOMAINS` in `backend/.env`
- Restart backend (`npm run dev`)

---

## Next Steps

Once Phase 1 is running locally:
1. Push to GitHub (trudor.ai repo)
2. Set up Cloudflare Pages for frontend
3. Deploy backend (Railway, Render, or self-hosted)
4. Proceed to Phase 2: Real-time chat

See README.md for the full feature roadmap.
