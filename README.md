# NAGAR DRISHTI — AI Civic Action Agent

> **"From Civic Complaints to Verified Action"**

NAGAR DRISHTI is a full-stack, AI-assisted civic issue reporting, triage, routing, and verification platform designed for Indian municipalities (demonstrated with synthetic civic records for **Varanasi, Uttar Pradesh**).

> **Disclaimer:** All pre-loaded data, statistics, and demo accounts in this MVP are synthetic demonstration records and are **not** connected to Varanasi Nagar Nigam or any official government department.

---

## 1. Problem Statement & Solution

**Problem:** Urban civic complaints are often submitted as unstructured text or photos, misrouted between departments, duplicated across nearby streets, and closed without verifiable field evidence or citizen confirmation.

**Solution:** NAGAR DRISHTI structures the full civic lifecycle:
`Citizen Report → AI Analysis → Duplicate Detection → Department Routing → Officer Assignment → Resolution → AI Verification → Citizen Feedback`

---

## 2. Key Features

- **Multilingual AI Triage (English & Hindi):** Extracts structured category, title, summary, severity recommendation, reasoning, and suggested department from complaint descriptions and photos (Gemini Vision provider with deterministic Demo AI fallback).
- **Geo-Spatial & Text Duplicate Detection:** Uses Haversine distance + Jaccard similarity to alert citizens about nearby similar complaints and let them support existing tickets.
- **Smart Department Routing:** Maps issues (Garbage, Pothole, Water Leakage, Streetlight, Drainage, Open Manhole, Waterlogging) to municipal departments while preserving human override.
- **Interactive Varanasi OpenStreetMap:** Filterable Leaflet map with category/status markers, popups, density circle overlays, and map/list toggle.
- **Role-Based Dashboards:**
  - **Citizen Dashboard:** Private complaint tracking, timeline stepper, supporting evidence upload, citizen verification & rating, reopen flow.
  - **Municipal Officer Desk:** Priority queue, accept/assign workflow, status updates, internal notes (hidden from citizens), resolution photo upload + AI before/after verification.
  - **Admin Command Center:** Database-computed KPIs, Recharts analytics, department CRUD, user/officer management, audit logs, and one-click Demo Data Reset.
- **Conversational Civic Assistant:** Answers reporting/department/status questions and enforces RBAC so private complaint details are never leaked.

---

## 3. Architecture Diagram

```mermaid
flowchart LR
    C["Citizen / Officer / Admin (React + Vite + Tailwind + Leaflet)"] -->|JWT + HTTPS REST| API["Express.js API Gateway (Helmet, CORS, Rate Limit, Zod)"]
    API --> AUTH["JWT & RBAC Middleware"]
    API --> CS["Complaint & Routing Services"]
    API --> AI["AI Provider Abstraction"]
    AI -->|When AI_API_KEY set| GEM["Gemini Vision / Text API"]
    AI -->|Fallback / DEMO_MODE| MOCK["Deterministic Demo AI"]
    CS --> STORE["Unified Data Store"]
    STORE -->|MONGODB_URI configured| MONGO["MongoDB / Atlas (Mongoose)"]
    STORE -->|DEMO_MODE=true| MEM["In-Memory Varanasi Seed Store"]
    API --> IMG["Storage Service (Cloudinary / Local /uploads)"]
```

---

## 4. Tech Stack

- **Frontend:** React 18, Vite, Tailwind CSS, React Router v6, Axios, Lucide React, Recharts, Leaflet & React Leaflet, Vitest
- **Backend:** Node.js, Express.js, Mongoose, JWT (`jsonwebtoken`), `bcryptjs`, Zod, Multer, Helmet, `express-rate-limit`, Node Test Runner + Supertest
- **Storage & AI:** MongoDB Atlas (or explicit Demo Mode), Cloudinary (or local `/uploads`), Gemini API (or deterministic Demo AI)

---

## 5. Folder Structure

