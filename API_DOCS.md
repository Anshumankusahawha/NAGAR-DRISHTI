# NAGAR DRISHTI — REST API Documentation

Base URL (local): `http://localhost:5000/api`

All private endpoints require header:
`Authorization: Bearer <JWT_TOKEN>`

Standard error envelope:
```json
{
  "success": false,
  "error": {
    "code": "ERROR_CODE",
    "message": "Human readable explanation"
  }
}
```

---

## 1. Authentication

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/auth/register` | Public | Registers a new account. Always enforces `role: "citizen"`. |
| `POST` | `/auth/login` | Public | Authenticates user and returns JWT + safe user profile. |
| `POST` | `/auth/logout` | Optional Auth | Logs logout event to audit log. |
| `GET` | `/auth/me` | Authenticated | Returns current user profile and notifications. |
| `PATCH` | `/auth/me` | Authenticated | Updates name, preferredLanguage (`en`/`hi`), phone, area. |
| `GET` | `/auth/notifications` | Authenticated | Lists notifications for the current user. |
| `PATCH` | `/auth/notifications/:id/read` | Authenticated | Marks notification as read. |

---

## 2. Complaints

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/complaints` | Authenticated | Creates complaint (`multipart/form-data` up to 4 images). Routes to department & records timeline. |
| `GET` | `/complaints` | Authenticated | Lists complaints with pagination & filters. Citizens see **only their own** complaints. |
| `GET` | `/complaints/:id` | Owner / Officer / Admin | Fetches complaint by Mongo `_id` or `ND-VNS-XXXX`. Strips `internalNotes` for citizens. |
| `PATCH` | `/complaints/:id` | Owner / Officer / Admin | Adds citizen additional info; officers/admins may update severity or category. |
| `POST` | `/complaints/:id/evidence` | Owner / Officer / Admin | Uploads supporting photos or officer resolution photos (`kind=resolution` triggers AI verification). |
| `POST` | `/complaints/:id/feedback` | Owner / Admin | Citizen rates resolution (`1-5`) and confirms closure (`status -> verified`). |
| `POST` | `/complaints/:id/reopen` | Owner / Admin | Reopens a resolved/verified complaint (`status -> reopened`) with reason. |
| `POST` | `/complaints/:id/assign` | Officer / Admin | Officer accepts unassigned complaint; Admin assigns any officer/department. |
| `POST` | `/complaints/:id/status` | Officer / Admin | Updates workflow status (`assigned`, `in_progress`, `resolved`) and optional `internalNote`. |
| `POST` | `/complaints/:id/support` | Authenticated | Increments community support count on an existing duplicate complaint. |

---

## 3. AI Services

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/ai/analyze-complaint` | Optional Auth | Analyzes image + Hindi/English text; returns structured JSON category, severity, department, confidence. |
| `POST` | `/ai/detect-duplicates` | Optional Auth | Finds nearby/similar complaints using Haversine proximity + Jaccard text similarity. |
| `POST` | `/ai/verify-resolution` | Officer / Admin | Compares original & resolution photos and returns `likely_resolved`, `partially_resolved`, `not_resolved`, or `uncertain`. |
| `POST` | `/ai/chat` | Optional Auth | Conversational Civic Assistant. Enforces RBAC for complaint-specific lookups. |

---

## 4. Officer & Admin

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/officer/dashboard` | Officer / Admin | Officer personal summary, city summary, unassigned & assigned queues. |
| `GET` | `/officer/complaints` | Officer / Admin | Filterable complaint queue (`scope`, `category`, `area`, `overdueOnly`, `search`). |
| `GET` | `/admin/dashboard` | Admin | Live DB analytics (`summary`, trends, category/area distributions, department performance). |
| `GET` | `/admin/users` | Admin | Lists all users (optionally filtered by `role`). |
| `PATCH` | `/admin/users/:id` | Admin | Updates user role, officer department, active state, or area. |
| `GET` | `/admin/departments` | Admin | Lists all municipal departments. |
| `POST` | `/admin/departments` | Admin | Creates a new department. |
| `PATCH` | `/admin/departments/:id` | Admin | Updates department details or SLA hours. |
| `GET` | `/admin/audit-logs` | Admin | Lists system audit trail entries. |
| `POST` | `/admin/reset-demo` | Admin | Resets synthetic Varanasi demo dataset. |

---

## 5. Public

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/public/stats` | Public | Anonymized summary metrics with demo disclaimer. |
| `GET` | `/public/complaints/map` | Public | Anonymized Varanasi coordinates & status markers for Leaflet map. |
| `GET` | `/public/departments` | Public | Active municipal departments. |
| `GET` | `/public/status` | Public | Server, database mode (`demo` / `mongodb`), and AI provider status. |
| `POST` | `/public/reset-demo` | Public (Demo Mode only) | Resets synthetic demo store when `DEMO_MODE=true`. |
