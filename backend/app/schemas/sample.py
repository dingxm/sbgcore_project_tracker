from datetime import datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict


SampleStatus = Literal["pending", "processing", "completed"]


class SampleBase(BaseModel):
    name: str
    status: SampleStatus = "pending"


class SampleCreate(SampleBase):
    project_id: int


class SampleUpdate(BaseModel):
    name: str | None = None
    status: SampleStatus | None = None


class SampleRead(SampleBase):
    model_config = ConfigDict(from_attributes=True)

    id: int
    project_id: int
    created_at: datetime
