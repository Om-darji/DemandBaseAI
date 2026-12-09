# MarketPulse Deployment Guide

**Last Updated:** 2026-12-09 (Phase 0 – Planned Deployment Architecture)

---

## 1. Target Production Topology

- **Database:** MongoDB Atlas (managed cluster with TLS and IP/user least-privilege credentials).
- **Backend (`server/`):** Node.js host supporting persistent WebSockets/Socket.IO (e.g., Render, Railway, or Fly.io).
- **Frontend (`client/`) & Demo Website (`demo-website/`):** Static SPA hosting with client-side fallback routing (e.g., Vercel, Netlify, or Render Static Sites).

---

## 2. Required Production Environment Variables

### Backend (`server/`)
- `NODE_ENV=production`
- `PORT`
- `MONGO_URI` (Atlas SRV connection string)
- `JWT_SECRET` (high-entropy random secret)
- `JWT_EXPIRES_IN` (e.g. `1d`)
- `CLIENT_ORIGIN` (exact HTTPS URL of deployed `client/`)
- `DEMO_SITE_ORIGIN` (exact HTTPS URL of deployed `demo-website/`)

### Frontend (`client/`) & Demo Website (`demo-website/`)
- `VITE_API_URL` (HTTPS backend base URL, e.g., `https://api.example.com/api/v1`)
- `VITE_SOCKET_URL` (HTTPS backend origin for Socket.IO)

---

## 3. Production Security Checklist (Phase 13 Gate)

- [ ] `NODE_ENV=production` disables stack traces in API error responses.
- [ ] CORS `origin` allowlist strictly matches deployed `CLIENT_ORIGIN` and `DEMO_SITE_ORIGIN` (no wildcard `*` with credentials).
- [ ] Rate limiting enabled on `/api/v1/auth/*` and `/api/v1/activities/track`.
- [ ] `helmet` headers enabled.
- [ ] HTTPS enforced on all deployed origins.
- [ ] Production smoke tests pass across all 4 user roles and demo-website activity tracking.
