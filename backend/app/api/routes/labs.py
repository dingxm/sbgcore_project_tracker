from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.permissions import lab_scope, require_lab_access
from app.core.project_workflow import calculate_eta_days, calculate_project_progress
from app.core.security import get_current_user
from app.db.session import get_db
from app.models.lab import Lab
from app.models.project import Project
from app.models.user import User
from app.schemas.auth import LabUserCreate
from app.schemas.lab import LabCreate, LabRead
from app.schemas.project import ProjectRead
from app.schemas.user import UserRead
from app.core.security import hash_password


router = APIRouter(prefix="/labs", tags=["labs"])


def serialize_project(project: Project) -> ProjectRead:
    return ProjectRead(
        id=project.id,
        name=project.name,
        lab_id=project.lab_id,
        project_type=project.project_type,
        status=project.status,
        eta=project.eta,
        notes=project.notes,
        progress=calculate_project_progress(project),
        eta_days=calculate_eta_days(project),
        members=[UserRead.model_validate(member) for member in project.members],
    )


def serialize_lab(lab: Lab) -> LabRead:
    return LabRead(
        id=lab.id,
        lab_name=lab.lab_name,
        pi_name=lab.pi_name,
        institution=lab.institution,
        is_active=lab.is_active,
        members=[UserRead.model_validate(member) for member in lab.users],
        projects=[serialize_project(project) for project in lab.projects],
    )


@router.get("", response_model=list[LabRead])
def list_labs(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    labs = lab_scope(db, current_user).order_by(Lab.lab_name.asc()).all()
    return [serialize_lab(lab) for lab in labs]


@router.post("", response_model=LabRead, status_code=status.HTTP_201_CREATED)
def create_lab(
    payload: LabCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    if current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Insufficient permissions")

    existing_lab = db.query(Lab).filter(Lab.lab_name == payload.lab_name).first()
    if existing_lab:
        raise HTTPException(status_code=400, detail="Lab already exists")

    existing_pi = db.query(User).filter(User.email == payload.pi_email).first()
    if existing_pi:
        raise HTTPException(status_code=400, detail="PI email already registered")

    pi_name = f"{payload.pi_first_name} {payload.pi_last_name}".strip()
    lab = Lab(
        lab_name=payload.lab_name,
        pi_name=pi_name,
        institution=payload.institution,
        is_active=True,
    )
    db.add(lab)
    db.flush()

    pi_user = User(
        first_name=payload.pi_first_name,
        last_name=payload.pi_last_name,
        email=payload.pi_email,
        hashed_password=hash_password(payload.pi_password),
        role="PI",
        lab_id=lab.id,
    )
    db.add(pi_user)
    db.commit()
    db.refresh(lab)
    return serialize_lab(lab)


@router.get("/{lab_id}", response_model=LabRead)
def get_lab(
    lab_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    lab = require_lab_access(db, current_user, lab_id)
    return serialize_lab(lab)


@router.post("/{lab_id}/users", response_model=UserRead, status_code=status.HTTP_201_CREATED)
def create_lab_user(
    lab_id: int,
    payload: LabUserCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    if current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Insufficient permissions")

    lab = db.query(Lab).filter(Lab.id == lab_id, Lab.is_active.is_(True)).first()
    if not lab:
        raise HTTPException(status_code=404, detail="Lab not found")

    existing_user = db.query(User).filter(User.email == payload.email).first()
    if existing_user:
        raise HTTPException(status_code=400, detail="Email already registered")

    role = payload.role if payload.role in {"PI", "member"} else "member"
    user = User(
        first_name=payload.first_name,
        last_name=payload.last_name,
        email=payload.email,
        hashed_password=hash_password(payload.password),
        role=role,
        lab_id=lab.id,
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    return UserRead.model_validate(user)


@router.post("/{lab_id}/archive", response_model=LabRead)
def archive_lab(
    lab_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    if current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Insufficient permissions")

    lab = db.query(Lab).filter(Lab.id == lab_id).first()
    if not lab:
        raise HTTPException(status_code=404, detail="Lab not found")

    lab.is_active = False
    db.commit()
    db.refresh(lab)
    return serialize_lab(lab)
