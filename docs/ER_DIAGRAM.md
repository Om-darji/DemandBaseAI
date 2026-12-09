# MarketPulse Entity-Relationship (ER) Diagram

**Last Updated:** 2026-12-09 (Phase 0 – Database Design)

---

## 1. ER Diagram

```mermaid
erDiagram
    USERS ||--o{ COMPANIES : "assignedTo / createdBy"
    USERS ||--o{ CONTACTS : "createdBy"
    USERS ||--o{ LEADS : "assignedTo / createdBy"
    USERS ||--o{ CAMPAIGNS : "createdBy"
    USERS ||--o{ CAMPAIGN_ACCOUNTS : "addedBy"
    USERS ||--o{ TASKS : "assignedTo / createdBy"
    USERS ||--o{ NOTIFICATIONS : "recipient"

    COMPANIES ||--o{ CONTACTS : "has"
    COMPANIES ||--o{ LEADS : "generates"
    COMPANIES ||--o{ ACTIVITIES : "tracks"
    COMPANIES ||--o{ CAMPAIGN_ACCOUNTS : "targeted in"
    COMPANIES ||--o{ TASKS : "linked to"
    COMPANIES ||--o{ NOTIFICATIONS : "referenced by"

    CONTACTS ||--o{ LEADS : "primary contact"
    CONTACTS ||--o{ ACTIVITIES : "identified actor"

    CAMPAIGNS ||--o{ CAMPAIGN_ACCOUNTS : "targets"
    CAMPAIGNS ||--o{ LEADS : "attributes"
    CAMPAIGNS ||--o{ NOTIFICATIONS : "referenced by"

    LEADS ||--o{ TASKS : "follow-up for"
    LEADS ||--o{ NOTIFICATIONS : "referenced by"

    TASKS ||--o{ NOTIFICATIONS : "triggers"

    USERS {
        ObjectId _id PK
        string firstName
        string lastName
        string email UK
        string passwordHash
        string role
        boolean isActive
    }

    COMPANIES {
        ObjectId _id PK
        string name
        string industry
        string location
        string companySize
        string status
        number annualRevenue
        number intentScore
        string intentCategory
        ObjectId assignedTo FK
        ObjectId createdBy FK
        boolean isArchived
    }

    CONTACTS {
        ObjectId _id PK
        string firstName
        string lastName
        string email
        string phone
        string designation
        ObjectId company FK
        ObjectId createdBy FK
        boolean isArchived
    }

    LEADS {
        ObjectId _id PK
        string title
        ObjectId company FK
        ObjectId contact FK
        ObjectId assignedTo FK
        ObjectId campaign FK
        string status
        number estimatedValue
        date nextFollowUpAt
        date convertedAt
        boolean isArchived
    }

    ACTIVITIES {
        ObjectId _id PK
        string visitorId
        string sessionId
        ObjectId company FK
        ObjectId contact FK
        string eventType
        string page
        number scoreAwarded
        string dedupeKey UK
        date occurredAt
    }

    CAMPAIGNS {
        ObjectId _id PK
        string name
        string targetIndustry
        string targetLocation
        number minIntentScore
        date startDate
        date endDate
        string status
        ObjectId createdBy FK
        boolean isArchived
    }

    CAMPAIGN_ACCOUNTS {
        ObjectId _id PK
        ObjectId campaign FK
        ObjectId company FK
        ObjectId addedBy FK
        string status
        number enquiriesCount
    }

    TASKS {
        ObjectId _id PK
        string title
        ObjectId assignedTo FK
        ObjectId createdBy FK
        ObjectId company FK
        ObjectId lead FK
        date dueDate
        string priority
        string status
    }

    NOTIFICATIONS {
        ObjectId _id PK
        ObjectId recipient FK
        string type
        string title
        string message
        boolean isRead
        ObjectId relatedCompany FK
        ObjectId relatedLead FK
        ObjectId relatedTask FK
        ObjectId relatedCampaign FK
    }
```

---

## 2. Cardinality & Relationship Notes

- **Users -> Companies (`1:N`):** A Sales Representative (`assignedTo`) can own many prospect/customer companies; each company has at most one primary assigned Sales Representative.
- **Companies -> Contacts (`1:N`):** Every contact belongs to exactly one company (`company` required); a company can have multiple contacts.
- **Companies & Contacts -> Leads (`1:N`):** A lead must reference a `Company` and optionally references a primary `Contact` from that company.
- **Companies -> Activities (`1:N`, optional):** Recorded visitor events link to a `Company` when mapped via seeded visitor/demo identity, or remain `company: null` for unmapped anonymous sessions.
- **Campaigns <-> Companies (`M:N` via `CampaignAccounts`):** `CampaignAccounts` models the many-to-many targeting relationship with a unique `{ campaign, company }` constraint and per-account campaign status (`Targeted`, `Engaged`, `Enquired`, `Converted`).
- **Leads / Companies -> Tasks (`1:N`):** Follow-up tasks link to a `Lead` and/or `Company` and must be assigned to a `User`.
- **Users -> Notifications (`1:N`):** Every notification has a single `recipient` user (`User._id`) so read/unread states are strictly personal.
