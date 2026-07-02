# Phase 1 Local Testing - Step by Step Commands

## Step 1: Navigate to Project

```powershell
cd "c:\Users\benpe\Documents\AAA Projects\Trudor Projects\chat-app"
```

## Step 2: Start PostgreSQL & Redis (Docker)

```powershell
cd backend
docker compose up -d
```

**Expected output:**
```
Creating forgelink_postgres ... done
Creating forgelink_redis ... done
```

**Wait 10-15 seconds for containers to be healthy**, then verify:

```powershell
docker compose ps
```

**Should see:**
```
NAME                    STATUS
forgelink_postgres      Up (healthy)
forgelink_redis         Up
```

If not healthy yet, wait a few more seconds and check again.

---

## Step 3: Setup Backend Database & Install Dependencies

Once containers are healthy:

```powershell
# Still in backend/ folder
npm install
```

**Then setup the database:**

```powershell
npx prisma migrate dev --name init
```

**When prompted to create a new database**, press `y` (yes).

**Then seed test data:**

```powershell
npm run prisma:seed
```

**Expected output:**
```
Seeding database...
✅ Seed completed!
Test accounts:
  - Admin: admin@localhost / Admin123!
  - Manager: manager@localhost / Manager123!
  - User: user@localhost / User123!
```

---

## Step 4: Start Backend Dev Server

In the same terminal (still in `backend/` folder):

```powershell
npm run dev
```

**Expected output:**
```
✅ ForgeLink Backend running on http://localhost:4000
✅ Socket.io listening on port 4000
```

**Leave this running.** Open a new PowerShell terminal for the next step.

---

## Step 5: Setup Frontend in New Terminal

In the new PowerShell window:

```powershell
cd "c:\Users\benpe\Documents\AAA Projects\Trudor Projects\chat-app\frontend"
npm install
```

Once done:

```powershell
npm run dev
```

**Expected output:**
```
  VITE v5.x.x  ready in xxx ms

  ➜  Local:   http://localhost:5173/
  ➜  press h + enter to show help
```

---

## Step 6: Test Phase 1 Auth Flow

Open your browser to: **http://localhost:5173**

### Test 1: Login with existing account

1. Click the login form
2. Email: `admin@localhost`
3. Password: `Admin123!`
4. Click "Sign In"

**Expected:** You should be redirected to `/dashboard` and see:
- ForgeLink header with logo
- Your name "Admin User" in top right
- Role badge "superuser"
- "# General" room in left sidebar
- Message input disabled (Phase 2 coming)

### Test 2: Logout

1. Click the red logout icon (⊠) in top right
2. **Expected:** Redirected to `/login`

### Test 3: Signup a new account

1. Click "Sign up" link
2. Name: `Test User`
3. Email: `testuser@localhost` (or `testuser@company.com`)
4. Password: `TestPass123!`
5. Confirm: `TestPass123!`
6. Click "Create Account"

**Expected:** You're logged in and redirected to `/dashboard`

### Test 4: Try invalid email

1. Go to `/signup`
2. Email: `testuser@invalid.com`
3. Password: `Test123!`
4. Submit

**Expected error:** "Email domain not allowed. Please use your corporate email."

---

## Step 7: Test Backend API (Optional)

In a third terminal, test the backend directly:

```powershell
# Check health
curl http://localhost:3001/health

# Should return:
# {"status":"ok"}
```

Try login:

```powershell
$body = @{
    email = "admin@localhost"
    password = "Admin123!"
} | ConvertTo-Json

curl -Method POST `
  -Uri "http://localhost:3001/api/auth/login" `
  -Headers @{"Content-Type"="application/json"} `
  -Body $body
```

**Expected:** Returns JSON with `user`, `accessToken`, `refreshToken`

---

## Troubleshooting

**Problem: Port 5173 already in use**

```powershell
netstat -ano | findstr :5173
taskkill /PID <PID> /F
```

**Problem: Port 3001 already in use**

```powershell
netstat -ano | findstr :3001
taskkill /PID <PID> /F
```

**Problem: Docker containers not starting**

```powershell
docker-compose logs postgres
docker-compose logs redis
```

**Problem: PostgreSQL migration fails**

```powershell
# Reset everything (WARNING: deletes all data)
npx prisma migrate reset
npm run prisma:seed
```

**Problem: Can't connect to database**

```powershell
# Check if containers are actually running
docker ps

# If not, restart:
docker-compose down
docker-compose up -d
```

---

## Summary

Once all steps pass:

✅ Docker containers healthy  
✅ Backend running on :3001  
✅ Frontend running on :5173  
✅ Can login with test accounts  
✅ Can signup new accounts (domain validated)  
✅ Dashboard loads  
✅ Logout works  

**Phase 1 is complete and verified!**

Next: We'll push to GitHub and set up Cloudflare Pages + Railway.
