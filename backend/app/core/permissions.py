from fastapi import HTTPException
from sqlalchemy.orm import Query, Session

from app.models.lab import Lab
from app.models.project import Project
from app.models.user import User


def project_scope(db: Session, user: User) -> Query[Project]:
    query = db.query(Project).join(Lab).filter(Lab.is_active.is_(True))

    if user.role == "admin":
        return query
    if user.role == "PI":
        return query.filter(Project.lab_id == user.lab_id)
    return query.join(Project.members).filter(User.id == user.id)


def can_manage_project(user: User, project: Project) -> bool:
    if user.role == "admin":
        return True
    if user.role == "PI" and user.lab_id == project.lab_id:
        return True
    return False


def require_project_access(db: Session, user: User, project_id: int) -> Project:
    project = project_scope(db, user).filter(Project.id == project_id).first()
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    return project


def require_project_management(user: User, project: Project):
    if not can_manage_project(user, project):
        raise HTTPException(status_code=403, detail="Insufficient permissions")


def lab_scope(db: Session, user: User) -> Query[Lab]:
    query = db.query(Lab).filter(Lab.is_active.is_(True))
    if user.role == "admin":
        return query
    return query.filter(Lab.id == user.lab_id)


def require_lab_access(db: Session, user: User, lab_id: int) -> Lab:
    query = db.query(Lab)
    if user.role != "admin":
        query = query.filter(Lab.id == user.lab_id)
    lab = query.filter(Lab.id == lab_id).first()
    if not lab:
        raise HTTPException(status_code=404, detail="Lab not found")
    return lab


def require_lab_management(user: User, lab_id: int):
    if user.role == "admin":
        return
    if user.role == "PI" and user.lab_id == lab_id:
        return
    raise HTTPException(status_code=403, detail="Insufficient permissions")
