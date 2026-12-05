# NAGAR DRISHTI — 3-Minute Hackathon Demo Script

## Pre-Demo Setup (10 seconds)
1. Ensure backend (`http://localhost:5000`) and frontend (`http://localhost:5173`) are running.
2. Click **"Reset Demo Data"** in the top amber Demo Banner so the Varanasi baseline is clean (22 synthetic complaints).

---

## Live Walkthrough (Under 3 Minutes)

### 0:00 – 0:25 | Landing & City Map Overview
- Open `http://localhost:5173`. Highlight the tagline *"From Civic Complaints to Verified Action"* and the clearly labeled Varanasi synthetic demo snapshot.
- Open **City Map** (`/map`), toggle **Show Density Zones**, and filter by `Sanitation` / `Critical` to show live geo-pins across Lanka, Assi Ghat, Cantt, and Godowlia.

### 0:25 – 1:15 | Citizen Hindi Report + AI Triage + Duplicate Detection
1. Click **Login** → click the **Citizen** quick-fill card (`citizen@nagardrishti.demo` / `Demo@1234`) → Sign In.
2. Click **Report Issue** (`/report`).
3. Click **"Fill Demo Hindi Complaint"** (populates *"लंका गेट के पास सड़क किनारे बहुत सारा कचरा जमा है..."*) and optionally drag-and-drop a sample photo.
4. Click **"Analyze with AI"**:
   - Point out the structured JSON triage: **Garbage Accumulation**, **High severity**, **Sanitation Department**, confidence score, and editable fields.
   - Point out the **Duplicate Detection Alert** showing nearby `ND-VNS-1001` in Lanka with a **"Support Existing"** button (and explain we never auto-reject!).
5. Change Locality to `Assi Ghat` (so this is a new spot), check the Consent box, and click **"Confirm & Submit Complaint"**.

### 1:15 – 2:10 | Municipal Officer Field Resolution + AI Verification
1. Logout and click **Login** → click **Officer (Sanitation)** quick-fill (`officer.sanitation@nagardrishti.demo`) → Sign In.
2. On the **Officer Desk** (`/officer`), locate the newly created `ND-VNS-1023` complaint.
3. Click **Accept**, then click **Manage**:
   - Change status to **Resolved**, override priority if needed, add a citizen-visible note (*"Sanitation team cleared waste"*), and add an internal note (hidden from citizens).
   - Attach a cleaned-site photo in **Upload Resolution Photo** and click **Save Officer Update**.
   - Show the **AI Verification Verdict** (`likely_resolved` with confidence and mandatory human confirmation notice).

### 2:10 – 2:45 | Citizen Verification & Reopen Protection
1. Sign back in as **Citizen** (`citizen@nagardrishti.demo`), open `ND-VNS-1023`.
2. Show the before/after evidence, AI verification summary, and **Action Timeline** (`Reported → AI Analyzed → Assigned → In Progress → Resolved`).
3. Select 5★ rating and click **"Confirm Resolved & Submit Feedback"** → status transitions to **Verified**.

### 2:45 – 3:00 | Admin Analytics & Audit Trail
1. Sign in as **Admin** (`admin@nagardrishti.demo`) → open **Admin Command Center** (`/admin`).
2. Show the live DB-computed KPIs, Recharts trends/category/area/department charts, and **Audit Logs** tab recording every step of the demo!
