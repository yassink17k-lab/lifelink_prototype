# LifeLink — Emergency Patient Identification Prototype

LifeLink is a science fair prototype for a proposed emergency patient identification and
family notification system. Authorized hospital staff can identify registered patients who
cannot communicate (by National ID, face recognition, or fingerprint recognition), view
permitted medical information, and simulate notifying registered emergency contacts.

**All patient data in this prototype is fictional.** No real National ID numbers, medical
records, facial images, or fingerprints may be entered. Notifications are simulated — no real
SMS is ever sent. The prototype does not claim any medical or legal security certification.

## Technologies

- **React 18 + TypeScript** — UI
- **Vite** — dev server and build
- **Tailwind CSS** — styling (navy `#102A43`, teal `#2CBFAE`, light blue `#F3F8FC`, sky `#72B7E5`)
- **React Router** — multi-page navigation
- **Recharts** — dashboard charts
- **Supabase (PostgreSQL)** — database with row-level security, accessed through `@supabase/supabase-js`

## Setup

```bash
npm install
npm run dev
```

Environment variables (`VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`) are pre-configured in
`.env`. The schema lives in `supabase/migrations/` (core schema + fictional seed data).

## Database structure

| Table | Purpose |
| --- | --- |
| `patients` | Patient profiles, medical info, per-field status (confirmed/unconfirmed/unknown), verification + biometric enrollment flags |
| `emergency_contacts` | Contacts per patient (name, relationship, phone, primary flag) |
| `hospital_staff` | Staff accounts with `authorized` flag and access level |
| `identification_records` | Every identification attempt: method, searched value, match result, staff, timestamp |
| `notifications` | Simulated emergency notifications with message, status, and sender |
| `activity_logs` | Audit trail: sign-ins, searches, notifications, record changes |
| `demo_notes` | Prototype key/value store |

RLS is enabled on all tables with allow policies because this is a shared, fictional
demonstration database.

## Demo accounts (fictional)

**Staff** (access codes):
- `LL-DOC-2049` — Dr. Amira Hassan (authorized)
- `LL-NUR-1130` — Nurse Salem Otieno (authorized)
- `LL-REC-0007` — Rashid Camara (**not** authorized — demonstrates the access-denied flow)

**Patients** (fictional National IDs): `900112345`, `900223456`, `900334567`, `900445678`,
`900556789`, `900667890`. Use `999999999` in National ID search to demonstrate the
no-record case.

## Feature classification

- **Fully implemented:** registration, patient dashboard, contacts, National ID search,
  staff login with authorization, dashboards/charts, identification records, activity logs,
  simulated notification records.
- **Simulated:** face matching, fingerprint matching, identity verification, emergency
  notifications.
- **Requires hardware:** real fingerprint sensors, controlled face-capture equipment,
  biometric template storage.
- **Future work:** real matching models, hospital record integration, real notification
  gateway, security certification.
# lifelink_prototype
# Lifel_Link_prototype
