# MarketPulse Database Schema & Indexing Strategy

**Database:** MongoDB (via Mongoose ODM)  
**Last Updated:** 2026-12-09 (Phase 0 – Database Design)

---

## 1. Design Principles

1. **Normalized ObjectId References:** Cross-collection links use `mongoose.Schema.Types.ObjectId` references rather than embedding unbounded arrays or duplicating mutable parent fields.
2. **Computed Summary Caching (Controlled Denormalization):** `Companies.intentScore`, `Companies.intentCategory`, and `Companies.intentBreakdown` are cached on `Companies` and updated atomically by `intentScoringService` whenever new `Activities` are recorded. This enables fast sorting, filtering, and pagination without running full `Activities` aggregations on every company list query.
3. **Timestamps & Soft Archiving:** Every collection enables `{ timestamps: true }` (`createdAt`, `updatedAt`). Core business records (`Companies`, `Contacts`, `Leads`, `Campaigns`) support `isArchived` soft deletion to preserve referential integrity for analytics and audit history; hard deletes are restricted to Admin or unreferenced test records.
4. **Idempotent Activity Ingestion:** `Activities.dedupeKey` has a unique index to prevent duplicate score calculation on retries or double-clicks.

---

## 2. Collection Specifications

### 2.1 `Users` (`users`)
Stores platform users across the four RBAC roles.

| Field | Type | Constraints / Validation | Default |
|---|---|---|---|
| `firstName` | String | Required, trim, min 2, max 50 | — |
| `lastName` | String | Required, trim, min 2, max 50 | — |
| `email` | String | Required, unique, lowercase, trim, valid email regex | — |
| `passwordHash` | String | Required, `select: false` (bcrypt hashed) | — |
| `role` | String | Enum: `admin`, `sales_manager`, `sales_rep`, `marketing_manager` | `sales_rep` |
| `phone` | String | Trim, optional | `""` |
| `jobTitle` | String | Trim, optional | `""` |
| `isActive` | Boolean | — | `true` |
| `lastLoginAt` | Date | Optional | `null` |
| `createdAt` / `updatedAt` | Date | Mongoose timestamps | Auto |

**Indexes:**
- `{ email: 1 }` (`unique: true`)
- `{ role: 1, isActive: 1 }` (filter active sales reps for assignment dropdowns)

---

### 2.2 `Companies` (`companies`)
Stores target and customer B2B accounts (e.g., jewellery manufacturers, wholesalers, retailers).

| Field | Type | Constraints / Validation | Default |
|---|---|---|---|
| `name` | String | Required, trim, min 2, max 150 | — |
| `website` | String | Trim, lowercase, optional URL format | `""` |
| `industry` | String | Required, trim (e.g. `Jewellery Manufacturing`, `Jewellery Wholesale`, `Jewellery Retail`, `Gemstone Trading`, `Bullion & Refining`, `Other`) | — |
| `location` | String | Required, trim, max 120 | — |
| `employeeCount` | Number | Min 1 | `null` |
| `annualRevenue` | Number | Min 0 (stored in base currency units, e.g., USD) | `0` |
| `companySize` | String | Enum: `Startup`, `Small`, `Medium`, `Enterprise` | `Small` |
| `status` | String | Enum: `Prospect`, `Customer`, `Inactive` | `Prospect` |
| `intentScore` | Number | Min 0, Max 100 | `0` |
| `intentCategory` | String | Enum: `Low`, `Medium`, `High` | `Low` |
| `intentBreakdown` | Subdocument | `{ homepage_visit, product_visit, pricing_visit, brochure_download, contact_submit, repeat_visit, rawTotal, lastActivityAt }` | `0`s |
| `assignedTo` | ObjectId | Ref: `User` (optional `sales_rep`) | `null` |
| `createdBy` | ObjectId | Ref: `User`, required | — |
| `isArchived` | Boolean | Soft delete flag | `false` |
| `archivedAt` | Date | Optional | `null` |
| `createdAt` / `updatedAt` | Date | Mongoose timestamps | Auto |

**Indexes:**
- `{ name: "text" }` and `{ name: 1 }` (company name search)
- `{ isArchived: 1, status: 1, industry: 1, companySize: 1 }` (multi-filter list queries)
- `{ isArchived: 1, intentScore: -1 }` (high-intent sorting & dashboard queries)
- `{ isArchived: 1, annualRevenue: -1 }` (revenue sorting)
- `{ assignedTo: 1, isArchived: 1 }` (Sales Rep scoped queries)

---

### 2.3 `Contacts` (`contacts`)
Stores individual stakeholders associated with a company.

