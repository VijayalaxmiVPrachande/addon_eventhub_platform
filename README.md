# EventHub — Event Management & Registration Platform

A full-stack web application where organizations sign up, create events, build custom event landing pages and dynamic registration forms, manage free ticket categories and capacities, publish a public registration link, and track participants from a dashboard. A separate platform admin panel is included for moderation.

Built as the take-home assignment for **Addon Shareware Private Limited**.

---

## 🔗 Live Demo

| What | Link |
| :--- | :--- |
| **Website (frontend)** | https://addon-eventhub-platform.vercel.app |
| **Backend API** | https://addon-eventhub-platform.onrender.com |
| **Backend health check** | https://addon-eventhub-platform.onrender.com/api/public/events (returns a JSON list) |


> ⏳ **Please read — free hosting cold start:** the backend runs on Render's free tier, which goes to sleep after inactivity. The **first request after a break can take 2–3 minutes**. Open the *backend health check* link above first and wait until it shows JSON (e.g. `[]`), then use the website. After that it responds normally.

---

## 🔑 Test Credentials

| Role | Where to log in | Email | Password |
| :--- | :--- | :--- | :--- |
| **Platform Admin** | `/login` (then open `/admin`) | `<admin@eventplatform.com>` | `<Admin@1234>` |
| **Organization (demo)** | `/login` | `<teamz@gmail.com>` | `<Teamz@1234>` |

You can also create your own organization at `/register`.

> _Replace the `<...>` placeholders above with the real demo values before submitting. These are demo-only accounts created for this assignment._

---

## 1. Tech Stack & Why

| Layer | Choice | Why |
| :--- | :--- | :--- |
| **Backend** | Java 25, Spring Boot 4.2.0 (Web MVC, Security, Data JPA, Validation, Mail) | Mature ecosystem, declarative Bean Validation, Spring Security filter chain with method security (`@PreAuthorize`), clean transaction management. |
| **Authentication** | Stateless JWT (`jjwt`) + BCrypt password hashing | No server-side sessions to manage. Every request re-checks the organization's `active` flag and `role` in the database, so deactivation takes effect immediately. |
| **Database** | MySQL 8 (local development) / **TiDB Cloud Starter** (MySQL-compatible, used in production) | The data is strongly relational (`organizations → events → tickets / form fields / sections / registrations → answers`) and needs foreign keys, unique constraints and row locking to prevent overselling seats. |
| **Frontend** | React 19, Vite, Tailwind CSS v4, React Router, Axios | Fast builds, responsive utility-first styling, and reusable components shared between the landing-page preview and the public event page. |
| **QR & charts** | `qrcode` (client-side), hand-rolled SVG chart | Lightweight, no extra backend dependencies. |
| **Hosting** | Vercel (frontend), Render with Docker (backend), TiDB Cloud (database) | All three have free tiers and need no credit card. |

---

## 2. How the Website Works (User Flows)

### A. Organizer flow

1. **Sign up** at `/register` — organization name, email, phone, password, description and optional logo.
2. **Log in** at `/login`. You land on the **Dashboard**.
3. **Dashboard** (`/dashboard`) — total events, active events, total registrations, upcoming and past events, recent registrations, and a quick **Create event** button.
4. **Create an event** (`/events/new`) — a step-by-step form: basic details (name, description, category, date, start/end time, online/offline, venue, organizer, contact), then banner and logo uploads.
5. **Open the event workspace** (`/events/:id`). It has tabs:
   - **Landing Page** — pick a template (Classic or Modern), set the headline, tagline, highlights, accent color and font; add, remove, hide and reorder sections (About, Schedule, Speakers, Sponsors, Venue, FAQ, Contact); upload section images; open **Preview**.
   - **Registration Form** — add or remove fields (short text, long text, email, phone, number, dropdown, radio, checkbox, date), mark each required or optional, edit options, reorder, and see a live preview.
   - **Tickets** — create ticket categories (e.g. General, Student, VIP) with quantities, set a maximum registrations limit for the event, and set the registration start and end dates.
   - **Participants** — see stats (total, per category, seats left, registrations over time), search by name/email/phone, filter by ticket and date, view a participant's full details, and **export CSV**.
6. **Publish** the event. This gives a public link such as `/event/techfest-2027`. You can also unpublish, close registrations, cancel or delete the event at any time.