```text
iitb/
├── package.json
├── README.md
├── API_DOCS.md
├── DEMO_SCRIPT.md
├── server/
│   ├── .env.example
│   ├── package.json
│   ├── tests/api.test.js
│   └── src/
│       ├── app.js
│       ├── server.js
│       ├── config/ (env.js, db.js, cloudinary.js)
│       ├── controllers/
│       ├── middleware/
│       ├── models/ (User, Complaint, Department, Notification, AuditLog)
│       ├── routes/
│       ├── services/
│       │   ├── ai/ (provider, geminiProvider, mockAiProvider, duplicateDetector, civicAssistant)
│       │   ├── complaint/ (departmentRouter, complaintService, metricsService)
│       │   ├── notification/
│       │   ├── storage/
│       │   └── store/ (dataStore.js)
│       ├── utils/ (seedData.js, seedScript.js, sanitize.js, geo.js, textSimilarity.js, constants.js)
│       └── validators/
└── client/
    ├── .env.example
    ├── package.json
    ├── vite.config.js
    └── src/
        ├── App.jsx
        ├── context/AuthContext.jsx
        ├── services/api.js
        ├── utils/
        ├── components/ (common, layout, complaints, map, ai, charts)
        ├── pages/ (Home, Login, Register, ForgotPassword, CitizenDashboard, ReportIssue, ComplaintDetails, CityMap, OfficerDashboard, AdminDashboard, Profile, NotFound)
        └── test/components.test.jsx
```

---

## 6. Installation & Local Setup

### Prerequisites
- Node.js `v20+` (verified on `v24.12.0`)
- npm `v10+`

### Install Dependencies
```bash
npm --prefix server install
npm --prefix client install
```

### Environment Configuration
Copy `.env.example` to `.env` in both `server/` and `client/`:

**`server/.env`**
```env
PORT=5000
NODE_ENV=development
MONGODB_URI=
JWT_SECRET=replace-with-strong-secret
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
AI_PROVIDER=mock
AI_API_KEY=
AI_MODEL=gemini-2.5-flash
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
DEMO_MODE=true
```

**`client/.env`**
```env
VITE_API_URL=http://localhost:5000/api
VITE_MAP_TILE_URL=https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png
```

### Enabling Real MongoDB & Real Gemini AI
1. **MongoDB Atlas / Local MongoDB:** Set `MONGODB_URI=mongodb+srv://...`, set `DEMO_MODE=false`, and run `npm --prefix server run seed` to populate departments, demo users, and 22 synthetic Varanasi incidents.
2. **Gemini API:** Set `AI_PROVIDER=gemini`, `AI_API_KEY=your_gemini_api_key`, and `AI_MODEL=gemini-2.5-flash`.
3. **Cloudinary:** Set `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, and `CLOUDINARY_API_SECRET`. If omitted, images save to `server/uploads/`.

### Run Locally
Open two terminals:
```bash
# Terminal 1 — Backend API (http://localhost:5000)
npm --prefix server run dev

# Terminal 2 — Frontend UI (http://localhost:5173)
npm --prefix client run dev
```

---

## 7. Demo Mode & Credentials

When `DEMO_MODE=true` and `MONGODB_URI` is empty, the server boots with a deterministic in-memory Varanasi dataset (22 synthetic complaints, 6 departments, 5 accounts) and clearly marks UI/API responses as **Demo Mode**.

| Role | Email | Password |
| :--- | :--- | :--- |
| **Citizen** | `citizen@nagardrishti.demo` | `Demo@1234` |
| **Citizen 2** | `meera@nagardrishti.demo` | `Demo@1234` |
| **Officer (Sanitation)** | `officer.sanitation@nagardrishti.demo` | `Demo@1234` |
| **Officer (Roads/Infra)** | `officer.infra@nagardrishti.demo` | `Demo@1234` |
| **Admin** | `admin@nagardrishti.demo` | `Demo@1234` |

Reset demo data anytime via the top Demo Banner button, Admin Command Center (`Reset Demo Dataset`), or `POST /api/public/reset-demo`.

---

## 8. Testing

```bash
# Backend API & RBAC integration tests (Node test runner + Supertest)
npm --prefix server test

# Frontend component unit tests (Vitest + Testing Library)
npm --prefix client test

# Production frontend bundle check
npm --prefix client run build
```

---

## 9. Deployment Guide

- **Frontend (Vercel / Netlify):** Root directory `client`, build command `npm run build`, output directory `dist`, set `VITE_API_URL` to your deployed backend `/api` URL.
- **Backend (Render):** Root directory `server`, build command `npm install`, start command `npm start`, configure `MONGODB_URI`, `JWT_SECRET`, `CLIENT_URL`, and optional `AI_API_KEY` / `CLOUDINARY_*`.

---

## 10. Known Limitations & Future Scope

- **Limitations:** In-memory Demo Mode resets when the server restarts (use `MONGODB_URI` for persistence). Public map uses OpenStreetMap tiles (requires internet in the user's browser).
- **Future Scope:** WhatsApp/IVR citizen intake bot, ward-level geospatial clustering polygons, SLA escalation webhooks, and multilingual voice-to-complaint transcription.