| Field | Type | Constraints / Validation | Default |
|---|---|---|---|
| `firstName` | String | Required, trim, max 60 | — |
| `lastName` | String | Required, trim, max 60 | — |
| `email` | String | Required, lowercase, trim, valid email | — |
| `phone` | String | Trim, optional | `""` |
| `designation` | String | Trim, max 100 (e.g., `Operations Director`, `IT Head`) | `""` |
| `company` | ObjectId | Ref: `Company`, required | — |
| `createdBy` | ObjectId | Ref: `User`, required | — |
| `isArchived` | Boolean | Soft delete flag | `false` |
| `createdAt` / `updatedAt` | Date | Mongoose timestamps | Auto |

**Indexes:**
- `{ company: 1, email: 1 }` (`unique: true`, partial filter `isArchived: false`)
- `{ company: 1, isArchived: 1 }` (contact listing by company)
- `{ email: 1 }`

---

### 2.4 `Leads` (`leads`)
Tracks sales opportunities linked to a company and contact.

| Field | Type | Constraints / Validation | Default |
|---|---|---|---|
| `title` | String | Required, trim, max 160 | — |
| `company` | ObjectId | Ref: `Company`, required | — |
| `contact` | ObjectId | Ref: `Contact`, optional | `null` |
| `assignedTo` | ObjectId | Ref: `User`, optional (`sales_rep`) | `null` |
| `createdBy` | ObjectId | Ref: `User`, required | — |
| `campaign` | ObjectId | Ref: `Campaign`, optional source attribution | `null` |
| `status` | String | Enum: `New`, `Contacted`, `Qualified`, `Proposal`, `Negotiation`, `Converted`, `Lost` | `New` |
| `estimatedValue` | Number | Min 0 (for pipeline revenue analytics) | `0` |
| `notes` | Array | `[{ body: String (required), author: ObjectId (User), createdAt: Date }]` | `[]` |
| `nextFollowUpAt` | Date | Optional follow-up schedule | `null` |
| `convertedAt` | Date | Set automatically when `status` becomes `Converted` | `null` |
| `lostReason` | String | Optional, max 300 | `""` |
| `isArchived` | Boolean | Soft delete flag | `false` |
| `createdAt` / `updatedAt` | Date | Mongoose timestamps | Auto |

**Indexes:**
- `{ assignedTo: 1, status: 1, isArchived: 1 }` (Sales Rep & Manager pipeline filtering)
- `{ company: 1, isArchived: 1 }`
- `{ status: 1, createdAt: -1 }` (Dashboard leads-by-status & monthly generation aggregations)
- `{ campaign: 1, status: 1 }` (Campaign conversion rate analytics)

---

### 2.5 `Activities` (`activities`)
Records visitor events from the GemCraft ERP demonstration website.

| Field | Type | Constraints / Validation | Default |
|---|---|---|---|
| `visitorId` | String | Required, trim, max 100 | — |
| `sessionId` | String | Required, trim, max 100 | — |
| `company` | ObjectId | Ref: `Company`, optional (`null` if unknown visitor) | `null` |
| `contact` | ObjectId | Ref: `Contact`, optional | `null` |
| `eventType` | String | Required, Enum: `homepage_visit`, `product_visit`, `pricing_visit`, `brochure_download`, `contact_submit`, `repeat_visit` | — |
| `page` | String | Required, trim, max 200 | — |
| `occurredAt` | Date | Required | `Date.now` |
| `metadata` | Mixed | Optional structured payload (referrer, productPlan, inquiryMessage, demoCompanyName) | `{}` |
| `scoreAwarded` | Number | Min 0 (points assigned by `intentScoringService`) | `0` |
| `dedupeKey` | String | Required, unique (prevents duplicate event processing) | — |
| `createdAt` / `updatedAt` | Date | Mongoose timestamps | Auto |

**Indexes:**
- `{ dedupeKey: 1 }` (`unique: true`)
- `{ company: 1, occurredAt: -1 }` (Company activity timeline)
- `{ visitorId: 1, sessionId: 1 }` (Repeat-visit detection)
- `{ eventType: 1, occurredAt: -1 }`

---

### 2.6 `Campaigns` (`campaigns`)
Stores ABM marketing campaigns targeting specific industries, locations, and intent tiers.

| Field | Type | Constraints / Validation | Default |
|---|---|---|---|
| `name` | String | Required, trim, max 150 | — |
| `description` | String | Trim, max 1000 | `""` |
| `targetIndustry` | String | Trim, optional (`All` or specific industry) | `""` |
| `targetLocation` | String | Trim, optional | `""` |
| `minIntentScore` | Number | Min 0, Max 100 | `0` |
| `startDate` | Date | Required | — |
| `endDate` | Date | Required, must be `>= startDate` | — |
| `status` | String | Enum: `Draft`, `Active`, `Completed` | `Draft` |
| `targetConversions` | Number | Min 1, optional goal for target-reached notification | `null` |
| `targetReachedNotified` | Boolean | Prevents duplicate target-reached alerts | `false` |
| `createdBy` | ObjectId | Ref: `User`, required | — |
| `isArchived` | Boolean | Soft delete flag | `false` |
| `createdAt` / `updatedAt` | Date | Mongoose timestamps | Auto |

