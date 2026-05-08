from fastapi import HTTPException
from sqlalchemy.orm import Query, Session

from app.models.project import Project
from app.models.user import User


def project_scope(db: Session, user: User) -> Query[Project]:
    query = db.query(Project)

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
