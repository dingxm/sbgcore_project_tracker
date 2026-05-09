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
from app.schemas.auth import Token, UserCreate
from app.schemas.user import UserRead


router = APIRouter(prefix="/auth", tags=["auth"])


@router.post("/register", response_model=Token, status_code=status.HTTP_201_CREATED)
def register(payload: UserCreate, db: Session = Depends(get_db)):
    existing_user = db.query(User).filter(User.email == payload.email).first()
    if existing_user:
        raise HTTPException(status_code=400, detail="Email already registered")

    role = payload.role if payload.role in {"admin", "PI", "member"} else "member"
    lab = db.query(Lab).filter(Lab.name == payload.lab_name).first()
    if not lab:
        lab = Lab(name=payload.lab_name)
        db.add(lab)
        db.flush()
        if role == "member":
            role = "admin"

    user = User(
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
        email=current_user.email,
        role=current_user.role,
        lab_id=current_user.lab_id,
        lab_name=current_user.lab.name if current_user.lab else None,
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
    query = db.query(User)
    if current_user.role != "admin":
        query = query.filter(User.lab_id == current_user.lab_id)
    return query.order_by(User.email.asc()).all()
