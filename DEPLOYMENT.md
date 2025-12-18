# Cloud Deployment Guide (Future Enhancement)

This document outlines how to deploy the Liquid Typography News Visualization to production when ready.

## Current Status

✅ **Fully functional locally** with Docker Compose
🔮 **Cloud deployment** is a nice-to-have for the future

---

## Recommended Architecture

### Option 1: Separate Services (Recommended)

**Frontend:** Vercel or Netlify
- Static React build deployed to CDN
- Environment variable for API URL
- Automatic deploys from Git
- Free tier available

**Backend:** Railway or Render
- Docker container deployment
- Automatic scaling
- Managed PostgreSQL addon
- Managed Redis addon
- ~$20-30/month

**Database:** Railway PostgreSQL or Neon
- Managed PostgreSQL with pgvector support
- Automatic backups
- Connection pooling
- ~$10-15/month

### Option 2: All-in-One

**Railway (Simplest)**
- Deploy entire docker-compose.yml
- All services in one project
- Single domain
- ~$30-40/month

---

## Step-by-Step Deployment (Railway)

### 1. Prepare Repository

```bash
# Create Git repository
git init
git add .
git commit -m "Initial commit"

# Push to GitHub
gh repo create NewsArtVisuals --public
git remote add origin https://github.com/yourusername/NewsArtVisuals.git
git push -u origin main
```

### 2. Deploy Backend to Railway

1. Go to https://railway.app
2. Click "New Project" → "Deploy from GitHub repo"
3. Select `NewsArtVisuals` repository
4. Railway will detect `docker-compose.yml`
5. Add services:
   - PostgreSQL (from Railway marketplace)
   - Redis (from Railway marketplace)
   - Backend (from Dockerfile)

### 3. Configure Environment Variables

In Railway dashboard, add to backend service:

```env
DATABASE_URL=${POSTGRES_URL}  # Railway provides this
REDIS_URL=${REDIS_URL}        # Railway provides this
API_HOST=0.0.0.0
API_PORT=8000
CORS_ORIGINS=https://your-frontend.vercel.app
SCRAPE_SCHEDULE=0 0 * * 0
MAX_ARTICLES_PER_SOURCE=50
```

### 4. Deploy Frontend to Vercel

```bash
cd frontend

# Install Vercel CLI
npm i -g vercel

# Deploy
vercel --prod

# Or connect GitHub repo at vercel.com
```

Add environment variable:
```env
VITE_API_URL=https://your-backend.railway.app
```

Update `frontend/src/hooks/useNewsData.ts`:
```typescript
const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';
```

### 5. Update CORS

Update backend `app/main.py`:
```python
CORS_ORIGINS = os.getenv("CORS_ORIGINS", "").split(",")
```

Set Railway env var:
```
CORS_ORIGINS=https://your-app.vercel.app,https://your-app-preview.vercel.app
```

### 6. Initialize Database

```bash
# SSH into Railway backend
railway run bash

# Run migrations
alembic upgrade head

# Generate demo data
python ../mock_data/generate_demo_data.py

# Exit
exit
```

### 7. Verify Deployment

- Backend health: `https://your-backend.railway.app/api/health`
- API docs: `https://your-backend.railway.app/docs`
- Frontend: `https://your-app.vercel.app`

---

## Alternative: Render.com

### Backend (Render Web Service)

1. Create new Web Service from GitHub
2. Select repository
3. Configure:
   - Build Command: `cd backend && pip install -r requirements.txt && python -m spacy download en_core_web_lg`
   - Start Command: `cd backend && uvicorn app.main:app --host 0.0.0.0 --port $PORT`
   - Environment: Docker or Python 3.11

### Database (Render PostgreSQL)

1. Create PostgreSQL instance
2. Add pgvector extension:
   ```sql
   CREATE EXTENSION IF NOT EXISTS vector;
   ```

### Redis (Render Redis)

1. Create Redis instance
2. Copy connection URL

---

## Cost Estimates

### Railway (Recommended for Simplicity)
- Backend: $10/month (512MB RAM)
- PostgreSQL: $10/month (1GB storage)
- Redis: $5/month
- **Total: ~$25/month**
- Plus free credits on signup

### Render
- Backend: $7/month (512MB RAM)
- PostgreSQL: $7/month
- Redis: $10/month (via Redis Labs)
- **Total: ~$24/month**

### Vercel (Frontend)
- **Free** for personal projects
- $20/month for Pro (if needed)

### Free Tier Options
- **Render:** 750 hours/month free (can host backend)
- **Neon:** Free PostgreSQL with 500MB
- **Upstash:** Free Redis with 10k commands/day
- **Vercel:** Unlimited frontend deploys

---

## Performance Optimizations for Production

### Backend

1. **Model Caching**
   - Pre-download models in Docker build
   - Use persistent volume for model cache
   - Warm up models on startup

2. **Database Connection Pooling**
   - Configure SQLAlchemy pool size
   - Use pgbouncer for connection pooling
   - Index frequently queried columns

