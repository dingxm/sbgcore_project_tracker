from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.permissions import project_scope, require_project_access, require_project_management
from app.core.security import get_current_user
from app.db.session import get_db
from app.models.lab import Lab
from app.models.project import Project
from app.models.user import User
from app.schemas.project import ProjectCreate, ProjectDetail, ProjectRead, ProjectUpdate


router = APIRouter(prefix="/projects", tags=["projects"])


@router.get("", response_model=list[ProjectRead])
def list_projects(
    db: Session = Depends(get_db), current_user: User = Depends(get_current_user)
):
    return project_scope(db, current_user).order_by(Project.name.asc()).all()


@router.post("", response_model=ProjectRead, status_code=status.HTTP_201_CREATED)
def create_project(
    payload: ProjectCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    if current_user.role not in {"admin", "PI"}:
        raise HTTPException(status_code=403, detail="Insufficient permissions")

    if current_user.role == "admin":
        lab_id = payload.lab_id or current_user.lab_id
    else:
        lab_id = current_user.lab_id
    if not lab_id:
        raise HTTPException(status_code=400, detail="Lab is required")

    lab = db.query(Lab).filter(Lab.id == lab_id).first()
    if not lab:
        raise HTTPException(status_code=404, detail="Lab not found")

    project = Project(name=payload.name, lab_id=lab_id)
    if payload.member_ids:
        members = db.query(User).filter(User.id.in_(payload.member_ids)).all()
        project.members = [member for member in members if member.lab_id == lab_id]

    db.add(project)
    db.commit()
    db.refresh(project)
    return project


@router.get("/{project_id}", response_model=ProjectDetail)
def get_project(
    project_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return require_project_access(db, current_user, project_id)


@router.put("/{project_id}", response_model=ProjectRead)
def update_project(
    project_id: int,
    payload: ProjectUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    project = db.query(Project).filter(Project.id == project_id).first()
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    require_project_management(current_user, project)

    if payload.name is not None:
        project.name = payload.name

    if payload.member_ids is not None:
        members = db.query(User).filter(User.id.in_(payload.member_ids)).all()
        project.members = [member for member in members if member.lab_id == project.lab_id]

    db.commit()
    db.refresh(project)
    return project
