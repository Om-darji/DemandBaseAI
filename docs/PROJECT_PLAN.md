# MarketPulse Project Plan & Implementation Roadmap

**Project:** MarketPulse – AI-Powered B2B Sales & Marketing Intelligence Platform  
**Scenario:** GemCraft ERP (ERP software for jewellery manufacturers, wholesalers, and retailers)  
**Last Updated:** 2026-12-09 (Phase 0)

---

## 1. Repository Audit Summary (Phase 0)

| Item | Observed State | Notes |
|---|---|---|
| **Git Repository** | Initialized (`origin`: `https://github.com/Om-darji/DemandBaseAI.git`) | Single initial commit `5ea4e75` containing empty `readme.md` |
| **Branches** | `main`, `develop` (created from `main`), `docs/phase-0-planning` | No application branches existed prior to Phase 0 |
| **Application Code** | None (`client/`, `server/`, `demo-website/` missing) | Greenfield MERN build |
| **Runtime Environment** | Node.js `v26.1.0`, npm `11.13.0`, Homebrew present | Ready for JS/MERN scaffolding |
| **Missing Local Tools** | `mongod` not found, `gh` CLI not found | Requires MongoDB Atlas or local MongoDB install before Phase 1 DB verification; PRs can be pushed and opened via GitHub UI or after `gh` setup |

---

## 2. Phase-by-Phase Roadmap & Completion Criteria

| Phase | Name | Branch | Key Deliverables | Status |
|---|---|---|---|---|
| **0** | Repository Audit & Project Planning | `docs/phase-0-planning` | `README.md`, `docs/PROJECT_PLAN.md`, `ARCHITECTURE.md`, `DATABASE_SCHEMA.md`, `ER_DIAGRAM.md`, `ROLE_PERMISSIONS.md`, `API_DOCUMENTATION.md`, `DECISIONS.md`, `TESTING_STRATEGY.md`, `DEPLOYMENT.md`, `DEVELOPMENT_LOG.md`, `CHANGELOG.md`, `CONTRIBUTING.md`, PR template | **Completed** |
| **1** | Project Foundation & Env Setup | `feature/project-foundation` | `client/` (Vite + React + Tailwind v4 + Axios), `server/` (Express + Mongoose + health check + error handler), `.env.example`, `.gitignore`, ESLint/Prettier, Jest + Vitest smoke tests | **Completed (Pending PR Review)** |
| **2** | Database Models & Backend Foundation | `feature/database-models` | All 9 Mongoose models, schema validation, indexes, response utilities, request validators, seed/CRUD smoke tests | Planned |
| **3** | Frontend Foundation & Design System | `feature/frontend-foundation` | Responsive app shell, sidebar & topbar, reusable UI primitives (Table, Modal, Badge, Card, Form controls), React Router setup, initial dashboard layout | Planned |
| **4** | Authentication & RBAC | `feature/authentication`, `feature/rbac` | Register, login, logout, `bcrypt`, JWT auth middleware, centralized `authorize` & ownership middleware, profile & password change, protected routes, auth/RBAC tests | Planned |
| **5** | Company Management | `feature/company-management` | Company CRUD & archive, search, multi-filter (industry, location, size, status, intent tier), sort (intent score, revenue), backend pagination, UI & API tests | Planned |
| **6** | Contact & Lead Management | `feature/contact-management`, `feature/lead-management` | Contact CRUD linked to companies; Lead CRUD, assignment, 7-stage status workflow, notes, follow-up scheduling, role-scoped lead access, tests | Planned |
| **7** | Website Activity Tracking | `feature/activity-tracking` | `demo-website/` (GemCraft ERP 6-page site + brochure download), visitor/session IDs, deduplicated event ingestion API, company activity timeline UI, tests | Planned |
| **8** | Buying Intent Scoring Engine | `feature/intent-scoring` | Dedicated `intentScoringService`, configurable scoring rules, 0–100 normalization, Low/Medium/High classification, score breakdowns, unit & integration tests | Planned |
| **9** | Marketing Campaign Management | `feature/campaign-management` | Campaign CRUD/archive, target audience filter, `CampaignAccounts` selection, campaign status & analytics (targeted companies/contacts, enquiries, conversions, rate), tests | Planned |
| **10** | Analytics Dashboard | `feature/analytics-dashboard` | MongoDB aggregation pipelines for 8 KPIs & 6 required charts, role-filtered analytics, Recharts frontend integration, API & component tests | Planned |
| **11** | Task Management & Notifications | `feature/task-management`, `feature/realtime-notifications` | Task CRUD, assignment, due dates, overdue/pending views; Notification model, event-driven triggers, Socket.IO real-time delivery, read/unread state, tests | Planned |
| **12** | Integration, Security & QA | `fix/*`, `test/*` | Full E2E verification across 4 roles, edge-case & security audit, dead-code removal, Postman collection, passing lint/build/test suites | Planned |
| **13** | Deployment & Final Docs | `feature/deployment`, `release/v1.0.0` | Production env & CORS config, deployed frontend/backend/DB, smoke tests, screenshots, finalized docs & release PR to `main` | Planned |

