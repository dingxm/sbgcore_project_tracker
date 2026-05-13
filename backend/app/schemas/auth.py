from pydantic import BaseModel


class UserCreate(BaseModel):
    first_name: str | None = None
    last_name: str | None = None
    email: str
    password: str
    lab_name: str
    pi_name: str | None = None
    institution: str | None = None
    role: str = "member"


class UserProvision(BaseModel):
    first_name: str | None = None
    last_name: str | None = None
    email: str
    password: str
    role: str = "member"
    lab_id: int | None = None


class LabUserCreate(BaseModel):
    first_name: str | None = None
    last_name: str | None = None
    email: str
    password: str
    role: str = "member"


class UserAssignmentUpdate(BaseModel):
    lab_id: int | None = None
    role: str | None = None


class UserLogin(BaseModel):
    email: str
    password: str


class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"
