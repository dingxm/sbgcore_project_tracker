from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.permissions import project_scope, require_project_access, require_project_management
from app.core.security import get_current_user
from app.db.session import get_db
from app.models.project import Project
from app.models.sample import Sample
from app.models.user import User
from app.schemas.sample import SampleCreate, SampleRead, SampleUpdate


router = APIRouter(prefix="/samples", tags=["samples"])


@router.get("", response_model=list[SampleRead])
def list_samples(
    db: Session = Depends(get_db), current_user: User = Depends(get_current_user)
):
    project_ids = project_scope(db, current_user).with_entities(Project.id).subquery()
    return (
        db.query(Sample)
        .filter(Sample.project_id.in_(project_ids))
        .order_by(Sample.created_at.desc())
        .all()
    )


@router.post("", response_model=SampleRead, status_code=status.HTTP_201_CREATED)
def create_sample(
    payload: SampleCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    project = db.query(Project).filter(Project.id == payload.project_id).first()
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    require_project_management(current_user, project)

    sample = Sample(name=payload.name, status=payload.status, project_id=payload.project_id)
    db.add(sample)
    db.commit()
    db.refresh(sample)
    return sample


@router.get("/{sample_id}", response_model=SampleRead)
def get_sample(
    sample_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    sample = db.query(Sample).filter(Sample.id == sample_id).first()
    if not sample:
        raise HTTPException(status_code=404, detail="Sample not found")
    require_project_access(db, current_user, sample.project_id)
    return sample


@router.put("/{sample_id}", response_model=SampleRead)
def update_sample(
    sample_id: int,
    payload: SampleUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    sample = db.query(Sample).filter(Sample.id == sample_id).first()
    if not sample:
        raise HTTPException(status_code=404, detail="Sample not found")
    project = db.query(Project).filter(Project.id == sample.project_id).first()
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    require_project_management(current_user, project)

    updates = payload.model_dump(exclude_unset=True)
    for field, value in updates.items():
        if field == "project_id":
            continue
        setattr(sample, field, value)

    db.commit()
    db.refresh(sample)
    return sample


@router.delete("/{sample_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_sample(
    sample_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    sample = db.query(Sample).filter(Sample.id == sample_id).first()
    if not sample:
        raise HTTPException(status_code=404, detail="Sample not found")
    project = db.query(Project).filter(Project.id == sample.project_id).first()
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    require_project_management(current_user, project)

    db.delete(sample)
    db.commit()
