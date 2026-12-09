# Architecture Decision Records (ADRs)

This document logs key technical, architectural, and security decisions made during MarketPulse development.

---

## ADR-001: Monorepo Structure (`client/`, `server/`, `demo-website/`)
- **Date:** 2026-12-09 (Phase 0)
- **Status:** Accepted
- **Context:** MarketPulse comprises a React SaaS dashboard, an Express/Mongoose/Socket.IO backend, and a standalone demonstration ERP website that generates visitor activities.
- **Decision:** Organize all three applications in a single repository (`client/`, `server/`, `demo-website/`) with shared `docs/` and `.github/` workflows rather than splitting into separate repositories.
- **Rationale:** Simplifies atomic PRs, synchronized API contracts, and educational review without microservice overhead.

## ADR-002: Centralized RBAC Matrix with Backend Ownership Enforcement
- **Date:** 2026-12-09 (Phase 0)
- **Status:** Accepted
- **Context:** Four roles (`admin`, `sales_manager`, `sales_rep`, `marketing_manager`) have overlapping yet distinct access scopes.
- **Decision:** Centralize role-to-permission mappings in `server/config/permissions.js` and enforce both action permissions (`authorize(permission)`) and record-level ownership (`assignedTo === req.user.id` for `sales_rep`) in middleware/services.
- **Rationale:** Prevents scattered `if (req.user.role === ...)` checks and ensures unauthorized direct API calls always fail with `403 Forbidden`.

## ADR-003: Controlled Caching of `intentScore` on `Companies`
- **Date:** 2026-12-09 (Phase 0)
- **Status:** Accepted
- **Context:** Company listings must filter by intent tier (`Low`, `Medium`, `High`) and sort by `intentScore` alongside backend pagination.
- **Decision:** Store computed `intentScore`, `intentCategory`, and `intentBreakdown` on `Companies` and recalculate exclusively through `intentScoringService` whenever a deduplicated `Activity` is persisted.
- **Rationale:** Enables indexed sorting and pagination (`{ isArchived: 1, intentScore: -1 }`) without running expensive `$lookup` pipelines on every company list request.

## ADR-004: Explicit Idempotency Key (`dedupeKey`) on Activity Ingestion
- **Date:** 2026-12-09 (Phase 0)
- **Status:** Accepted
- **Context:** Duplicate page events or network retries could inflate company buying intent scores.
- **Decision:** Require/derive a deterministic `dedupeKey` backed by a MongoDB unique index on `Activities`. Duplicate submissions return cleanly without awarding additional intent points.
- **Rationale:** Guarantees deterministic scoring even under concurrent browser events or retries.

## ADR-005: Soft Archiving for Core Business Entities
- **Date:** 2026-12-09 (Phase 0)
- **Status:** Accepted
- **Context:** Companies, Contacts, Leads, and Campaigns are referenced by historical Activities, Tasks, Notifications, and Analytics aggregations.
- **Decision:** Use `isArchived: true` soft deletion by default for Companies, Contacts, Leads, and Campaigns; restrict hard deletion to Admin cleanup or unreferenced records.
- **Rationale:** Preserves historical conversion metrics and avoids dangling ObjectId references.

## ADR-006: Public Registration Restricted to `sales_rep` Role
- **Date:** 2026-12-09 (Phase 0)
- **Status:** Accepted
- **Context:** Module 1 specifies user registration while Section 4/12 requires strict RBAC security.
- **Decision:** Public registration (`POST /api/v1/auth/register`) assigns the lowest-privilege role (`sales_rep`) and ignores client-supplied `role` fields; elevated roles (`admin`, `sales_manager`, `marketing_manager`) are created/assigned exclusively by `admin` via `/api/v1/users`.
- **Rationale:** Prevents privilege escalation via mass assignment during self-registration.
