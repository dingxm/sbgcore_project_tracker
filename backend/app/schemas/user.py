from pydantic import BaseModel, ConfigDict


class UserRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    first_name: str | None = None
    last_name: str | None = None
    email: str
    role: str
    lab_id: int | None
    lab_name: str | None = None
    pi_name: str | None = None
    institution: str | None = None
