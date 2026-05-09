from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.project_workflow import calculate_eta_days, calculate_project_progress
from app.core.permissions import project_scope, require_project_access, require_project_management
from app.core.security import get_current_user
from app.db.session import get_db
from app.models.lab import Lab
from app.models.project import Project
from app.models.user import User
from app.schemas.project import ProjectCreate, ProjectDetail, ProjectRead, ProjectUpdate
from app.schemas.user import UserRead


router = APIRouter(prefix="/projects", tags=["projects"])


def serialize_project(project: Project) -> ProjectRead:
    return ProjectRead(
        id=project.id,
        name=project.name,
        lab_id=project.lab_id,
        status=project.status,
        progress=calculate_project_progress(project),
        eta_days=calculate_eta_days(project),
        members=[UserRead.model_validate(member) for member in project.members],
    )


def serialize_project_detail(project: Project) -> ProjectDetail:
    return ProjectDetail(
        **serialize_project(project).model_dump(),
        samples=project.samples,
    )


@router.get("", response_model=list[ProjectRead])
def list_projects(
    db: Session = Depends(get_db), current_user: User = Depends(get_current_user)
):
    projects = project_scope(db, current_user).order_by(Project.name.asc()).all()
    return [serialize_project(project) for project in projects]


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

    project = Project(name=payload.name, lab_id=lab_id, status=payload.status)
    if payload.member_ids:
        members = db.query(User).filter(User.id.in_(payload.member_ids)).all()
        project.members = [member for member in members if member.lab_id == lab_id]

    db.add(project)
    db.commit()
    db.refresh(project)
    return serialize_project(project)


@router.get("/{project_id}", response_model=ProjectDetail)
def get_project(
    project_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    project = require_project_access(db, current_user, project_id)
    return serialize_project_detail(project)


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

    if payload.status is not None:
        project.status = payload.status

    if payload.member_ids is not None:
        members = db.query(User).filter(User.id.in_(payload.member_ids)).all()
        project.members = [member for member in members if member.lab_id == project.lab_id]

    db.commit()
    db.refresh(project)
    return serialize_project(project)