---

## 3. Initial Task Breakdown (Phase 0 -> Phase 1 Transition)

### Phase 0 Tasks
- [x] Inspect repository, commit history, branches, and local runtime tools
- [x] Create `develop` branch and `docs/phase-0-planning` branch
- [x] Author initial `README.md` and `docs/PROJECT_PLAN.md`
- [x] Document system architecture & API conventions (`ARCHITECTURE.md`, `API_DOCUMENTATION.md`)
- [x] Document centralized RBAC permissions (`ROLE_PERMISSIONS.md`)
- [x] Design 9 MongoDB collections, indexes, and ER diagram (`DATABASE_SCHEMA.md`, `ER_DIAGRAM.md`)
- [x] Set up `DECISIONS.md`, `TESTING_STRATEGY.md`, `DEPLOYMENT.md`, `DEVELOPMENT_LOG.md`, `CHANGELOG.md`, `CONTRIBUTING.md`, `.github/PULL_REQUEST_TEMPLATE.md`
- [x] Commit Phase 0 deliverables and prepare planning PR targeting `develop`

### Phase 1 Immediate Prerequisites
1. Confirm MongoDB target (MongoDB Atlas connection string or local MongoDB Community installation via Homebrew/Docker).
2. Scaffold `server/` with Express, Mongoose, `dotenv`, `cors`, `helmet`, `express-rate-limit`, `morgan`, and health check `GET /api/v1/health`.
3. Scaffold `client/` with Vite + React (JavaScript), React Router, Tailwind CSS, and Axios client.

---

## 4. Git Branch & PR Strategy

- **`main`**: Production-ready, stable releases only. Receives PRs exclusively from `release/*` or `develop` after Phase 12/13 verification.
- **`develop`**: Default integration branch for all completed features.
- **Topic Branches** (created from `develop`, merged back via reviewed PRs):
  - `docs/*` — planning and documentation updates (e.g., `docs/phase-0-planning`)
  - `feature/*` — scoped module implementations (e.g., `feature/project-foundation`, `feature/database-models`, `feature/authentication`)
  - `fix/*` — bug fixes
  - `refactor/*` — structural improvements without behavior changes
  - `release/*` — release hardening prior to merging into `main`
- **Commit Standard:** Conventional Commits (`feat:`, `fix:`, `docs:`, `test:`, `refactor:`, `chore:`).

---

## 5. Risks, Dependencies & Mitigations

| Risk / Dependency | Impact | Mitigation |
|---|---|---|
| **No local `mongod` binary detected** | Cannot run live MongoDB integration checks locally without Atlas or local MongoDB install | Prompt user prior to Phase 1/2 to either install `mongodb-community` via Homebrew or provide a MongoDB Atlas test URI; use `mongodb-memory-server` for isolated automated backend tests if needed |
| **No `gh` CLI installed & network sandbox** | Automated PR creation via CLI is unavailable | Prepare clean branches, commits, and full PR descriptions locally; provide exact push/PR commands or allow user-authorized push |
| **Duplicate visitor activity events** | Inflated intent scores from double-clicks, page reloads, or retries | Enforce idempotency key / `(visitorId, sessionId, eventType, page, timeWindowBucket)` uniqueness check in Activity ingestion service |
| **Inconsistent RBAC checks across endpoints** | Unauthorized data exposure if role checks are ad hoc | Centralize permission matrix in `server/config/permissions.js` + `authorize()` and `scopeQuery()` middleware |
| **Case-insensitive macOS filesystem (`readme.md` vs `README.md`)** | Git tracking ambiguity if lowercase `readme.md` remains | Explicitly `git rm readme.md` and commit uppercase `README.md` on `docs/phase-0-planning` |
