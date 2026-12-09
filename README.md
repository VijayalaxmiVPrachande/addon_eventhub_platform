# EventHub — Event Management & Registration Platform

A full-stack web application where organizations sign up, create events, build custom event landing pages and dynamic registration forms, manage free ticket categories and capacities, publish public registration links, and track participants. Includes a platform admin panel for moderation.

---

## 1. Tech Stack & Rationale

| Layer | Choice | Why |
| :--- | :--- | :--- |
| **Backend** | Java 25, Spring Boot 4.2.0 (Web MVC, Security, Data JPA, Validation, Mail) | Mature ecosystem, declarative Bean Validation, Spring Security filter chain + method security (`@PreAuthorize`), and clean transaction management. |
| **Authentication** | Stateless JWT (`jjwt 0.12.6` with `jjwt-gson`) + BCrypt | Scales cleanly without server-side session state; every request re-checks the organization's `active` flag and `role` from the database so deactivation takes effect immediately. |
| **Database** | MySQL 8.0.44 | Strongly relational domain (`organizations → events → ticket_categories / form_fields / event_sections / registrations → registration_answers`) with foreign keys, cascade deletes, unique constraints, and `SELECT ... FOR UPDATE` pessimistic row locking to prevent seat overselling. |
| **Frontend** | React 19 (JavaScript), Vite, Tailwind CSS v4, React Router, Axios | Fast dev/build cycle, responsive utility-first UI, and clean component reuse between the Landing Page Preview and the Public Event Page. |
| **QR & Charts** | `qrcode` (client-side), hand-rolled SVG chart | Lightweight QR code generation for tickets without extra backend dependencies. |

---

## 2. Database Schema (ER Diagram)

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

### Schema Design Notes
- **`event_sections.content` as JSON (`TEXT`)**: Each of the 7 section types (`ABOUT`, `SCHEDULE`, `SPEAKERS`, `SPONSORS`, `VENUE`, `FAQ`, `CONTACT`) has a distinct structure. Storing validated JSON avoids 7 separate sparse tables while keeping ordering (`position`) and visibility (`visible`) relational. All content is validated and sanitized server-side.
- **`registration_answers` table**: Stores dynamic form responses relationally with a `field_label` snapshot at submission time and `ON DELETE SET NULL` on `form_field_id`, so historical participant answers remain readable even if the organizer later edits or deletes a form field.
- **Unique constraints & concurrency**: `registrations` enforces `UNIQUE(event_id, email)` and `UNIQUE(registration_code)`. Registration uses `@Transactional(isolation = Isolation.READ_COMMITTED)` with pessimistic write locks (`SELECT ... FOR UPDATE`) on both `events` and `ticket_categories` so concurrent visitors cannot oversell the last seat.

---

## 3. Local Setup

### Prerequisites
- **Java 25** (JDK)
- **MySQL 8.0+**
- **Node.js 20+** and **npm**

### Steps
1. **Create the database** (or let Hibernate create it automatically via `createDatabaseIfNotExist=true`):
   ```sql
   CREATE DATABASE IF NOT EXISTS event_management;
   ```

2. **Configure environment files**:
   - Copy `backend/.env.example` to `backend/.env` and fill in your MySQL password and a 32+ character `JWT_SECRET`.
   - Copy `frontend/.env.example` to `frontend/.env` (defaults to `VITE_API_URL=http://localhost:8080`).

3. **Start the backend** (Windows PowerShell):
   ```powershell
   cd backend
   .\mvnw.cmd spring-boot:run
   ```
   Backend starts on `http://localhost:8080`. On first startup, `AdminSeeder` creates the platform admin account if none exists.

4. **Start the frontend**:
   ```powershell
   cd frontend
   npm install
   npm run dev
   ```
   Frontend starts on `http://localhost:5173`.

---

## 4. Environment Variables

### Backend (`backend/.env`)
| Variable | Description | Default (local dev) |
| :--- | :--- | :--- |
| `DB_URL` | MySQL JDBC URL | `jdbc:mysql://localhost:3306/event_management?createDatabaseIfNotExist=true` |
| `DB_USERNAME` | MySQL username | `root` |
| `DB_PASSWORD` | MySQL password | `changeme` |
| `JWT_SECRET` | HMAC-SHA signing key (min 32 chars, **required**) | _(none — fails fast if missing)_ |
| `JWT_EXPIRATION_MS` | Token lifetime in ms | `86400000` (24h) |
| `ADMIN_EMAIL` | Seeded admin email | `admin@eventplatform.com` |
| `ADMIN_PASSWORD` | Seeded admin password (**required** on first seed) | _(none — fails fast if missing)_ |
| `CORS_ALLOWED_ORIGIN` | Frontend origin | `http://localhost:5173` |
| `UPLOAD_DIR` | Local upload folder | `uploads` |
| `APP_TIMEZONE` | Application timezone for registration windows | `Asia/Kolkata` |
| `MAIL_HOST` | SMTP host (optional; blank disables email) | _(empty)_ |
| `MAIL_PORT` | SMTP port | `587` |
| `MAIL_USERNAME` | SMTP username | _(empty)_ |
| `MAIL_PASSWORD` | SMTP password | _(empty)_ |
| `MAIL_FROM` | Sender address | `noreply@eventplatform.com` |

### Frontend (`frontend/.env`)
| Variable | Description | Default |
| :--- | :--- | :--- |
| `VITE_API_URL` | Backend base URL | `http://localhost:8080` |

---

## 5. Test Credentials

- **Platform Admin** (seeded automatically on first start):
  - Email: `admin@eventplatform.com`
  - Password: `Admin@12345`
