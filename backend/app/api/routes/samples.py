from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.permissions import require_project_access, require_project_management
from app.core.security import get_current_user
from app.db.session import get_db
from app.models.sample import Sample
from app.models.user import User
from app.schemas.sample import SampleCreate, SampleRead, SampleUpdate


router = APIRouter(prefix="/projects/{project_id}/samples", tags=["samples"])


@router.get("", response_model=list[SampleRead])
def list_samples(
    project_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    require_project_access(db, current_user, project_id)
    return (
        db.query(Sample)
        .filter(Sample.project_id == project_id)
        .order_by(Sample.created_at.desc())
        .all()
    )


@router.post("", response_model=SampleRead, status_code=status.HTTP_201_CREATED)
def create_sample(
    project_id: int,
    payload: SampleCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    project = require_project_access(db, current_user, project_id)
    require_project_management(current_user, project)

    sample = Sample(name=payload.name, status=payload.status, project_id=project_id)
    db.add(sample)
    db.commit()
    db.refresh(sample)
    return sample


@router.get("/{sample_id}", response_model=SampleRead)
def get_sample(
    project_id: int,
    sample_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    require_project_access(db, current_user, project_id)
    sample = (
        db.query(Sample)
        .filter(Sample.id == sample_id, Sample.project_id == project_id)
        .first()
    )
    if not sample:
        raise HTTPException(status_code=404, detail="Sample not found")
    return sample


@router.put("/{sample_id}", response_model=SampleRead)
def update_sample(
    project_id: int,
    sample_id: int,
    payload: SampleUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    project = require_project_access(db, current_user, project_id)
    require_project_management(current_user, project)

    sample = (
        db.query(Sample)
        .filter(Sample.id == sample_id, Sample.project_id == project_id)
        .first()
    )
    if not sample:
        raise HTTPException(status_code=404, detail="Sample not found")

    updates = payload.model_dump(exclude_unset=True)
    for field, value in updates.items():
        setattr(sample, field, value)

    db.commit()
    db.refresh(sample)
    return sample


@router.delete("/{sample_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_sample(
    project_id: int,
    sample_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    project = require_project_access(db, current_user, project_id)
    require_project_management(current_user, project)

    sample = (
        db.query(Sample)
        .filter(Sample.id == sample_id, Sample.project_id == project_id)
        .first()
    )
    if not sample:
        raise HTTPException(status_code=404, detail="Sample not found")

    db.delete(sample)
    db.commit()
