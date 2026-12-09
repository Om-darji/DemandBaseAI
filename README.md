# MarketPulse – AI-Powered B2B Sales & Marketing Intelligence Platform

> **Build. Analyze. Prioritize. Convert.**

MarketPulse is an educational B2B Account-Based Marketing (ABM) and go-to-market intelligence platform built on the MERN stack. Inspired by platforms like Demandbase, it helps B2B revenue teams track prospect accounts, capture website buyer engagement, compute buying intent scores, orchestrate targeted marketing campaigns, manage leads and follow-up tasks, receive real-time notifications, and monitor performance through role-aware analytics dashboards.

> [!NOTE]
> **Project Status:** **Phase 1 (Project Foundation & Environment Setup) Complete.** The `server/` Express/Mongoose API foundation and `client/` Vite + React + Tailwind CSS foundation are scaffolded and verified; domain models and business modules are scheduled across Phases 2–11.

---

## Demonstration Scenario

The demonstration scenario models a fictional B2B SaaS vendor—**GemCraft ERP**—that sells specialized Enterprise Resource Planning (ERP) software to **jewellery manufacturers, wholesalers, and retailers**. GemCraft ERP's sales and marketing teams use MarketPulse to monitor prospect accounts, score buying intent from visitor activity on the GemCraft ERP demonstration website, run ABM campaigns, and convert high-intent accounts into customers.

---

## Problem Statement

B2B sales and marketing teams often operate with fragmented spreadsheets and disconnected tools:
- Marketing teams lack visibility into which target accounts are actively researching solutions.
- Sales representatives spend time on cold outreach rather than prioritizing high-intent buyers.
- Managers lack unified, role-appropriate visibility into lead conversion pipelines, campaign ROI, and rep execution.

## Objectives

1. Centralize B2B company, contact, and lead management with strict backend and frontend role-based access control (RBAC).
2. Capture demonstration website visitor interactions and map known demonstration accounts without claiming invasive anonymous deanonymization.
3. Compute deterministic, configurable buying intent scores (0–100) with Low / Medium / High classification and transparent score breakdowns.
4. Enable Marketing Managers to target high-intent accounts with campaigns and measure conversion performance.
5. Provide real-time Socket.IO notifications and persistent task management for timely sales follow-ups.
6. Deliver real-time, MongoDB-aggregation-backed analytics dashboards tailored to each user role.

---

## Planned Features (By Module)

- **Module 1 – Authentication & User Management:** User registration, JWT login/logout, `bcrypt` password hashing, profile updates, password change, and Admin user/role management. *(Planned – Phase 4)*
- **Module 2 – Company & Account Management:** Company CRUD/archiving, search by name, filters (industry, location, size, status, intent level), sorting (intent score, revenue), and backend pagination. *(Planned – Phase 5)*
- **Module 3 – Contact & Lead Management:** Contact directory linked to companies, lead lifecycle (`New` → `Contacted` → `Qualified` → `Proposal` → `Negotiation` → `Converted` / `Lost`), rep assignment, notes, and follow-up scheduling. *(Planned – Phase 6)*
- **Module 4 – Website Activity & Visitor Tracking:** Separate GemCraft ERP demonstration website (Home, Product, Pricing, About, Contact, Brochure download) emitting deduplicated visitor/session activity events to the MarketPulse backend. *(Planned – Phase 7)*
- **Module 5 – Buying Intent Scoring Engine:** Configurable backend scoring service (`+5` to `+30` per event, normalized/capped at `100`), Low (`0–39`), Medium (`40–69`), High (`70–100`) classification, and score breakdowns. *(Planned – Phase 8)*
- **Module 6 – Marketing Campaign Management:** Campaign CRUD, audience targeting criteria, target company selection (`CampaignAccounts`), and analytics (targeted companies/contacts, enquiries, conversions, conversion rate). *(Planned – Phase 9)*
- **Module 7 – Analytics Dashboard:** MongoDB aggregation pipelines powering KPI cards and 6 required charts with role-scoped visibility. *(Planned – Phase 10)*
- **Module 8 – Task Management & Real-Time Notifications:** Follow-up task lifecycle (`Pending`, `In Progress`, `Completed`, `Overdue`), persistent notifications, read/unread state, and Socket.IO user-room delivery. *(Planned – Phase 11)*

