# MarketPulse System Architecture

**Last Updated:** 2026-12-09 (Phase 0 – Planned Architecture)

---

## 1. Architectural Overview

MarketPulse is a modular **MERN** monorepo consisting of three decoupled web components backed by a single Express + Socket.IO API server and MongoDB database:

1. **`client/` (MarketPulse SaaS Dashboard):** React.js SPA built with Vite, React Router, Tailwind CSS, Axios, Recharts, and `socket.io-client`.
2. **`demo-website/` (GemCraft ERP Public Site):** Lightweight React/static marketing website for the fictional jewellery ERP vendor (**GemCraft ERP**) that captures page views, brochure downloads, and contact enquiries and dispatches them to the MarketPulse ingestion API.
3. **`server/` (MarketPulse API & Real-Time Engine):** Node.js / Express REST API with Mongoose ODM, JWT + `bcrypt` authentication, centralized RBAC middleware, domain services, and Socket.IO notification server.

```mermaid
flowchart LR
    subgraph Clients
        UI["MarketPulse Dashboard\n(React + Tailwind + Recharts)"]
        DEMO["GemCraft ERP Demo Site\n(Visitor & Lead Capture)"]
    end

    subgraph Server["MarketPulse Server (Node.js + Express)"]
        MW["Middleware\n(CORS, Helmet, Rate Limit, Auth, RBAC, Validation)"]
        CTRL["Controllers\n(HTTP Request / Response)"]
        SVC["Domain Services\n(Intent Scoring, Activity, Analytics, Notifications)"]
        IO["Socket.IO Server\n(JWT Handshake + User Rooms)"]
        ODM["Mongoose Models"]
    end

    DB[("MongoDB\n(Atlas / Local)")]

    UI -->|"REST /api/v1/* (JWT)"| MW
    UI <-->|"WebSocket (JWT)"| IO
    DEMO -->|"POST /api/v1/activities/track\n(Public Ingestion + Deduplication)"| MW
    MW --> CTRL
    CTRL --> SVC
    SVC --> ODM
    SVC -->|"Emit Real-Time Alerts"| IO
    ODM --> DB
```

---

## 2. Backend Layering & Responsibilities

To keep controllers thin and business rules testable, `server/` enforces strict layer boundaries:

| Layer | Directory | Responsibility | Prohibited |
|---|---|---|---|
| **Routing** | `server/routes/` | Mount HTTP paths, attach `authenticate`, `authorize`, rate-limiters, and request validators | Business logic, direct Mongoose queries |
| **Middleware** | `server/middleware/` | JWT verification, centralized RBAC checks, resource ownership checks, error normalization, request validation | Mutating domain state |
| **Controllers** | `server/controllers/` | Extract validated params/body/user context, invoke services, format standard API responses | Complex calculations, direct scoring rules |
| **Services** | `server/services/` | Domain logic (`intentScoringService`, `activityService`, `campaignService`, `analyticsService`, `notificationService`, `taskService`) | Reading `req`/`res` objects directly |
| **Models** | `server/models/` | Mongoose schemas, field validation, virtuals, indexes, pre-save hooks (e.g., password hashing) | HTTP response formatting |
| **Config & Utils** | `server/config/`, `server/utils/` | DB connection, centralized `permissions.js`, scoring rules config, `ApiError`, `asyncHandler`, `apiResponse` | Side-effect imports |

---

## 3. Frontend Architecture (`client/`)

- **Routing (`src/routes/`):** Declarative React Router configuration with `<ProtectedRoute>` (requires authenticated user) and `<RoleRoute allowedRoles={[...]}>` wrappers synchronized with backend permission definitions.
- **State Management (`src/context/`):**
  - `AuthContext`: Holds authenticated user profile, JWT session lifecycle, login/logout/profile actions.
  - `SocketContext`: Connects `socket.io-client` when authenticated, listens for `notification:new` events, and maintains unread badge counts.
  - Feature-level data fetching via dedicated service modules (`src/services/api.js` Axios instance with auth interceptors and global 401 handling).
- **Component Organization (`src/components/`):**
  - `common/`: Reusable `Button`, `Input`, `Select`, `Modal`, `DataTable`, `Pagination`, `Badge`, `EmptyState`, `LoadingSpinner`, `ErrorAlert`.
  - `layout/`: `AppShell`, `Sidebar` (role-filtered navigation), `Topbar` (user menu + notification bell drawer).
  - `forms/`: Validated entity forms (Company, Contact, Lead, Campaign, Task).
  - `charts/`: Recharts wrappers for the 6 dashboard visualizations.

---

## 4. Key Cross-Cutting Mechanisms

### 4.1 Buying Intent Scoring Engine (`intentScoringService`)
- Rules are stored in a central configuration module (`server/config/intentRules.js`) and referenced by `intentScoringService`.
- Initial weights:
  - `homepage_visit`: `+5`
  - `product_visit`: `+10`
  - `pricing_visit`: `+20`
  - `brochure_download`: `+15`
  - `contact_submit`: `+30`
  - `repeat_visit`: `+10`
- Scores accumulate from deduplicated activities, cap at `100` (`Math.min(100, rawScore)`), classify into `Low` (`0–39`), `Medium` (`40–69`), or `High` (`70–100`), and store both `intentScore`, `intentCategory`, and a per-event-type `intentBreakdown` summary on the Company record for fast sorting and UI rendering.
- When a company newly transitions into `High` (`>= 70`), `notificationService` emits high-intent alerts to relevant owners/managers.

### 4.2 Visitor Activity Tracking & Deduplication
- `demo-website/` generates a persistent `visitorId` (`localStorage`) and per-tab `sessionId` (`sessionStorage`).
- Known demonstration companies are mapped via an explicit company selector or seeded demo visitor profile (no invasive IP/fingerprinting claims).
- Repeat visits are detected when a `visitorId` returns across a distinct `sessionId` after a prior recorded session.
- **Deduplication:** Each event includes a client `eventKey` or server-derived idempotency fingerprint `(visitorId, sessionId, eventType, page, timeWindowBucket)` backed by a unique sparse/compound index on `Activities` so retries or double-clicks never double-score a company.

### 4.3 Real-Time Notifications (Socket.IO)
- Socket.IO shares the HTTP server in `server/server.js`.
- Handshake middleware verifies the JWT before accepting the socket connection and joins the socket to room `user:<userId>`.
- `notificationService.createAndEmit()` always persists a `Notifications` document in MongoDB first, then emits `notification:new` to the target user room(s). Offline users receive unread notifications on next login via REST.

### 4.4 Security Baseline
- `bcrypt` password hashing (cost factor `10–12`) via Mongoose pre-save hook; `passwordHash` excluded from queries by default (`select: false`).
- `helmet` security headers, strict `cors` allowlist (`CLIENT_ORIGIN`, `DEMO_SITE_ORIGIN`), `express-rate-limit` on auth and public tracking endpoints.
- Express 5/4 centralized error middleware hides stack traces when `NODE_ENV=production`.
- Field allowlisting (explicit DTO picking) in controllers/validators to prevent mass assignment.
