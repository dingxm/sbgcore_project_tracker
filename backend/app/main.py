import logging
import time

from sqlalchemy import inspect, text
from sqlalchemy.exc import OperationalError
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.routes.auth import router as auth_router
from app.api.routes.labs import router as labs_router
from app.api.routes.projects import router as projects_router
from app.api.routes.samples import router as samples_router
from app.core.security import hash_password
from app.db.base import Base
from app.db.session import SessionLocal, engine
from app.models.lab import Lab
from app.models.project import Project
from app.models.sample import Sample
from app.models.user import User


logger = logging.getLogger(__name__)

DEFAULT_ADMIN_EMAIL = "admin@sbgcore.chla"
DEFAULT_ADMIN_PASSWORD = "admin123"

app = FastAPI(title="SC2 Core Sample Tracking")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_router)
app.include_router(labs_router)
app.include_router(projects_router)
app.include_router(samples_router)


@app.get("/health")
def health_check():
    return {"status": "ok"}


def ensure_schema_updates():
    inspector = inspect(engine)

    if inspector.has_table("labs"):
        lab_columns = {column["name"] for column in inspector.get_columns("labs")}
        with engine.begin() as connection:
            if "lab_name" not in lab_columns:
                connection.execute(
                    text("ALTER TABLE labs ADD COLUMN lab_name VARCHAR(255)")
                )
                if "name" in lab_columns:
                    connection.execute(text("UPDATE labs SET lab_name = name WHERE lab_name IS NULL"))
                connection.execute(text("CREATE UNIQUE INDEX IF NOT EXISTS ix_labs_lab_name ON labs (lab_name)"))
            if "pi_name" not in lab_columns:
                connection.execute(text("ALTER TABLE labs ADD COLUMN pi_name VARCHAR(255)"))
            if "institution" not in lab_columns:
                connection.execute(text("ALTER TABLE labs ADD COLUMN institution VARCHAR(255)"))
            if "is_active" not in lab_columns:
                connection.execute(text("ALTER TABLE labs ADD COLUMN is_active BOOLEAN DEFAULT TRUE"))
                connection.execute(text("UPDATE labs SET is_active = TRUE WHERE is_active IS NULL"))

    if inspector.has_table("projects"):
        project_columns = {column["name"] for column in inspector.get_columns("projects")}
        with engine.begin() as connection:
            if "status" not in project_columns:
                connection.execute(
                    text(
                        "ALTER TABLE projects ADD COLUMN status VARCHAR(32) DEFAULT 'submitted'"
                    )
                )
                connection.execute(
                    text("UPDATE projects SET status = 'submitted' WHERE status IS NULL")
                )
            if "project_type" not in project_columns:
                connection.execute(text("ALTER TABLE projects ADD COLUMN project_type VARCHAR(128)"))
            if "eta" not in project_columns:
                connection.execute(text("ALTER TABLE projects ADD COLUMN eta VARCHAR(128)"))
            if "notes" not in project_columns:
                connection.execute(text("ALTER TABLE projects ADD COLUMN notes TEXT"))

    if inspector.has_table("users"):
        user_columns = {column["name"] for column in inspector.get_columns("users")}
        with engine.begin() as connection:
            if "first_name" not in user_columns:
                connection.execute(text("ALTER TABLE users ADD COLUMN first_name VARCHAR(128)"))
            if "last_name" not in user_columns:
                connection.execute(text("ALTER TABLE users ADD COLUMN last_name VARCHAR(128)"))


def seed_default_admin():
    db = SessionLocal()
    try:
        admin_exists = db.query(User).filter(User.role == "admin").first()
        if admin_exists:
            return

        default_admin = User(
            email=DEFAULT_ADMIN_EMAIL,
            hashed_password=hash_password(DEFAULT_ADMIN_PASSWORD),
            role="admin",
            lab_id=None,
        )
        db.add(default_admin)
        db.commit()
        logger.info("Created default admin account: %s", DEFAULT_ADMIN_EMAIL)
    finally:
        db.close()


@app.on_event("startup")
def on_startup():
    for _ in range(15):
        try:
            Base.metadata.create_all(bind=engine)
            ensure_schema_updates()
            seed_default_admin()
            return
        except OperationalError:
            time.sleep(2)
    Base.metadata.create_all(bind=engine)
    ensure_schema_updates()
    seed_default_admin()
