# ReserveX

Django REST Framework API foundation for multi-business appointment booking.

Includes email registration, JWT authentication, business workspaces, member roles, services, staff, weekly availability, appointment creation/listing/cancellation, tenant-scoped queries and Swagger/OpenAPI.

## Windows setup

    py -3.12 -m venv .venv
    .\.venv\Scripts\Activate.ps1
    python -m pip install -r requirements.txt
    Copy-Item .env.example .env
    python manage.py makemigrations accounts businesses scheduling
    python manage.py migrate
    python manage.py createsuperuser
    python manage.py runserver

Docs: http://127.0.0.1:8000/api/docs/ | Admin: /admin/

Register POST /api/auth/register/; login POST /api/auth/token/; refresh POST /api/auth/token/refresh/. API: /api/businesses/, /api/services/, /api/staff/, /api/availability/, /api/appointments/.

Set availability before bookings. Timestamps must be ISO-8601 with timezone offsets. Before production configure secure secrets, HTTPS, PostgreSQL, backups, monitoring, notification delivery, rate limits and concurrency validation. Frontend, payments, reminders, full automated tests, migrations and deployment are follow-up milestones; this is a backend foundation, not a finished production launch.
