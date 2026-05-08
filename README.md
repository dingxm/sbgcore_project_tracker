# SC2 Core Sample Tracking

Minimal full-stack sample tracking app with:

- FastAPI backend
- JWT auth
- SQLAlchemy + PostgreSQL
- Next.js frontend
- Docker Compose for app + db

## Run

```bash
docker compose up --build
```

Frontend: `http://localhost:3000`

Backend: `http://localhost:8000`

## Default flow

1. Open the login page.
2. Register a user.
3. Create, update, and delete samples from the dashboard.
