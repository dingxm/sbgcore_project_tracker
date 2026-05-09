import time

from sqlalchemy import inspect, text
from sqlalchemy.exc import OperationalError
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.routes.auth import router as auth_router
from app.api.routes.projects import router as projects_router
from app.api.routes.samples import router as samples_router
from app.db.base import Base
from app.db.session import engine
from app.models.lab import Lab
from app.models.project import Project
from app.models.sample import Sample
from app.models.user import User

app = FastAPI(title="SC2 Core Sample Tracking")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_router)
app.include_router(projects_router)
app.include_router(samples_router)


@app.get("/health")
def health_check():
    return {"status": "ok"}


def ensure_schema_updates():
    inspector = inspect(engine)

    if inspector.has_table("projects"):
        project_columns = {column["name"] for column in inspector.get_columns("projects")}
        if "status" not in project_columns:
            with engine.begin() as connection:
                connection.execute(
                    text(
                        "ALTER TABLE projects ADD COLUMN status VARCHAR(32) DEFAULT 'submitted'"
                    )
                )
                connection.execute(
                    text("UPDATE projects SET status = 'submitted' WHERE status IS NULL")
                )


@app.on_event("startup")
def on_startup():
    for _ in range(15):
        try:
            Base.metadata.create_all(bind=engine)
            ensure_schema_updates()
            return
        except OperationalError:
            time.sleep(2)
    Base.metadata.create_all(bind=engine)
    ensure_schema_updates()
