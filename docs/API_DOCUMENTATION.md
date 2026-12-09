# MarketPulse API Conventions & Planned Endpoints

**Base URL:** `/api/v1`  
**Last Updated:** 2026-12-09 (Phase 0 – Initial Specification)

> [!NOTE]
> All endpoints below except Phase 1 health check are **Planned** and will be implemented incrementally across Phases 1–11.

---

## 1. REST Conventions

### 1.1 Authentication
- Bearer JWT passed in `Authorization: Bearer <token>` header.
- Protected routes return `401 Unauthorized` when missing/invalid/expired token, and `403 Forbidden` when role/ownership checks fail.

### 1.2 Standard Success Envelope
```json
{
  "success": true,
  "message": "Operation completed successfully",
  "data": {},
  "meta": {
    "page": 1,
    "limit": 10,
    "total": 42,
    "totalPages": 5
  }
}
```
*(The `meta` object is included on paginated list responses.)*

### 1.3 Standard Error Envelope
```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Validation failed",
    "details": [
      { "field": "email", "message": "Valid email is required" }
    ]
  }
}
```

### 1.4 Pagination, Filtering & Sorting Query Parameters
- `page` (default: `1`, min: `1`)
- `limit` (default: `10`, max: `100`)
- `search` (case-insensitive regex / text match on primary entity name)
- `sortBy` (whitelisted fields per resource, e.g., `intentScore`, `annualRevenue`, `createdAt`)
- `sortOrder` (`asc` | `desc`, default `desc`)

### 1.5 HTTP Status Codes
- `200 OK` — successful GET/PATCH/PUT/DELETE
- `201 Created` — successful POST creation
- `400 Bad Request` — malformed syntax / invalid ObjectId / validation failure
- `401 Unauthorized` — missing, invalid, or expired JWT
- `403 Forbidden` — authenticated user lacks role or record ownership permission
- `404 Not Found` — target resource does not exist or is archived
- `409 Conflict` — duplicate unique field (e.g., email) or duplicate activity event
- `429 Too Many Requests` — rate limit exceeded
- `500 Internal Server Error` — unexpected server error (no stack trace in production)

---

## 2. Planned Endpoint Directory

| Phase | Domain | Endpoints | Status |
|---|---|---|---|
| **1** | Health | `GET /api/v1/health` | **Implemented** |
| **4** | Auth & Profile | `POST /api/v1/auth/register`, `POST /api/v1/auth/login`, `POST /api/v1/auth/logout`, `GET /api/v1/auth/me`, `PATCH /api/v1/auth/me`, `PATCH /api/v1/auth/password` | Planned |
| **4** | Users (Admin / Team) | `GET /api/v1/users`, `POST /api/v1/users`, `GET /api/v1/users/:id`, `PATCH /api/v1/users/:id`, `DELETE /api/v1/users/:id` | Planned |
| **5** | Companies | `GET /api/v1/companies`, `POST /api/v1/companies`, `GET /api/v1/companies/:id`, `PATCH /api/v1/companies/:id`, `DELETE /api/v1/companies/:id` | Planned |
| **6** | Contacts | `GET /api/v1/contacts`, `POST /api/v1/contacts`, `GET /api/v1/contacts/:id`, `PATCH /api/v1/contacts/:id`, `DELETE /api/v1/contacts/:id` | Planned |
| **6** | Leads | `GET /api/v1/leads`, `POST /api/v1/leads`, `GET /api/v1/leads/:id`, `PATCH /api/v1/leads/:id`, `PATCH /api/v1/leads/:id/assign`, `PATCH /api/v1/leads/:id/status`, `POST /api/v1/leads/:id/notes`, `DELETE /api/v1/leads/:id` | Planned |
| **7–8** | Activities & Intent | `POST /api/v1/activities/track`, `GET /api/v1/activities`, `GET /api/v1/companies/:id/activities`, `GET /api/v1/companies/:id/intent-breakdown`, `GET /api/v1/settings/intent-rules` | Planned |
| **9** | Campaigns | `GET /api/v1/campaigns`, `POST /api/v1/campaigns`, `GET /api/v1/campaigns/:id`, `PATCH /api/v1/campaigns/:id`, `DELETE /api/v1/campaigns/:id`, `POST /api/v1/campaigns/:id/accounts`, `DELETE /api/v1/campaigns/:id/accounts/:companyId`, `GET /api/v1/campaigns/:id/analytics` | Planned |
| **10** | Analytics | `GET /api/v1/analytics/dashboard` | Planned |
| **11** | Tasks | `GET /api/v1/tasks`, `POST /api/v1/tasks`, `GET /api/v1/tasks/:id`, `PATCH /api/v1/tasks/:id`, `PATCH /api/v1/tasks/:id/status`, `DELETE /api/v1/tasks/:id` | Planned |
| **11** | Notifications | `GET /api/v1/notifications`, `PATCH /api/v1/notifications/:id/read`, `PATCH /api/v1/notifications/read-all` | Planned |

Detailed request/response schemas and curl/Postman examples will be added to this document as each phase is implemented.
