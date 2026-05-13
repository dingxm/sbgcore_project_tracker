from sqlalchemy import String
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base


class Lab(Base):
    __tablename__ = "labs"

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    lab_name: Mapped[str] = mapped_column(String(255), unique=True, index=True)
    pi_name: Mapped[str | None] = mapped_column(String(255), nullable=True)
    institution: Mapped[str | None] = mapped_column(String(255), nullable=True)
    is_active: Mapped[bool] = mapped_column(default=True, index=True)

    users = relationship("User", back_populates="lab")
    projects = relationship("Project", back_populates="lab", cascade="all, delete-orphan")