---

## Technology Stack

| Layer | Planned Technologies |
|---|---|
| **Frontend** | React.js, JavaScript (ES2022+), React Router, Axios, Tailwind CSS, Recharts |
| **Backend** | Node.js (`v26+`), Express.js, Mongoose, JWT (`jsonwebtoken`), `bcrypt`, Socket.IO |
| **Database** | MongoDB (MongoDB Atlas or local MongoDB) |
| **Testing & Quality** | Jest, Supertest, Vitest / React Testing Library, ESLint, Prettier, Postman |

---

## Architecture Overview

MarketPulse follows a modular three-application monorepo layout:
- `client/` — React SPA dashboard for Admin, Sales Manager, Sales Representative, and Marketing Manager roles.
- `server/` — Express REST API, service layer (including dedicated intent-scoring and notification services), Mongoose ODM, and Socket.IO server.
- `demo-website/` — Standalone demonstration marketing site for **GemCraft ERP** that emits activity events to the backend ingestion endpoint.

See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) for system diagrams, layer boundaries, and Socket.IO event design.

---

## User Roles & Permissions

MarketPulse enforces centralized RBAC on both the React client and Express backend across four roles:
1. **Admin:** Full user/role management, system settings, all companies, leads, campaigns, and global analytics.
2. **Sales Manager:** View all companies and team reps, assign companies/leads to reps, monitor conversions and sales analytics.
3. **Sales Representative:** View assigned companies and activities, manage assigned leads (status, notes, follow-ups), and manage assigned tasks.
4. **Marketing Manager:** Create/manage campaigns, define target audiences, select target companies, and view marketing/campaign analytics.

See [docs/ROLE_PERMISSIONS.md](docs/ROLE_PERMISSIONS.md) for the complete permission matrix and ownership rules.

---

## Application Workflows

1. **Account Onboarding:** Admin or Sales Manager adds prospect companies (e.g., jewellery manufacturers/wholesalers) and contacts, then assigns accounts to Sales Representatives.
2. **Buyer Engagement & Intent Scoring:** A prospect visits the GemCraft ERP demo website (Product, Pricing, Brochure download, Contact form). Deduplicated events are sent to `/api/v1/activities`, triggering the backend Intent Scoring Service to update the company's `0–100` score and tier.
3. **High-Intent Alerting & Campaign Targeting:** When a company crosses into High Intent (`>= 70`), notifications are persisted and pushed via Socket.IO; Marketing Managers can include the account in targeted campaigns.
4. **Lead Conversion & Analytics:** Sales Representatives progress leads through pipeline stages and complete follow-up tasks while Managers monitor live conversion rates and pipeline revenue via aggregation-powered dashboards.

---

## Project Structure

```text
MarketPulse/
├── client/                  # React.js frontend (Planned - Phase 1/3)
├── server/                  # Node.js / Express / Mongoose backend (Planned - Phase 1/2)
├── demo-website/            # GemCraft ERP demo website (Planned - Phase 7)
├── docs/                    # Architecture, DB schema, ER diagram, RBAC, plans, logs
├── postman/                 # Postman collection & environments (Planned - Phase 12)
├── .github/                 # PR templates and CI workflows
├── .env.example             # Environment variable template (Planned - Phase 1)
├── CHANGELOG.md
├── CONTRIBUTING.md
└── README.md
```

---

## Installation & Setup

### Prerequisites
- Node.js `>= 20.x` (verified locally: `v26.1.0`)
- npm `>= 10.x` (verified locally: `11.13.0`)
- MongoDB (MongoDB Atlas URI or local MongoDB Community Server for persistent dev runtime)
- Git

