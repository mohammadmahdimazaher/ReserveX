# ReserveX

A multi-tenant appointment booking platform built with Django REST Framework and PostgreSQL.

## Platform foundation
- Environment-based Django configuration and PostgreSQL support
- Custom email-based user model and registration endpoint
- Business tenancy and membership roles
- Service, staff and weekly working-hours models
- Appointment creation and cancellation API
- Conflict checks inside a database transaction
- Docker Compose, Redis/Celery configuration, OpenAPI and CI starter

## Quick start
```bash
python -m venv .venv
# Windows: .venv\\Scripts\\activate
# macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
copy .env.example .env
python manage.py migrate
python manage.py createsuperuser
python manage.py runserver
```
On macOS/Linux use `cp .env.example .env`.

API: `/api/v1/` · Swagger: `/api/docs/` · Admin: `/admin/`

> This is an active development foundation, not a production deployment. Configure production secrets, HTTPS, backups, email/SMS delivery, monitoring and rate limits before launch.