### B. Visitor (participant) flow

1. Open the public link `/event/<slug>` — no login needed.
2. See the full landing page: banner, about, schedule, speakers, sponsors, venue, FAQs and contact.
3. Choose a **ticket category** (remaining seats are shown) and fill in the registration form.
4. Submit. The server validates everything and checks the seat count safely.
5. A **confirmation page** (`/event/<slug>/confirmation`) shows the unique registration ID (`EVT-XXXXXXXX`) and a **QR code ticket** that can be downloaded or printed.
6. A confirmation email is sent when SMTP is configured (see Known Limitations).

Registration closes automatically when seats run out, when the registration end date passes, or when the organizer closes it.

### C. Admin flow

1. Log in with the admin account and open `/admin`.
2. View platform totals (organizations, events, registrations).
3. Search organizations and **activate/deactivate** them. A deactivated organization is logged out immediately and its public events disappear.
4. View all events and **take down** (with a reason) or restore an event.

### Page map

| Page | Route | Access |
| :--- | :--- | :--- |
| Home | `/` | Public |
| Sign up / Log in | `/register`, `/login` | Public |
| Public event page | `/event/:slug` | Public |
| Registration confirmation | `/event/:slug/confirmation` | Public (needs the registration code) |
| Dashboard, My events | `/dashboard`, `/events` | Organization |
| Create / edit event | `/events/new`, `/events/:id/edit` | Organization (own events only) |
| Event workspace | `/events/:id` | Organization (own events only) |
| Landing page preview | `/events/:id/preview` | Organization (own events only) |
| Admin panel | `/admin` | Admin |

---

## 3. Features

