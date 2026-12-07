# ReserveX

A multi-tenant appointment booking platform built with Django REST Framework, PostgreSQL and Next.js.

## Included platform features

- Email-based account registration and JWT login
- Business directory and public business detail pages
- Service and staff catalogs with owner-only management
- Weekly working-hours configuration and public schedule lookup
- Appointment creation, conflict checks and cancellation
- Customer dashboard for booking history
- Business workspace for managing businesses, services, staff and hours
- Tenant-scoped permissions for business and catalog management
- OpenAPI schema and Swagger UI
- CI checks for Django tests, frontend type-checking and production build

## Quick start — Windows

### 1. Backend

From the repository root:

```cmd
py -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
copy .env.example .env
py manage.py migrate
py manage.py runserver
```

The backend runs at `http://127.0.0.1:8000`.

### 2. Frontend

Open a second terminal:

```cmd
cd frontend
copy .env.example .env.local
npm install
npm run dev
```

The frontend runs at `http://localhost:3000`.

## Main pages

- `/` — business discovery
- `/register` — create an account
- `/login` — sign in
- `/business/<slug>` — business details and appointment booking
- `/dashboard` — customer booking history and cancellation
- `/dashboard/business` — business owner setup and management

## API and administration

- API root: `/api/v1/`
- Swagger UI: `/api/docs/`
- OpenAPI schema: `/api/schema/`
- Django admin: `/admin/`

## Before production

This repository is a deployable development foundation, not a production launch by itself. Configure production secrets, HTTPS, PostgreSQL backups, email delivery and password recovery, monitoring, rate limits, data-retention policies and a production deployment environment. Review business-specific timezone and booking policies before accepting live reservations.
