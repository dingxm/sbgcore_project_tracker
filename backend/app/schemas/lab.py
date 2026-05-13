from pydantic import BaseModel, ConfigDict

from app.schemas.project import ProjectRead
from app.schemas.user import UserRead


class LabCreate(BaseModel):
    lab_name: str
    institution: str | None = None
    pi_first_name: str
    pi_last_name: str
    pi_email: str
    pi_password: str


class LabRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    lab_name: str
    pi_name: str | None = None
    institution: str | None = None
    is_active: bool
    members: list[UserRead]
    projects: list[ProjectRead]
