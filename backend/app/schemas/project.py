from typing import Literal

from pydantic import BaseModel, Field

from app.schemas.sample import SampleRead
from app.schemas.user import UserRead


ProjectStatus = Literal[
    "submitted",
    "qc",
    "library_prep",
    "sequencing",
    "analysis",
    "delivered",
]


class ProjectCreate(BaseModel):
    name: str
    lab_id: int | None = None
    project_type: str | None = None
    status: ProjectStatus = "submitted"
    eta: str | None = None
    notes: str | None = None
    member_ids: list[int] = Field(default_factory=list)


class ProjectUpdate(BaseModel):
    name: str | None = None
    project_type: str | None = None
    status: ProjectStatus | None = None
    eta: str | None = None
    notes: str | None = None
    member_ids: list[int] | None = None


class ProjectRead(BaseModel):
    id: int
    name: str
    lab_id: int
    project_type: str | None = None
    status: ProjectStatus
    eta: str | None = None
    notes: str | None = None
    progress: int
    eta_days: int
    members: list[UserRead]


class ProjectDetail(ProjectRead):
    samples: list[SampleRead]
