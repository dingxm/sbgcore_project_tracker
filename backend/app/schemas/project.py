from pydantic import BaseModel, ConfigDict, Field

from app.schemas.sample import SampleRead


class ProjectCreate(BaseModel):
    name: str
    lab_id: int | None = None
    member_ids: list[int] = Field(default_factory=list)


class ProjectUpdate(BaseModel):
    name: str | None = None
    member_ids: list[int] | None = None


class ProjectRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    lab_id: int


class ProjectDetail(ProjectRead):
    samples: list[SampleRead]