3. **Redis Caching**
   - Cache visualization data (2 hour TTL)
   - Cache keyword lists per week
   - Invalidate on new scrapes

### Frontend

1. **Code Splitting**
   ```typescript
   // Lazy load Three.js components
   const FluidCanvas = lazy(() => import('./components/FluidCanvas'));
   ```

2. **Asset Optimization**
   - Compress textures
   - Use CDN for static assets
   - Enable gzip compression

3. **Performance Monitoring**
   - Add Sentry for error tracking
   - Use Web Vitals for metrics
   - Monitor FPS in production

---

## Security Considerations

### Backend

1. **Rate Limiting**
   ```python
   from slowapi import Limiter
   
   limiter = Limiter(key_func=get_remote_address)
   
   @app.get("/api/scrape/trigger")
   @limiter.limit("5/hour")
   async def trigger_scrape():
       ...
   ```

2. **Authentication** (if needed)
   - Add API keys for scrape endpoint
   - Use JWT for admin access
   - Implement RBAC

3. **HTTPS Only**
   - Force HTTPS redirects
   - Set secure cookies
   - Update CORS to HTTPS origins

### Database

1. **Backup Strategy**
   - Daily automated backups
   - Point-in-time recovery
   - Backup retention policy

2. **Connection Security**
   - Use SSL connections
   - Rotate credentials
   - Limit IP access

---

## Monitoring & Logging

### Application Monitoring

**Recommended: Sentry**
```python
# backend/app/main.py
import sentry_sdk

sentry_sdk.init(
    dsn=os.getenv("SENTRY_DSN"),
    traces_sample_rate=1.0,
)
```

### Uptime Monitoring

**Recommended: UptimeRobot** (Free)
- Monitor `/api/health` endpoint
- Alert on downtime
- Status page

### Logs

**Railway:** Built-in log viewer
**Render:** Logs in dashboard
**Custom:** Use Papertrail or Logflare

---

## CI/CD Pipeline

### GitHub Actions

`.github/workflows/deploy.yml`:
```yaml
name: Deploy

on:
  push:
    branches: [main]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - name: Run backend tests
        run: |
          cd backend
          pip install -r requirements.txt
          pytest

  deploy-frontend:
    needs: test
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - name: Deploy to Vercel
        run: vercel --prod --token=${{ secrets.VERCEL_TOKEN }}

  deploy-backend:
    needs: test
    runs-on: ubuntu-latest
    steps:
      - name: Deploy to Railway
        run: railway up
```

---

## Domain Setup

### Custom Domain

1. **Buy domain** (Namecheap, Google Domains)
   - Example: `newsvis.art`

2. **Frontend:** Point to Vercel
   ```
   A     @       76.76.21.21
   CNAME www     cname.vercel-dns.com
   ```

3. **Backend:** Point to Railway
   ```
   CNAME api     your-backend.up.railway.app
   ```

4. **Update CORS**
   ```env
   CORS_ORIGINS=https://newsvis.art,https://www.newsvis.art
   ```

---

## Scaling Considerations

### When to Scale

Monitor these metrics:
- Response time > 500ms
- CPU usage > 80%
- Memory usage > 90%
- Queue depth increasing

### Horizontal Scaling

1. **Backend:**
   - Add more instances behind load balancer
   - Use Redis for session storage
   - Stateless API design

2. **Database:**
   - Read replicas for queries
   - Connection pooling
   - Query optimization

3. **Frontend:**
   - CDN already handles scaling
   - No action needed

### Vertical Scaling

Increase Railway plan:
- 1GB RAM: $10/month
- 2GB RAM: $20/month
- 4GB RAM: $40/month

---

## Maintenance

### Weekly
- [ ] Check error logs
- [ ] Monitor API response times
- [ ] Verify scheduled scrapes running

### Monthly
- [ ] Review database size
- [ ] Update dependencies
- [ ] Check security advisories
- [ ] Analyze usage patterns

### Quarterly
- [ ] Database backup restore test
- [ ] Performance benchmarking
- [ ] Cost optimization review

---

## Rollback Plan

If deployment fails:

1. **Frontend:** Revert to previous Vercel deployment
2. **Backend:** Railway keeps previous builds, one-click rollback
3. **Database:** Restore from backup
4. **DNS:** TTL is 5 minutes, revert quickly

---

## Support Resources

- **Railway Discord:** https://discord.gg/railway
- **Vercel Support:** https://vercel.com/support
- **Render Community:** https://community.render.com
- **Three.js Discord:** https://discord.gg/threejs

---

## Summary

**For MVP:** Keep running locally with Docker Compose

**When ready for production:**
1. Push to GitHub
2. Deploy backend to Railway ($25/month)
3. Deploy frontend to Vercel (free)
4. Set environment variables
5. Initialize database
6. Point custom domain
7. Monitor with Sentry + UptimeRobot

**Total time:** ~2-3 hours
**Monthly cost:** ~$25-30
**Effort:** Low (managed services handle most ops)

---

**The local setup is production-ready. Cloud deployment is just a nice-to-have when you want to share publicly!**


