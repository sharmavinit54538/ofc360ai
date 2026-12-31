# OFC360 — Multi-Tenant AI-Powered Enterprise HRMS

> **One conversational command workspace for every HR, Payroll, Operations, Governance, and Workplace workflow — engineered for privacy with self-hosted offline AI and wildcard multi-tenancy.**

![React](https://img.shields.io/badge/React-19.3-61DAFB?logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-7.1-3178C6?logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8.4-646CFF?logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4.3-06B6D4?logo=tailwindcss&logoColor=white)
![Architecture](https://img.shields.io/badge/Architecture-Multi--Tenant_SaaS-1A63DB)
![Offline AI](https://img.shields.io/badge/AI_Engine-Self--Hosted_Offline_(Ollama)-0D0D0D)
![Backend Target](https://img.shields.io/badge/Backend_Spec-FastAPI_%7C_Celery_%7C_PostgreSQL-009688)

**Built by [EquinoxSphere](https://equinoxsphere.com) · Platform: [ofc360.com](https://ofc360.com) · Led by Vinit Sharma (Founder, Director, CTO & AI Engineer)**

---

## Documentation Index

1. [Repository Scope and Truthfulness Note](#1-repository-scope-and-truthfulness-note)
2. [High-Level System Architecture](#2-high-level-system-architecture)
3. [Multi-Tenant Request and 28-Role RBAC Isolation](#3-multi-tenant-request-and-28-role-rbac-isolation)
4. [Offline Zero-API AI and Voice Assistant Pipeline](#4-offline-zero-api-ai-and-voice-assistant-pipeline)
5. [Module Ecosystem Map](#5-module-ecosystem-map)
6. [Core Business Workflows](#6-core-business-workflows)
   - [Face-Recognition and GPS Attendance Check-In](#61-face-recognition-and-gps-attendance-check-in)
   - [Leave and Approval Workflow](#62-leave-and-approval-workflow)
   - [Automated Payroll Engine (14 Modules)](#63-automated-payroll-engine-14-modules)
   - [Employee Exit and Full and Final Settlement](#64-employee-exit-and-full-and-final-settlement)
7. [Core Database Entity Relationship Diagram](#7-core-database-entity-relationship-diagram)
8. [Docker and AWS EC2 Production Deployment](#8-docker-and-aws-ec2-production-deployment)
9. [Module Matrix and Role Sync](#9-module-matrix-and-role-sync)
10. [Repository Structure, Quickstart and Local Setup](#10-repository-structure-quickstart-and-local-setup)
11. [Security, Governance and Privacy Architecture](#11-security-governance-and-privacy-architecture)
12. [Product Roadmap](#12-product-roadmap)
13. [Ownership and Contact](#13-ownership-and-contact)

---

## 1. Repository Scope and Truthfulness Note

To keep technical documentation strictly aligned with source control:

- **Present in this repository (`ofc360ai`):** The production frontend command workspace built with **React 19.3.1**, **TypeScript 7.1**, **Vite 8.4.5**, **Tailwind CSS 4.3.5**, **Lucide React 1.97**, and **Recharts 3.11.3**. It includes the conversational command interface, Web Speech API Voice Mode, `@` plugin mention palette, 3D Orbital Org Tree, Auth & 4-step Company Setup Wizard, client-side state store (`src/data/harchiqStore.tsx`), intent router (`src/lib/intentRouter.ts`), 5 active frontend RBAC personas (`hr-admin`, `executive`, `manager`, `employee`, `it-admin`), and 19 toggleable module suites under `src/components/widgets/`.
- **Platform Reference Architecture (Backend / AI / Infra):** FastAPI, Celery, Redis, PostgreSQL + Alembic, Ollama (Llama 3 / Mistral), LangChain, FAISS, HuggingFace embeddings, Docker Compose on AWS EC2, Nginx wildcard subdomain routing (`*.ofc360.com`), 28-role enterprise RBAC matrix, and React Native (Expo) companion mobile apps represent the target OFC360 backend and deployment architecture integrated separately from this frontend workspace.
- **No fabricated endpoints or secrets:** Exact API routes, Alembic migration files, and `docker-compose.yml` live in the backend service repository and are represented conceptually below without inventing fake credentials, pricing, or benchmarks.

---

## 2. High-Level System Architecture

```mermaid
flowchart TB
  subgraph Client["Client Layer"]
    WebUI["Web Command UI (React 19, Vite, TS)"]
    MobileApp["Mobile Roadmap (React Native Expo)"]
  end

  subgraph Edge["Edge Layer (AWS EC2 Host)"]
    Nginx["Nginx Reverse Proxy (Wildcard TLS *.ofc360.com)"]
  end

  subgraph App["Application Layer"]
    FastAPI["FastAPI Backend (Auth, Tenant, RBAC)"]
    CeleryWorker["Celery Worker (Payroll, Letters, Sync)"]
    CeleryBeat["Celery Beat (Scheduled Jobs)"]
  end

  subgraph AI["Offline Self-Hosted AI Engine"]
    LangChain["LangChain Orchestrator"]
    Embeddings["HuggingFace Embeddings"]
    FAISS["FAISS Vector Store (Per-Tenant)"]
    Ollama["Ollama Server (Llama 3 / Mistral)"]
  end

  subgraph Data["Data and Storage Layer"]
    Postgres["PostgreSQL (Tenant-Scoped Schemas)"]
    Redis["Redis (Celery Broker and Cache)"]
    Media["Persistent Media Volume (Docs, IDs, Assets)"]
  end

  WebUI --> Nginx
  MobileApp -.-> Nginx
  Nginx --> FastAPI
  FastAPI --> Postgres
  FastAPI --> Redis
  FastAPI --> Media
  FastAPI --> LangChain
  CeleryBeat --> Redis
  Redis --> CeleryWorker
  CeleryWorker --> Postgres
  CeleryWorker --> Media
  LangChain --> Embeddings
  Embeddings --> FAISS
  LangChain --> Ollama
```

*End-to-end layered architecture connecting the React command workspace, Nginx wildcard edge proxy, FastAPI/Celery application tier, private offline AI stack, and persistent data layer inside an AWS EC2 Docker host.*

---

## 3. Multi-Tenant Request and 28-Role RBAC Isolation

```mermaid
sequenceDiagram
  autonumber
  actor User as "Employee or Admin"
  participant Edge as "Nginx (*.ofc360.com)"
  participant API as "FastAPI Gateway"
  participant Auth as "JWT and RBAC Guard"
  participant DB as "PostgreSQL (Scoped)"

  User->>Edge: "HTTPS Request (acme.ofc360.com)"
  Edge->>API: "Forward with Host and TLS Headers"
  API->>API: "Resolve Tenant Slug (acme)"
  API->>Auth: "Verify JWT Signature and Tenant Claim"
  Auth->>Auth: "Evaluate 28-Role RBAC Matrix"
  alt Permission Denied
    Auth-->>User: "403 Access Restricted Card"
  else Permission Granted
    Auth->>DB: "Execute Query with tenant_id Filter"
    DB-->>API: "Tenant-Isolated Records"
    API-->>User: "Scoped JSON Payload"
  end
```

*Request lifecycle enforcing wildcard subdomain tenant resolution, JWT claim verification, 28-role RBAC checks, and tenant-scoped PostgreSQL isolation on every call.*

```mermaid
flowchart LR
  Subdomain["Host Header (tenant.ofc360.com)"] --> Slug["Tenant Slug Resolver"]
  Slug --> Role["28-Role Permission Evaluator"]
  Role --> Scope["Row-Level Scope (Org / Dept / Self)"]
  Scope --> Audit["Security Audit Event Log"]
```

*Compact tenant-to-scope evaluation path converting a subdomain host header into a row-level access filter and audit log entry.*

> **Frontend Alignment:** In this repository, RBAC is actively demonstrated across 5 primary personas (`hr-admin`, `executive`, `manager`, `employee`, `it-admin`) with `AccessRestrictedCard.tsx`, role-scoped dashboard KPIs, and `SecurityAuditEvent` logging in `src/data/harchiqStore.tsx`.

---

## 4. Offline Zero-API AI and Voice Assistant Pipeline

```mermaid
flowchart LR
  Voice["Voice or Text Input (Command Bar)"] --> Speech["Browser Speech-to-Text (Web Speech API)"]
  Speech --> Intent["Intent Router (English, Hinglish, Typos)"]
  Intent --> API["FastAPI AI Endpoint"]
  API --> LC["LangChain Orchestration"]
  LC --> Emb["HuggingFace Embeddings"]
  Emb --> Vec["FAISS Vector Index (Local)"]
  Vec --> LLM["Ollama Local LLM (Llama 3 / Mistral)"]
  LLM --> Action["Grounded Answer or Action Card"]
  Action --> TTS["Optional Spoken Reply (TTS)"]
```

*Zero-third-party-API AI pipeline processing voice and text commands locally through LangChain, HuggingFace embeddings, FAISS retrieval, and Ollama inside the private server boundary.*

> **Frontend Alignment:** `src/lib/intentRouter.ts`, `src/hooks/useVoiceMode.ts`, `src/lib/spokenReplies.ts`, and `src/components/VoiceModeOverlay.tsx` power local intent dispatch, anti-self-echo voice mode, and `@` plugin command routing in this repo.

---

## 5. Module Ecosystem Map

### 5.1 Core HR, Attendance, Payroll and Compliance

```mermaid
flowchart TD
  Core["Core HR and People Ops"]
  Core --> Dir["Directory and Add Employee"]
  Core --> Org["3D Orbital Org Tree"]
  Core --> Onb["Onboarding and Pre-Boarding (Day 1 to 90)"]
  Core --> Off["Offboarding and F and F Settlement"]

  Ops["Workforce Operations"]
  Ops --> Att["Smart Attendance (Face Camera and GPS)"]
  Ops --> Leave["Leave Engine (CL, SL, EL, Comp-Off)"]
  Ops --> Shift["Shifts, Roster, Swaps and Timesheets"]
  Ops --> Break["Live Break Tracking (Who Is On Break)"]
  Ops --> Field["Field Visits (Shift-Only Check-Ins)"]

  Pay["Payroll and Compliance"]
  Pay --> Pay14["14-Module Payroll Suite"]
  Pay --> Docs["Offer Letters, Experience Letters and ID Cards"]
  Pay --> Perf["Performance, OKRs, 360 and Praise"]
  Pay --> Rec["Recruitment (ATS, Interviews, Offers)"]
  Pay --> Ana["Analytics and Graphical Attendance Reports"]
```

*Module map covering Core HR lifecycle, workforce operations, payroll processing, compliance documents, recruitment, performance, and analytics.*

### 5.2 Workplace Admin, Governance, Command UI and White-Labeling

```mermaid
flowchart TD
  Admin["Workplace Administration"]
  Admin --> Assets["IT Assets, Repairs and Licenses"]
  Admin --> Help["HR and IT Helpdesk (SLA + KB)"]
  Admin --> Travel["Travel, Advances and Expenses"]
  Admin --> Book["Room, Desk and Parking Booking"]
  Admin --> LMS["LMS, Skill Matrix and Certifications"]
  Admin --> Canteen["Canteen Meals, Events and RSVP Passes"]

  Gov["Governance and Communications"]
  Gov --> Policy["Culture, Handbook and Policies"]
  Gov --> POSH["POSH IC Case Room and Grievances"]
  Gov --> Ann["Announcements and Read Receipts"]
  Gov --> Greet["Dynamic Greeting Engine and Celebrations"]

  Shell["Command UI and Platform Controls"]
  Shell --> Plugins["Plugins Manager (19 Toggleable Suites)"]
  Shell --> Brand["White-Label Theme (Light / Dark / Logo)"]
  Shell --> Trust["Trust Center (Security, Privacy, Exports)"]
  Shell --> Setup["Company Setup Wizard (Stamp, Logo, E-Sign)"]
```

*Module map covering workplace administration suites, governance and POSH compliance, dynamic greetings, plugins consolidation, white-labeling, and trust controls.*

---

## 6. Core Business Workflows

### 6.1 Face-Recognition and GPS Attendance Check-In

```mermaid
sequenceDiagram
  autonumber
  actor Emp as "Employee"
  participant UI as "SmartAttendanceCard"
  participant Geo as "Camera and GPS API"
  participant Val as "Verifier and Geofence"
  participant Store as "Store / API Persistence"
  participant Dash as "Dashboard and Analytics"

  Emp->>UI: "Tap Check In or Check Out"
  UI->>Geo: "Capture Front Camera Frame and Coordinates"
  Geo-->>UI: "Snapshot + Lat/Lng + Accuracy (Meters)"
  UI->>Val: "Compute Haversine Distance vs Branch Geofence"
  Val-->>UI: "Inside / Remote / Outside / Low-Accuracy Status"
  UI->>Store: "Persist AttendancePunch and Audit Event"
  Store->>Dash: "Sync Live KPIs and Attendance Charts"
```

*Explicit on-demand attendance check-in sequence combining camera capture, GPS geofence validation, persistent storage, and live dashboard synchronization.*

### 6.2 Leave and Approval Workflow

```mermaid
stateDiagram-v2
  [*] --> Draft
  Draft --> Submitted: "Apply Leave (Days and Overlap Check)"
  Submitted --> ManagerReview: "Route to Reporting Manager"
  ManagerReview --> EscalatedHR: "Duration > Policy Threshold"
  ManagerReview --> Approved: "Manager Approves"
  ManagerReview --> Rejected: "Reject (Reason Required)"
  EscalatedHR --> Approved: "HR Admin Approves"
  EscalatedHR --> Rejected: "HR Admin Rejects"
  Submitted --> Withdrawn: "Employee Cancels"
  Approved --> LedgerUpdated: "Deduct Balance and Feed Payroll LOP"
  LedgerUpdated --> [*]
  Rejected --> [*]
  Withdrawn --> [*]
```

*State lifecycle of a leave request from draft and overlap validation through manager review, HR escalation, ledger deduction, and payroll LOP integration.*

### 6.3 Automated Payroll Engine (14 Modules)

```mermaid
flowchart LR
  Att["Attendance and Late Flags"] --> Inp["Variable Inputs and LOP"]
  Shifts["Approved Overtime Hours"] --> Inp
  Leaves["Unpaid / Approved Leaves"] --> Inp
  Field["Travel and Field Mileage"] --> Inp

  Inp --> Engine["14-Module Payroll Engine (Run, Tax, Statutory, Revisions)"]
  Engine --> Review["Validation and Approval Gate"]
  Review --> Docs["Payslips, Bank Advice and Form Summaries"]
  Docs --> Queue["Celery Async Distribution Queue"]
  Queue --> Notify["Employee Self-Service Portal"]
```

*Horizontal payroll processing pipeline aggregating attendance, shifts, leaves, and expense inputs through validation, compliance calculations, and asynchronous payslip delivery.*

### 6.4 Employee Exit and Full and Final Settlement

```mermaid
stateDiagram-v2
  [*] --> ResignationSubmitted
  ResignationSubmitted --> NoticePeriod: "Approve Separation and LWD"
  NoticePeriod --> ClearancePending: "Open Cross-Team Checklists"
  ClearancePending --> ClearancePending: "Return Assets, Revoke SSO, KT Handover"
  ClearancePending --> ReadyForFnF: "All Blocking Items Cleared"
  ReadyForFnF --> FnFCalculated: "Settlement and Recovery Review"
  FnFCalculated --> ExitLettersIssued: "Relieving and Experience Letters"
  ExitLettersIssued --> Deprovisioned: "Disable Face ID and ID Card"
  Deprovisioned --> AlumniArchived: "Consent-Based Alumni Record"
  AlumniArchived --> [*]
```

*Offboarding lifecycle ensuring IT access, hardware returns, knowledge transfer, Full and Final settlement, exit letters, and deprovisioning complete in strict sequence.*

---

## 7. Core Database Entity Relationship Diagram

```mermaid
erDiagram
  TENANT ||--o{ USER_ACCOUNT : "scopes"
  TENANT ||--o{ DEPARTMENT : "owns"
  TENANT ||--o{ EMPLOYEE : "employs"
  ROLE_RBAC ||--o{ USER_ACCOUNT : "assigns"
  DEPARTMENT ||--o{ EMPLOYEE : "groups"
  EMPLOYEE ||--o{ ATTENDANCE_LOG : "records"
  EMPLOYEE ||--o{ LEAVE_REQUEST : "submits"
  EMPLOYEE ||--o{ SHIFT_SCHEDULE : "assigned"
  EMPLOYEE ||--o{ PAYROLL_RUN : "included_in"
  EMPLOYEE ||--o{ ASSET : "holds"
  EMPLOYEE ||--o{ VISITOR_PASS : "hosts"
  EMPLOYEE ||--o{ HELPDESK_TICKET : "raises"
  EMPLOYEE ||--o| EXIT_SETTLEMENT : "finalizes"

  TENANT {
    uuid id PK
    string slug UK
    string name
    string status
  }
  USER_ACCOUNT {
    uuid id PK
    uuid tenant_id FK
    uuid role_id FK
    string email UK
    bool is_verified
  }
  ROLE_RBAC {
    uuid id PK
    string code UK
    jsonb permissions
  }
  DEPARTMENT {
    uuid id PK
    uuid tenant_id FK
    string name
  }
  EMPLOYEE {
    uuid id PK
    uuid tenant_id FK
    uuid department_id FK
    uuid manager_id FK
    string emp_code UK
    string status
  }
  ATTENDANCE_LOG {
    uuid id PK
    uuid tenant_id FK
    uuid employee_id FK
    timestamp punched_at
    string location_status
  }
  LEAVE_REQUEST {
    uuid id PK
    uuid tenant_id FK
    uuid employee_id FK
    date start_date
    date end_date
    string status
  }
  SHIFT_SCHEDULE {
    uuid id PK
    uuid tenant_id FK
    uuid employee_id FK
    date shift_date
    string template_code
  }
  PAYROLL_RUN {
    uuid id PK
    uuid tenant_id FK
    string period
    string status
  }
  ASSET {
    uuid id PK
    uuid tenant_id FK
    uuid assigned_to FK
    string asset_tag UK
    string status
  }
  VISITOR_PASS {
    uuid id PK
    uuid tenant_id FK
    uuid host_employee_id FK
    string pass_code UK
  }
  HELPDESK_TICKET {
    uuid id PK
    uuid tenant_id FK
    uuid requester_id FK
    string category
    string status
  }
  EXIT_SETTLEMENT {
    uuid id PK
    uuid tenant_id FK
    uuid employee_id FK
    date last_working_day
    string fnf_status
  }
```

*Target relational schema showing tenant scoping across core identity, HR, attendance, leave, shift, payroll, asset, visitor, helpdesk, and exit settlement entities.*

---

## 8. Docker and AWS EC2 Production Deployment

```mermaid
flowchart TB
  Internet["Public HTTPS Traffic (Port 443)"] --> Proxy["Nginx Container (Exposed 80 / 443)"]

  subgraph EC2["AWS EC2 Host (Docker Network: ofc360_internal)"]
    Proxy --> FE["Frontend Static Bundle (ofc360-web)"]
    Proxy --> BE["FastAPI Container (Port 8000 Internal)"]
    BE --> PG["PostgreSQL Container (Port 5432 Internal)"]
    BE --> RD["Redis Container (Port 6379 Internal)"]
    BE --> OL["Ollama AI Container (Port 11434 Internal)"]
    CW["Celery Worker Container"] --> RD
    CW --> PG
    CB["Celery Beat Container"] --> RD

    VolPG["Volume: postgres_data"] --- PG
    VolFAISS["Volume: faiss_indices"] --- BE
    VolOllama["Volume: ollama_models"] --- OL
    VolMedia["Volume: media_uploads"] --- BE
    VolMedia --- CW
  end
```

*Target AWS EC2 Docker topology isolating database, cache, Celery workers, and Ollama inside an internal network while exposing only Nginx TLS ports externally.*

---

## 9. Module Matrix and Role Sync

| Module Category | Key Capabilities (In Repo) | Primary Roles | Async / AI Integration |
| :--- | :--- | :--- | :--- |
| **Core HR and Org** | Directory, Add Employee, 3D Orbital Org Tree, Company Setup Wizard | `hr-admin`, `executive`, `manager` | Intent search, profile cards, setup sync |
| **Workforce Ops** | Smart Attendance (Camera + GPS), Leave Engine, Shifts, Roster, Live Break Tracking, Field Visits | All roles (scoped) | Voice check-in cues, `"who is on break"` query |
| **Payroll and Exits** | 14-Module Payroll Suite, Offer/Relieving Letters, CR80 ID Cards, Offboarding F&F | `hr-admin`, `executive`, self payslip | Async PDF/letter generation (Celery spec) |
| **Talent and Growth** | Recruitment ATS, Interviews, Offers, Performance OKRs, 360 Praise, LMS and Skills | `hr-admin`, `manager`, `executive`, self | Funnel analytics, offer letter handoff |
| **Workplace Admin** | IT Assets, Helpdesk (SLA + KB), Travel and Expenses, Room/Desk/Parking Booking, Canteen and Events | `hr-admin`, `it-admin`, `employee` | FAQ deflection, repair and clearance sync |
| **Governance and Comms** | Handbook, Policies, POSH IC Case Room, Grievances, Announcements, Greeting Engine | `hr-admin`, `executive`, IC members, self | Context-aware greetings, policy ack alerts |
| **Platform Shell** | `@` Plugin Mentions, 19 Toggleable Plugins, White-Label Theme, Trust Center, Global Search | All roles (personal theme) | Local intent routing, Web Speech Voice Mode |

---

## 10. Repository Structure, Quickstart and Local Setup

### Actual Repository Tree (`ofc360ai`)

```text
ofc360ai/
├── public/
│   ├── _redirects                 # SPA routing fallback rules
│   ├── favicon.svg
│   ├── icons.svg
│   └── ofc360-logo.jpg            # Brand mark asset
├── src/
│   ├── components/
│   │   ├── auth/                  # AuthFlowPage, CompanySetupWizard
│   │   ├── branding/              # BrandLogoMark, BrandingThemeModal
│   │   ├── greeting/              # GreetingHeader, GreetingSettingsModal
│   │   ├── marketing/             # HomePage, AboutPage, ServicesPage, PricingPage
│   │   ├── trust/                 # TrustCenterModal, Security/Privacy/Terms/DataControls
│   │   ├── widgets/               # 19 module suites + core dashboard/directory/org widgets
│   │   │   ├── analytics/         # AI Center, Attendance Graphs, Recruitment, Predictive, Reports
│   │   │   ├── announcements/     # Feed, Composer, Detail, Read Tracking
│   │   │   ├── assets/            # Inventory, AddAssetForm, Requests, Repairs, Licenses
│   │   │   ├── canteen/           # Daily Meals, Events RSVP, Passes, Vendor Billing
│   │   │   ├── documents/         # Letters Builder, ID Card Studio, Templates, Register
│   │   │   ├── field/             # Shift-only Visits, Clients, Route Log, Claims
│   │   │   ├── governance/        # Culture, Policies, POSH IC, Grievance, Surveys
│   │   │   ├── helpdesk/          # My Tickets, Agent Queue, Knowledge Base, SLA Analytics
│   │   │   ├── leave/             # My Leave, Calendar, Approvals, Balances, Policies
│   │   │   ├── lms/               # Catalog, Skill Matrix, Certifications, Paths, Budget
│   │   │   ├── offboarding/       # Active Exits, Resignations, Clearances, Alumni
│   │   │   ├── onboarding/        # Journeys, Pre-Boarding Portal, Checklists, BGV
│   │   │   ├── payroll/           # 14-Module Payroll Suite
│   │   │   ├── performance/       # OKRs, Appraisals, 360 & Praise, 1:1s, Calibration/PIP
│   │   │   ├── recruitment/       # Jobs, ATS Pipeline, Interviews, Offers, Referrals
│   │   │   ├── shifts/            # My Schedule, Roster, Swaps, BreakStatusCard, Rules
│   │   │   ├── travel/            # Trips, Approvals, Advances, Policies, Analytics
│   │   │   └── workplace/         # Book Space, My Bookings, Floor Timeline, Admin
│   │   ├── ChatComposer.tsx       # Command input bar + @ plugin mentions + voice trigger
│   │   ├── LeftRail.tsx           # Collapsible minimalist sidebar navigation
│   │   ├── SearchModal.tsx        # Ctrl+K / Cmd+K instant workspace search
│   │   └── VoiceModeOverlay.tsx   # Full-screen audio-reactive voice interface
│   ├── data/
│   │   ├── harchiqStore.tsx       # Central React Context state store (zero mock seed data)
│   │   ├── trustConfig.ts         # Security/privacy configuration metadata
│   │   └── *SeedData.ts           # Empty typed state initializers
│   ├── hooks/
│   │   └── useVoiceMode.ts        # Speech recognition + TTS anti-echo lifecycle
│   ├── lib/
│   │   ├── intentRouter.ts        # Natural English/Hinglish/typo intent routing
│   │   ├── router.ts              # Clean canonical URL router (/home, /login, /setup, /app)
│   │   ├── authStore.ts           # Session & company setup persistence helper
│   │   └── *Engine.ts             # Pure domain calculation helpers (payroll, leave, shift, etc.)
│   ├── types/
│   │   ├── hrms.ts                # Core TypeScript domain contracts
│   │   └── speech.d.ts            # Web Speech API declarations
│   ├── App.tsx                    # Workspace shell and widget dispatcher
│   ├── index.css                  # Tailwind v4 + Light/Dark CSS variable tokens
│   └── main.tsx
├── .gitignore
├── index.html
├── package.json
├── tsconfig.json
└── vite.config.ts
```

### Local Development (Frontend Workspace)

```bash
# 1. Install dependencies
npm install

# 2. Start Vite dev server
npm run dev

# 3. Type-check and build production bundle
npm run build

# 4. Preview built dist/ locally
npm run preview
```

### Canonical Application Routes (`src/lib/router.ts`)

| Route | Purpose |
| :--- | :--- |
| `/home`, `/about`, `/services`, `/pricing` | Public marketing pages |
| `/login`, `/register`, `/verify-email` | Authentication and 6-digit email verification |
| `/forgot-password`, `/reset-password` | Password recovery flow |
| `/setup` | 4-step Company & HR Admin Setup Wizard (Stamp, Logo, E-Signature) |
| `/app` | Main conversational OFC360 command workspace |

### Reference Backend `.env.example` (Production Stack Specification)

No real secrets are stored in this repository. When pairing with the FastAPI/Docker backend, configure:

| Group | Variable Name | Purpose |
| :--- | :--- | :--- |
| **App** | `APP_ENV`, `SECRET_KEY`, `JWT_ALGORITHM` | Runtime mode and JWT signing configuration |
| **Database** | `POSTGRES_HOST`, `POSTGRES_PORT`, `POSTGRES_DB`, `POSTGRES_USER`, `POSTGRES_PASSWORD` | PostgreSQL connection parameters |
| **Redis / Celery** | `REDIS_URL`, `CELERY_BROKER_URL`, `CELERY_RESULT_BACKEND` | Async task queue and cache endpoints |
| **AI / Ollama** | `OLLAMA_BASE_URL`, `OLLAMA_MODEL`, `EMBEDDING_MODEL`, `FAISS_INDEX_DIR` | Local LLM and vector retrieval paths |
| **Tenant / Nginx** | `BASE_DOMAIN`, `ALLOWED_ORIGINS` | Wildcard subdomain (`*.ofc360.com`) and CORS allowlist |
| **Storage** | `MEDIA_ROOT`, `MAX_UPLOAD_MB` | Local persistent volume for letters, logos, and assets |

### Verification Commands

```bash
# Frontend TypeScript + Vite build check
npm run build

# Frontend lint check
npm run lint
```

---

## 11. Security, Governance and Privacy Architecture

- **Tenant Isolation:** Wildcard subdomain resolution binds every request to a single `tenant_id` across database queries, FAISS vector indices, and uploaded media paths.
- **Role-Based Access Control:** 28-role enterprise permission specification (5 active personas demonstrated in the frontend UI) with explicit `AccessRestrictedCard` enforcement and zero silent privilege escalation.
- **Zero External AI Data Leakage:** Offline self-hosted Ollama, LangChain, HuggingFace embeddings, and local FAISS ensure employee records, payroll figures, and policy queries stay inside the company server.
- **POSH and Sensitive Data Boundaries:** Dedicated Internal Committee (IC) isolation rules keep POSH cases and anonymous whistleblower reports strictly separated from shared dashboards, announcements, and analytics exports.
- **Print & Display Privacy:** Birthdays display Month and Day only (never birth year or age). Field visit location capture runs explicitly on check-in/out only — no background GPS tracking.

---

## 12. Product Roadmap

```mermaid
gantt
  title OFC360 Platform Delivery Roadmap
  dateFormat  YYYY-MM-DD
  axisFormat  %b %Y

  section Completed Web Workspace
  Core HR, Directory, Org Tree and Auth Setup   :done, a1, 2026-07-01, 45d
  Workforce Ops, Leave, Shifts and Break Logs   :done, a2, 2026-08-15, 45d
  14-Module Payroll, Docs, ID Cards and Exits   :done, a3, 2026-10-01, 45d
  Admin Suites, Governance, Themes and Plugins  :done, a4, 2026-11-15, 45d

  section Target Backend and Offline AI
  FastAPI, PostgreSQL, Alembic and RBAC Sync    :active, b1, 2027-01-01, 60d
  Celery Async Queues and Wildcard Nginx EC2    :b2, 2027-02-15, 45d
  Ollama, LangChain and Per-Tenant FAISS RAG    :b3, 2027-03-15, 60d

  section Mobile Companion Roadmap
  React Native (Expo) iOS and Android Research  :c1, 2027-05-01, 45d
  Mobile Attendance, Approvals and Push Alerts  :c2, 2027-06-15, 60d
```

*Phased delivery timeline separating the completed web command workspace from the target FastAPI/AI backend integration and upcoming React Native (Expo) mobile apps.*

---

## 13. Ownership and Contact

- **Product:** **OFC360** — [ofc360.com](https://ofc360.com)
- **Organization:** **EquinoxSphere** — [equinoxsphere.com](https://equinoxsphere.com)
- **Founder, Director, CTO & AI Engineer:** **Vinit Sharma**
- **Repository:** [github.com/sharmavinit54538/ofc360ai](https://github.com/sharmavinit54538/ofc360ai)

---

*Built with care for calm, private, enterprise-grade workplace operations.*
