from sqlalchemy import BigInteger, Boolean, Column, DateTime, Integer, String, func

from app.core.db import Base


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    telegram_id = Column(BigInteger, unique=True, nullable=False, index=True)
    username = Column(String(64), nullable=True)
    first_name = Column(String(128), nullable=True)
    last_name = Column(String(128), nullable=True)
    phone = Column(String(32), nullable=True)

    role = Column(String(20), nullable=False, default="passenger")  # passenger / driver
    is_active = Column(Boolean, default=True, nullable=False)

    balance = Column(Integer, default=0, nullable=False)
    bonus_balance = Column(Integer, default=0, nullable=False)

    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)