### Environment Variable Configuration
Copy the example templates and never commit real `.env` files:
```bash
cp server/.env.example server/.env
cp client/.env.example client/.env
```
Root [.env.example](.env.example) documents all variables (`NODE_ENV`, `PORT`, `MONGO_URI`, `JWT_SECRET`, `JWT_EXPIRES_IN`, `CLIENT_ORIGIN`, `DEMO_SITE_ORIGIN`, `VITE_API_URL`, `VITE_SOCKET_URL`).

### Install Dependencies
```bash
npm install
npm --prefix server install
npm --prefix client install
```

### Development Commands
```bash
npm run dev          # Run Express backend (:5000) and Vite React frontend (:5173) concurrently
npm run dev:server   # Run backend only with nodemon
npm run dev:client   # Run frontend only with Vite
npm run build        # Build production frontend bundle
npm run lint         # Run ESLint across server and client
npm run format:check # Verify Prettier formatting
```

---

## API Documentation

- REST conventions, standard response envelopes, error codes, and implemented/planned endpoints are documented in [docs/API_DOCUMENTATION.md](docs/API_DOCUMENTATION.md).
- Implemented in Phase 1: `GET /api/v1/health` (returns API status, environment, uptime, and sanitized MongoDB connection state).
- A Postman collection will be added under `postman/` during Phase 12.

---

## Testing Instructions

- Automated testing strategy is defined in [docs/TESTING_STRATEGY.md](docs/TESTING_STRATEGY.md).
- Run test suites:
```bash
npm test             # Run backend Jest + Supertest and frontend Vitest suites
npm run test:server  # Backend tests (uses mongodb-memory-server)
npm run test:client  # Frontend React Testing Library tests
```

---

## Deployment Instructions

- Production deployment strategy, CORS hardening, environment variables, and smoke-test checklists are tracked in [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md).

---

## Screenshots

*Screenshots of the MarketPulse dashboard, company intent breakdowns, campaign analytics, and GemCraft ERP demo site will be added incrementally starting in Phase 3.*

---

## Documentation Index

- [Project Plan & Roadmap](docs/PROJECT_PLAN.md)
- [System Architecture](docs/ARCHITECTURE.md)
- [Database Schema](docs/DATABASE_SCHEMA.md)
- [ER Diagram](docs/ER_DIAGRAM.md)
- [Role Permissions Matrix](docs/ROLE_PERMISSIONS.md)
- [API Documentation](docs/API_DOCUMENTATION.md)
- [Architecture Decisions](docs/DECISIONS.md)
- [Development Log](docs/DEVELOPMENT_LOG.md)
- [Testing Strategy](docs/TESTING_STRATEGY.md)
- [Deployment Guide](docs/DEPLOYMENT.md)
- [Changelog](CHANGELOG.md)
- [Contributing Guide](CONTRIBUTING.md)

---

## Known Limitations (Current Phase)

- **Educational Scope:** Anonymous visitor-to-company resolution relies on seeded demonstration mappings or explicit visitor selection rather than commercial IP-intelligence/reverse-DNS providers.
- **Phase 0 State:** Only planning and architecture documentation exist at this stage; no executable backend, frontend, or database models have been created yet.
- **Local Tooling Gaps Identified:** `mongod` and GitHub CLI (`gh`) are not currently installed in the local workspace environment (tracked in [docs/PROJECT_PLAN.md](docs/PROJECT_PLAN.md)).

## Future Enhancements

- Webhook / SMTP email integration for live marketing campaign delivery.
- CRM bi-directional sync (e.g., HubSpot / Salesforce connectors).
- Time-decay weighting for historical buying intent scores.
- CSV/PDF scheduled executive report exports.

## Contribution Guidelines

Please read [CONTRIBUTING.md](CONTRIBUTING.md) for our branch strategy (`main`, `develop`, `feature/*`), Conventional Commits format, and pull request checklist.