- **Organization Account**:
  - Register a new organization at `/register` (e.g. `org@example.com` / `Password@123` with name, phone, and optional logo).

---

## 6. Features Completed, Skipped & Known Limitations

### Completed
- **Core Modules 1–9**:
  1. Organization sign-up (with logo upload), login, logout, JWT authentication, and server-side ownership isolation (`404` for other organizations' resources).
  2. Organization dashboard (stats, upcoming/past events, recent registrations, quick create).
  3. 4-step event creation/editing wizard with banner and logo uploads.
  4. Landing page builder: custom headline, tagline, highlights, 2 templates (`CLASSIC`, `MODERN`), accent color picker, 5-font allow-list, 7 section types (`ABOUT`, `SCHEDULE`, `SPEAKERS`, `SPONSORS`, `VENUE`, `FAQ`, `CONTACT`), section image uploads, reorder, show/hide, and live preview (`/events/:id/preview`) sharing the exact same renderer as the public page.
  5. Dynamic registration form builder: 9 field types (`TEXT`, `TEXTAREA`, `EMAIL`, `PHONE`, `NUMBER`, `DROPDOWN`, `RADIO`, `CHECKBOX`, `DATE`), required/optional toggle, options editor, reorder, quick-add presets, and live form preview.
  6. Ticket categories & capacity: multiple free ticket categories, per-category and event-wide limits, registration start/end window.
  7. Publishing & public link (`/event/:slug`): publish (requires ≥ 1 ticket), unpublish (`404` publicly), close/reopen registrations, cancel event, delete event.
  8. Public participant registration: client + server validation, pessimistic seat locking, unique `EVT-XXXXXXXX` registration code, confirmation page (`/event/:slug/confirmation`), and non-blocking confirmation email (`@Async` + `AFTER_COMMIT`).
  9. Event management dashboard: per-event stats, paginated participants list, search (name/email/phone), ticket & date filters, participant detail modal, and UTF-8 BOM CSV export with formula-injection protection.
- **Bonus Items Completed**:
  - Platform Admin Panel (`/admin`): platform stats, organization search & activate/deactivate (immediately invalidates tokens), event moderation (take down with reason / restore).
  - QR Code on confirmation page with PNG download and print-friendly ticket view.
  - Registrations-over-time SVG bar chart in the Participants tab.
  - Unit tests (`PublicRegistrationServiceTest`, `EventServiceOwnershipTest`).

### Features Skipped
- Drag-and-drop reordering (up/down buttons implemented instead).
- File-upload custom field type on participant registration forms.
- Custom min/max length or numeric range rules on form fields.

### Known Limitations
- **Local file storage**: Uploaded logos, banners, and section images are stored on local disk (`backend/uploads/`), which is ephemeral on free container hosts unless backed by a persistent volume or object storage (S3/Cloudinary).
- **JWT in `localStorage` & client-side logout**: Logout removes the token on the client; there is no server-side token revocation list until token expiry (admin deactivation still blocks tokens immediately via DB lookup).
- **No rate limiting**: Public registration and login endpoints do not have rate limiting enabled.

---

## 7. Assumptions Made
- **Timezone**: Registration open/close windows (`LocalDateTime`) and dashboard upcoming/past splits are evaluated against `APP_TIMEZONE` (`Asia/Kolkata` by default) via an injected `Clock` bean (`TZ=Asia/Kolkata` is also set in `backend/Dockerfile`).
- **One registration per email per event**: Enforced case-insensitively (`UNIQUE(event_id, email)`).
- **Past events**: New events cannot be created with a past date. If no `registrationEnd` is set, registration automatically closes once the event's `eventDate` + `endTime` passes.
- **Core participant fields**: Full Name and Email are always collected and cannot be removed from the registration form; Phone is an optional preset field in the form builder.
- **Publishing rule**: An event must have at least one ticket category before it can be published.

---

## 8. API Overview

- **Public (`/api/public/**`, `/api/auth/**`)**: Register/login organization, fetch published event by slug, submit registration, fetch registration confirmation by code.
- **Organization (`/api/dashboard`, `/api/events/**`, `ROLE_ORG`)**: Event CRUD, media uploads, ticketing & limits, form fields, landing page settings & sections, preview, publish/unpublish/close/cancel, participants search/detail/CSV export.
- **Admin (`/api/admin/**`, `ROLE_ADMIN`)**: Platform stats, list/activate/deactivate organizations, list/takedown/restore events.

---

## 9. Deployment Notes

- **Frontend (Vercel / Netlify)**: Set `VITE_API_URL` to your deployed backend URL **before building** (Vite bakes `VITE_*` variables into the bundle at build time). `frontend/vercel.json` is included so deep links like `/event/techfest-2027` rewrite to `/index.html`.
- **Backend (Render / Railway)**: `backend/Dockerfile` is included (with `ENV TZ=Asia/Kolkata`).
  - Set `DB_URL`, `DB_USERNAME`, `DB_PASSWORD`, `JWT_SECRET` (32+ chars), `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `CORS_ALLOWED_ORIGIN`, and optional `MAIL_*`.
  - **`CORS_ALLOWED_ORIGIN`** must match your frontend URL **exactly** with **no trailing slash** (e.g. `https://your-app.vercel.app`).
  - **Hosted MySQL SSL**: Most managed MySQL providers require SSL parameters in `DB_URL` (e.g. `?useSSL=true&requireSSL=true`).
  - **Persistent uploads**: Mount a persistent volume at `UPLOAD_DIR` (or switch `FileStorageService` to Cloudinary/S3) before deploying so uploaded banners and logos survive redeploys.
