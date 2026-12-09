# MarketPulse Role-Based Access Control (RBAC)

**Last Updated:** 2026-12-09 (Phase 0 – Planned Specification)

---

## 1. Roles Overview

MarketPulse implements four system roles stored as lowercase enum values on `Users.role`:

1. `admin` — **Admin**
2. `sales_manager` — **Sales Manager**
3. `sales_rep` — **Sales Representative**
4. `marketing_manager` — **Marketing Manager**

Permissions are defined centrally in `server/config/permissions.js` and enforced on every protected endpoint via `authenticate` + `authorize(permission)` + record-level ownership/scope helpers. The React client mirrors these permissions in `client/src/utils/permissions.js` purely for UI visibility (navigation, buttons, routes); **all security enforcement occurs on the backend**.

---

## 2. Complete Permission Matrix

Legend: **Full** = all records | **Team/Assigned** = scoped records | **Read** = read-only | **—** = denied (`403 Forbidden`)

| Resource / Action | `admin` | `sales_manager` | `sales_rep` | `marketing_manager` | Notes & Scope Rules |
|---|---|---|---|---|---|
| **Own Profile & Password** (`GET/PATCH /auth/me`, `PATCH /auth/password`) | Full | Full | Full | Full | Self-only |
| **Users – List / View** | Full | Team Reps (Read) | — | — | Sales Manager can list `sales_rep` users for assignment dropdowns |
| **Users – Create / Update / Delete / Role Assign** | Full | — | — | — | Admin only; Admin cannot delete self |
| **System Settings** | Full | — | — | — | Admin only (e.g., intent scoring weights view/config) |
| **Companies – View List & Details** | Full | Full | Assigned Only | Full (Read) | `sales_rep`: `assignedTo === req.user.id`; `marketing_manager`: read access for campaign targeting |
| **Companies – Create / Update** | Full | Full | — | — | Sales Manager & Admin manage account records and rep assignment |
| **Companies – Assign Rep** | Full | Full | — | — | Assign `assignedTo` to a valid `sales_rep` |
| **Companies – Archive / Delete** | Full | Archive Only | — | — | Hard delete restricted to Admin; soft archive (`status: Inactive` / `isArchived`) allowed for Admin & Sales Manager |
| **Contacts – View** | Full | Full | Assigned Company | Full (Read) | `sales_rep` sees contacts belonging to assigned companies |
| **Contacts – Create / Update** | Full | Full | Assigned Company | — | `sales_rep` may add/edit contacts on their assigned companies |
| **Contacts – Delete / Archive** | Full | Full | — | — | Restricted to Admin & Sales Manager |
| **Leads – View** | Full | Full | Assigned Only | Aggregate / Read | `sales_rep`: `assignedTo === req.user.id` |
| **Leads – Create** | Full | Full | Assigned Company | — | `sales_rep` can create leads only for companies assigned to them |
| **Leads – Assign / Reassign Rep** | Full | Full | — | — | Only Admin & Sales Manager reassign leads |
| **Leads – Update Status / Notes / Follow-up** | Full | Full | Assigned Only | — | `sales_rep` updates only leads assigned to them |
| **Leads – Delete / Archive** | Full | Full | — | — | Restricted to Admin & Sales Manager |
| **Activities – Public Track Ingestion** | Public | Public | Public | Public | `POST /api/v1/activities/track` accepts validated demo-website events (rate-limited, deduplicated) |
| **Activities – View Company Timeline** | Full | Full | Assigned Company | Full | `sales_rep` restricted to assigned companies |
| **Campaigns – View & Analytics** | Full | Full (Read) | — | Full | Marketing Manager & Admin manage campaigns; Sales Manager has read visibility |
| **Campaigns – Create / Edit / Target Companies / Archive** | Full | — | — | Full | Marketing Manager & Admin |
| **Analytics Dashboard** | Global | Sales Scope | Own Rep Scope | Marketing Scope | Role-specific payloads returned by `/api/v1/analytics/dashboard` |
| **Tasks – View** | Full | Team + Own | Assigned Only | Own Only | `sales_manager` monitors team reps' tasks; `sales_rep` sees tasks assigned to or created by self |
| **Tasks – Create / Update / Complete** | Full | Full (Team) | Assigned Only | Own Only | `sales_rep` creates follow-up tasks for their assigned leads/companies |
| **Tasks – Delete** | Full | Team + Own | Own Created | Own Only | — |
| **Notifications – View & Mark Read** | Own | Own | Own | Own | Strictly scoped to `recipient === req.user.id` |

---

## 3. Documented Permission Design Decisions

Where the requirements did not explicitly prescribe edge-case permissions, the following decisions apply (also logged in `docs/DECISIONS.md`):

1. **Marketing Manager read access to Companies & Contacts:** Marketing Managers need to filter and select target companies and view targeted contact counts when creating ABM campaigns, so they are granted **read-only** access to Companies, Company Activities, and Contact counts without edit/delete rights.
2. **Sales Manager read access to Campaigns & Team Users:** Sales Managers can read `sales_rep` user profiles (to assign companies/leads) and view Campaigns (read-only) to coordinate outreach with marketing.
3. **Soft Archiving vs. Hard Deletion:** Destructive hard deletes on Companies are restricted to `admin` to preserve audit trails on historical Leads, Activities, and CampaignAccounts. Standard delete actions perform soft archival (`isArchived: true`) when referenced by historical records.
4. **Admin Registration Policy:** Public `/api/v1/auth/register` creates a default `sales_rep` (or requires Admin approval/creation for elevated roles) so an anonymous user cannot self-register as `admin`. Seed scripts and Admin User Management APIs create/promote `admin`, `sales_manager`, and `marketing_manager` accounts.
