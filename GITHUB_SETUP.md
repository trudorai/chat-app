# GitHub & Deployment Setup

## GitHub Setup (When Ready)

Once Phase 1 is tested and working locally, push to trudor.ai repo:

```powershell
cd chat-app

# Initialize git (if not already done)
git init
git add .
git commit -m "feat: ForgeLink Phase 1 - Auth scaffolding"

# Add remote (replace YOUR_USERNAME with actual trudor.ai repo)
git remote add origin https://github.com/trudor-ai/chat-app.git
git branch -M main
git push -u origin main
```

## Environment Variables for Deployment

### Cloudflare Pages (Frontend)

Set these in Cloudflare Pages environment variables:

```
VITE_API_URL=https://api.chat.trudor.ai
```

### Railway (Backend)

Set these in Railway environment variables:

```
DATABASE_URL=postgresql://user:pass@host/forgelink
REDIS_URL=redis://host:6379
JWT_SECRET=<generate-a-secure-random-string>
ALLOWED_EMAIL_DOMAINS=trudor.ai,company.com
NODE_ENV=production
CORS_ORIGIN=https://chat.trudor.ai,https://chat.trudor.ai:443
PORT=3001
```

## Deployment Steps (After Phase 1 Testing)

1. **Connect Cloudflare Pages:**
   - Go to cloudflare.com → Pages
   - Connect your GitHub repo (trudor-ai/chat-app)
   - Build command: `cd frontend && npm run build`
   - Build output: `frontend/dist`
   - Add environment variable: `VITE_API_URL=https://api.chat.trudor.ai`
   - Deploy to `chat.trudor.ai`

2. **Connect Railway (Backend):**
   - Go to railway.app → New Project → GitHub
   - Select `trudor-ai/chat-app`
   - Add PostgreSQL plugin
   - Add Redis plugin
   - Deploy backend from `backend` folder
   - Set environment variables
   - Note the Railway backend URL, update Cloudflare `VITE_API_URL`

3. **DNS on Cloudflare:**
   - `chat.trudor.ai` → CNAME to Cloudflare Pages
   - `api.chat.trudor.ai` → CNAME to Railway

---

**For now:** Focus on local testing. Skip this until Phase 1 is confirmed working.