**Indexes:**
- `{ status: 1, isArchived: 1, startDate: -1 }`
- `{ createdBy: 1, isArchived: 1 }`

---

### 2.7 `CampaignAccounts` (`campaign_accounts`)
Join collection linking `Campaigns` and targeted `Companies` with per-account engagement tracking.

| Field | Type | Constraints / Validation | Default |
|---|---|---|---|
| `campaign` | ObjectId | Ref: `Campaign`, required | — |
| `company` | ObjectId | Ref: `Company`, required | — |
| `addedBy` | ObjectId | Ref: `User`, required | — |
| `status` | String | Enum: `Targeted`, `Engaged`, `Enquired`, `Converted` | `Targeted` |
| `enquiriesCount` | Number | Min 0 | `0` |
| `notes` | String | Trim, max 500 | `""` |
| `createdAt` / `updatedAt` | Date | Mongoose timestamps | Auto |

**Indexes:**
- `{ campaign: 1, company: 1 }` (`unique: true` — prevents duplicate targeting of the same company)
- `{ company: 1 }`
- `{ campaign: 1, status: 1 }`

---

### 2.8 `Tasks` (`tasks`)
Tracks follow-up tasks assigned to users and linked to companies or leads.

| Field | Type | Constraints / Validation | Default |
|---|---|---|---|
| `title` | String | Required, trim, max 160 | — |
| `description` | String | Trim, max 1000 | `""` |
| `assignedTo` | ObjectId | Ref: `User`, required | — |
| `createdBy` | ObjectId | Ref: `User`, required | — |
| `company` | ObjectId | Ref: `Company`, optional | `null` |
| `lead` | ObjectId | Ref: `Lead`, optional | `null` |
| `dueDate` | Date | Required | — |
| `priority` | String | Enum: `Low`, `Medium`, `High` | `Medium` |
| `status` | String | Enum: `Pending`, `In Progress`, `Completed`, `Overdue` | `Pending` |
| `completedAt` | Date | Set when `status === "Completed"` | `null` |
| `dueReminderSent` | Boolean | Prevents duplicate due-soon notifications | `false` |
| `createdAt` / `updatedAt` | Date | Mongoose timestamps | Auto |

**Indexes:**
- `{ assignedTo: 1, status: 1, dueDate: 1 }` (Pending / Overdue user task views)
- `{ dueDate: 1, status: 1 }` (Due-soon / overdue sweep queries)
- `{ lead: 1 }` and `{ company: 1 }`

---

### 2.9 `Notifications` (`notifications`)
Persists user-specific notifications delivered in real time via Socket.IO.

| Field | Type | Constraints / Validation | Default |
|---|---|---|---|
| `recipient` | ObjectId | Ref: `User`, required | — |
| `type` | String | Required, Enum: `high_intent`, `lead_assigned`, `task_due_soon`, `lead_status_changed`, `campaign_target_reached`, `system` | — |
| `title` | String | Required, trim, max 140 | — |
| `message` | String | Required, trim, max 500 | — |
| `isRead` | Boolean | Read state | `false` |
| `readAt` | Date | Optional | `null` |
| `relatedCompany` | ObjectId | Ref: `Company`, optional | `null` |
| `relatedLead` | ObjectId | Ref: `Lead`, optional | `null` |
| `relatedTask` | ObjectId | Ref: `Task`, optional | `null` |
| `relatedCampaign` | ObjectId | Ref: `Campaign`, optional | `null` |
| `metadata` | Mixed | Optional context | `{}` |
| `createdAt` / `updatedAt` | Date | Mongoose timestamps | Auto |

**Indexes:**
- `{ recipient: 1, isRead: 1, createdAt: -1 }` (Unread badge count & paginated notification inbox)

---

## 3. Deletion & Archive Behavior Summary

| Collection | Behavior on Delete Request | Reason |
|---|---|---|
| `Users` | Deactivate (`isActive: false`) instead of deleting if user owns companies/leads/tasks | Preserves historical ownership and audit trails |
| `Companies` | Soft archive (`isArchived: true`, `status: Inactive`) by default; Admin hard-delete only when no dependent Leads/CampaignAccounts exist (or cascade in controlled admin cleanup) | Prevents orphan Leads, Activities, and analytics gaps |
| `Contacts` | Soft archive (`isArchived: true`) | Preserves Lead contact references |
| `Leads` | Soft archive (`isArchived: true`) | Preserves conversion & pipeline history |
| `Campaigns` | Soft archive (`isArchived: true`) | Preserves `CampaignAccounts` & attribution metrics |
| `CampaignAccounts` | Hard delete allowed (un-target company from Draft/Active campaign) | Join record removal |
| `Tasks` | Hard delete allowed by authorized creator/manager/admin | Operational item |
| `Notifications` | Scoped read-status updates; optional cleanup | User inbox item |
