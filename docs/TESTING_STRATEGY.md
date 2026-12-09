# MarketPulse Testing Strategy

**Last Updated:** 2026-12-09 (Phase 0 – Planned Strategy)

---

## 1. Testing Pyramid & Tooling

| Layer | Planned Tools | Scope |
|---|---|---|
| **Backend Unit Tests** | Jest | `intentScoringService`, RBAC permission helpers, validation schemas, utility functions |
| **Backend Integration Tests** | Jest + Supertest + MongoDB (`mongodb-memory-server` or dedicated test DB) | REST endpoints, Mongoose schema validation, pagination/filtering, JWT auth, RBAC 401/403 enforcement, duplicate activity rejection, dashboard aggregations |
| **Frontend Component & Route Tests** | Vitest + React Testing Library | Reusable UI components, form validation, protected/role routes, API error/loading states |
| **End-to-End Verification** | Automated integration script + Browser verification (Phase 12) | Full 12-step GemCraft ERP -> MarketPulse business workflow across all 4 roles |
| **Manual / API Collection** | Postman (`postman/` collection) | Smoke testing and interactive endpoint verification |

---

## 2. Mandatory Negative & Edge-Case Matrix

Every relevant phase and Phase 12 QA must verify:
1. Invalid input payloads and missing required fields (`400 Bad Request`).
2. Malformed MongoDB `ObjectId` parameters (`400 Bad Request`, no unhandled cast crash).
3. Unauthenticated requests (`401 Unauthorized`), tampered/expired JWT (`401`).
4. Cross-role and cross-ownership requests (`403 Forbidden`, e.g., `sales_rep` accessing unassigned lead/company).
5. Duplicate activity events (`dedupeKey` collision does not increment intent score twice).
6. Empty database state rendering cleanly (dashboard charts and tables handle `0` records without NaN or crashes).
7. Pagination boundaries (`page=0`, `limit=1000`, `page > totalPages`).
8. Upstream API/network error states in the React UI.

---

## 3. Verification Commands

```bash
npm run test:server   # Jest + Supertest + mongodb-memory-server (3/3 passing)
npm run test:client   # Vitest + React Testing Library (2/2 passing)
npm run lint          # ESLint across server/ and client/
npm run format:check  # Prettier formatting verification
npm run build         # Production Vite build
```