### Completed — Core modules 1–9
1. Organization registration, login/logout, JWT authentication, and **server-side** ownership checks (other organizations' resources return `404`).
2. Organization dashboard with stats, upcoming/past events, recent registrations and a quick-create action.
3. Event creation and editing with banner and logo uploads.
4. **Landing page builder** — two templates, custom headline/tagline/highlights, accent color, font allow-list, seven section types, image uploads, reorder, show/hide, and a preview that uses the same renderer as the public page.
5. **Dynamic registration form builder** — nine field types, required/optional, custom options, reorder, quick-add presets, and client + server validation (required, email and phone format).
6. Ticket categories with per-category quantity, an event-wide limit, a registration window, remaining seats on the public page, and automatic closing.
7. Publishing with a unique readable URL; publish, unpublish and close registrations.
8. Participant registration — every answer saved, unique registration ID, chosen ticket stored, confirmation page, confirmation email.
9. Event management dashboard — per-event stats, participant search and filters, detail view, CSV export, and event actions (edit, close, publish/unpublish, cancel, delete).

### Completed — Bonus
- **Admin panel** (view all organizations and events, platform totals, activate/deactivate organizations, take down events).
- **QR code ticket** with PNG download and a print-friendly view.
- **Registrations-over-time chart**.
- **Two landing page templates** (Classic and Modern).
- **Unit tests** (`PublicRegistrationServiceTest`, `EventServiceOwnershipTest`).

### Skipped
- Drag-and-drop reordering (up/down buttons are used instead).
- File-upload field type on participant forms.
- Custom min/max length and number-range rules on form fields.

---

## 4. Security Highlights

- Passwords are hashed with **BCrypt**; no plain-text passwords are stored.
- JWT secret and admin password come **only from environment variables**. The app refuses to start if `JWT_SECRET` (min 32 characters) or `ADMIN_PASSWORD` is missing, so there are no insecure defaults.
- **Access control is enforced on the server**: each organization can only read or change its own events and registrations; admin routes require the `ADMIN` role.
- Deactivating an organization takes effect immediately, because the database is checked on every request.
- Input is validated on both client and server; landing page content and URLs are sanitized.
- CSV export protects against spreadsheet formula injection.
- Image uploads are limited to an allow-list of types.
- Secrets live in `.env` files, which are git-ignored. Only `.env.example` files are committed.

---

## 5. Database Schema (ER Diagram)

```mermaid
erDiagram
    organizations ||--o{ events : "owns"
    events ||--o{ ticket_categories : "defines"
    events ||--o{ form_fields : "defines"
    events ||--o{ event_sections : "contains"
    events ||--o{ registrations : "receives"
    ticket_categories ||--o{ registrations : "assigned_to"
    registrations ||--o{ registration_answers : "has"
    form_fields ||--o{ registration_answers : "answered_by"

    organizations {
        bigint id PK
        varchar name
        varchar email UK
        varchar phone
        varchar password_hash
        varchar logo_path
        text description
        varchar role
        boolean active
        datetime created_at
    }

    events {
        bigint id PK
        bigint organization_id FK
        varchar name
        varchar slug UK
        varchar headline
        varchar tagline
        text highlights
        varchar template
        varchar primary_color
        varchar font_family
        varchar status
        boolean taken_down
        boolean registration_closed
        datetime registration_start
        datetime registration_end
        int max_registrations
    }

    ticket_categories {
        bigint id PK
        bigint event_id FK
        varchar name
        int quantity
    }

    form_fields {
        bigint id PK
        bigint event_id FK
        varchar label
        varchar field_type
        boolean is_required
        text options
        int sort_order
    }

    event_sections {
        bigint id PK
        bigint event_id FK
        varchar type
        varchar title
        text content
        int position
        boolean visible
    }

    registrations {
        bigint id PK
        bigint event_id FK
        bigint ticket_category_id FK
        varchar registration_code UK
        varchar name
        varchar email
        varchar phone
        datetime created_at
    }

    registration_answers {
        bigint id PK
        bigint registration_id FK
        bigint form_field_id FK
        varchar field_label
        text value
    }
```

### Schema design notes
- **`event_sections.content` stores validated JSON.** The seven section types each have a different shape. One table with JSON content avoids seven sparse tables, while ordering (`position`) and visibility (`visible`) stay relational.
- **`registration_answers` keeps a `field_label` snapshot** and uses `ON DELETE SET NULL` on `form_field_id`, so old participant answers stay readable even if the organizer later edits or deletes a form field.
- **Concurrency:** `registrations` has `UNIQUE(event_id, email)` and `UNIQUE(registration_code)`. Registration runs in a transaction that locks the event row and the ticket category row with `SELECT ... FOR UPDATE`, so two visitors cannot take the last seat at the same time.

---

## 6. Local Setup

**Prerequisites:** Java 25 (JDK), MySQL 8+, Node.js 20+ and npm.

1. **Create the database** (or let the app create it automatically):
   ```sql
   CREATE DATABASE IF NOT EXISTS event_management;
   ```
2. **Configure environment files**
   - Copy `backend/.env.example` to `backend/.env`. Fill in your MySQL password, a `JWT_SECRET` of at least 32 characters, and an `ADMIN_PASSWORD`.
   - Copy `frontend/.env.example` to `frontend/.env` (default `VITE_API_URL=http://localhost:8080`).
3. **Start the backend** (Windows PowerShell):
   ```powershell
   cd backend
   .\mvnw.cmd spring-boot:run
   ```
   It runs on `http://localhost:8080`. On first start, the admin account is created from `ADMIN_EMAIL` / `ADMIN_PASSWORD`.
4. **Start the frontend**
   ```powershell
   cd frontend
   npm install
   npm run dev
   ```
   It runs on `http://localhost:5173`.
5. **Run the unit tests** (optional): `cd backend` then `.\mvnw.cmd test`.

---

## 7. Environment Variables

### Backend (`backend/.env`)
| Variable | Description | Required? |
| :--- | :--- | :--- |
| `DB_URL` | JDBC URL of the database | Yes in production |
| `DB_USERNAME` / `DB_PASSWORD` | Database credentials | Yes |
| `JWT_SECRET` | Token signing key, **min 32 characters** | **Yes** (app won't start without it) |
| `ADMIN_EMAIL` | Email of the seeded admin | Optional (default `admin@eventplatform.com`) |
| `ADMIN_PASSWORD` | Password of the seeded admin | **Yes** |
| `CORS_ALLOWED_ORIGIN` | Exact frontend URL, no trailing slash | Yes in production |
| `JWT_EXPIRATION_MS` | Token lifetime in ms | Optional (24 h) |
| `UPLOAD_DIR` | Folder for uploaded images | Optional (`uploads`) |
| `APP_TIMEZONE` | Timezone for registration windows | Optional (`Asia/Kolkata`) |
| `MAIL_HOST`, `MAIL_PORT`, `MAIL_USERNAME`, `MAIL_PASSWORD`, `MAIL_FROM` | SMTP settings; leave `MAIL_HOST` blank to disable email | Optional |

### Frontend (`frontend/.env`)
| Variable | Description |
| :--- | :--- |
| `VITE_API_URL` | Backend base URL, no trailing slash |

---

## 8. Deployment

| Part | Platform | Setup |
| :--- | :--- | :--- |
| **Database** | TiDB Cloud Starter (free, MySQL-compatible, region Singapore) | Create the instance, run `CREATE DATABASE event_management;`. Use `jdbc:mysql://<host>:4000/event_management?sslMode=VERIFY_IDENTITY` as `DB_URL`. |
| **Backend** | Render (free web service, Docker) | Root directory `backend`, runtime Docker, set the environment variables above. |
| **Frontend** | Vercel | Root directory `frontend`, set `VITE_API_URL` to the Render URL. `frontend/vercel.json` rewrites deep links such as `/event/<slug>` to `index.html`. |

After the frontend is deployed, set `CORS_ALLOWED_ORIGIN` on the backend to the exact Vercel URL.

### TiDB compatibility note
TiDB does not support the `FOR UPDATE OF <alias>` syntax that Hibernate generates for MySQL 8 pessimistic locks. The two seat-locking queries (`EventRepository.findByIdForUpdate` and `TicketCategoryRepository.findByIdAndEventIdForUpdate`) are therefore written as native `SELECT ... FOR UPDATE` queries. They lock the same rows and work on MySQL and TiDB.

---

## 9. API Overview

- **Public** (`/api/public/**`, `/api/auth/**`): register/login organization, fetch a published event by slug, submit a registration, fetch a registration confirmation by code.
- **Organization** (`/api/dashboard`, `/api/events/**`, role `ORG`): event CRUD, media uploads, tickets and limits, form fields, landing page settings and sections, preview, publish/unpublish/close/cancel, participants search, detail and CSV export.
- **Admin** (`/api/admin/**`, role `ADMIN`): platform stats, list/activate/deactivate organizations, list/take down/restore events.

---

## 10. Assumptions

- **Timezone:** registration open/close times are evaluated in one configurable timezone (`APP_TIMEZONE`, default `Asia/Kolkata`).
- **Core participant fields:** Full Name and Email are always collected and cannot be removed from the form. Phone is an optional preset field.
- **One registration per email per event:** the same email cannot register twice for the same event.
- **Publishing rule:** an event needs at least one ticket category before it can be published.
- **Past events:** registration is not blocked automatically after the event date. Organizers set a registration end date or close registrations.
- **Phone numbers:** entered as digits only (no spaces or dashes).

---

## 11. Known Limitations & Issues

- **Free-tier cold start:** the Render backend sleeps when idle, so the first request can take 2–3 minutes.
- **Uploaded images are not persistent on the live site:** images are stored on the server's local disk, which is cleared on every restart or redeploy of the free Render instance. A production setup would use Cloudinary or S3.
- **Confirmation emails on the live site:** SMTP is not configured in the demo deployment, so emails are skipped there. The feature works when `MAIL_*` variables are set (tested logic is in place; email sending is non-blocking and never blocks registration).
- **JWT is stored in `localStorage`** for simplicity. A stricter production setup would use `HttpOnly` cookies. Logout is handled on the client (tokens are not revoked server-side).
- **No rate limiting** on login and public registration endpoints.
- **ESLint** reports a few `react-hooks` style errors; the production build passes.

---

## 12. Project Structure

```
event-management-platform/
├── backend/                 Spring Boot API
│   ├── src/main/java/com/addon/event_management/
│   │   ├── config/          Security, CORS, admin seeder, clock
│   │   ├── controller/      REST controllers
│   │   ├── dto/             Request/response objects with validation
│   │   ├── entity/          JPA entities
│   │   ├── repository/      Spring Data repositories
│   │   ├── security/        JWT service and filter
│   │   └── service/         Business logic
│   ├── Dockerfile
│   └── .env.example
└── frontend/                React + Vite app
    ├── src/pages/           Route-level pages
    ├── src/components/      Shared and workspace components
    ├── src/components/ui/   Reusable UI building blocks
    ├── vercel.json
    └── .env.example
```