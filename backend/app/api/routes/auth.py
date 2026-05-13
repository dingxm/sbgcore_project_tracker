from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.orm import Session

from app.core.security import (
    create_access_token,
    get_current_user,
    hash_password,
    verify_password,
)
from app.db.session import get_db
from app.models.lab import Lab
from app.models.user import User
from app.schemas.auth import Token, UserAssignmentUpdate, UserCreate, UserProvision
from app.schemas.user import UserRead


router = APIRouter(prefix="/auth", tags=["auth"])


@router.post("/register", response_model=Token, status_code=status.HTTP_201_CREATED)
def register(
    payload: UserCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    if current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Insufficient permissions")

    existing_user = db.query(User).filter(User.email == payload.email).first()
    if existing_user:
        raise HTTPException(status_code=400, detail="Email already registered")

    role = payload.role if payload.role in {"admin", "PI", "member"} else "member"
    lab = db.query(Lab).filter(Lab.lab_name == payload.lab_name).first()
    if not lab:
        lab = Lab(
            lab_name=payload.lab_name,
            pi_name=payload.pi_name,
            institution=payload.institution,
        )
        db.add(lab)
        db.flush()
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

    token = create_access_token(user.email)
    return Token(access_token=token)


@router.get("/me", response_model=UserRead)
def me(current_user: User = Depends(get_current_user)):
    return UserRead(
        id=current_user.id,
        first_name=current_user.first_name,
        last_name=current_user.last_name,
        email=current_user.email,
        role=current_user.role,
        lab_id=current_user.lab_id,
        lab_name=current_user.lab.lab_name if current_user.lab else None,
        pi_name=current_user.lab.pi_name if current_user.lab else None,
        institution=current_user.lab.institution if current_user.lab else None,
    )


@router.post("/login", response_model=Token)
def login(
    form_data: OAuth2PasswordRequestForm = Depends(), db: Session = Depends(get_db)
):
    user = db.query(User).filter(User.email == form_data.username).first()
    if not user or not verify_password(form_data.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid credentials",
        )

    token = create_access_token(user.email)
    return Token(access_token=token)


@router.get("/users", response_model=list[UserRead])
def list_users(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    if current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Insufficient permissions")

    return db.query(User).order_by(User.email.asc()).all()


@router.post("/users", response_model=UserRead, status_code=status.HTTP_201_CREATED)
def create_user(
    payload: UserProvision,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    if current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Insufficient permissions")

    existing_user = db.query(User).filter(User.email == payload.email).first()
    if existing_user:
        raise HTTPException(status_code=400, detail="Email already registered")

    role = payload.role if payload.role in {"admin", "PI", "member"} else "member"
    if role != "admin" and not payload.lab_id:
        raise HTTPException(status_code=400, detail="Lab is required")

    if payload.lab_id:
        lab = db.query(Lab).filter(Lab.id == payload.lab_id, Lab.is_active.is_(True)).first()
        if not lab:
            raise HTTPException(status_code=404, detail="Lab not found")

    user = User(
        first_name=payload.first_name,
        last_name=payload.last_name,
        email=payload.email,
        hashed_password=hash_password(payload.password),
        role=role,
        lab_id=payload.lab_id,
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    return UserRead.model_validate(user)


@router.patch("/users/{user_id}", response_model=UserRead)
def update_user_assignment(
    user_id: int,
    payload: UserAssignmentUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    if current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Insufficient permissions")

    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    if "lab_id" in payload.model_fields_set:
        if payload.lab_id is None:
            user.lab_id = None
        else:
            lab = db.query(Lab).filter(Lab.id == payload.lab_id, Lab.is_active.is_(True)).first()
            if not lab:
                raise HTTPException(status_code=404, detail="Lab not found")
            user.lab_id = payload.lab_id

    if payload.role is not None:
        if payload.role not in {"admin", "PI", "member"}:
            raise HTTPException(status_code=400, detail="Invalid role")
        user.role = payload.role

    db.commit()
    db.refresh(user)
    return UserRead.model_validate(user)
