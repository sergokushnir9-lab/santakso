from sqlalchemy import Boolean, Column, DateTime, ForeignKey, Integer, String, func
from sqlalchemy.orm import relationship

from app.core.db import Base


class Order(Base):
    __tablename__ = "orders"

    id = Column(Integer, primary_key=True, index=True)
    passenger_id = Column(Integer, ForeignKey("users.id"), nullable=False, index=True)
    driver_id = Column(Integer, ForeignKey("users.id"), nullable=True, index=True)

    from_address = Column(String(255), nullable=False)
    to_address = Column(String(255), nullable=False)
    phone = Column(String(32), nullable=False)
    offered_price = Column(Integer, nullable=False)

    child_seat = Column(Boolean, default=False, nullable=False)
    luggage = Column(Boolean, default=False, nullable=False)

    status = Column(String(20), default="new", nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)

    passenger = relationship("User", foreign_keys=[passenger_id])
    driver = relationship("User", foreign_keys=[driver_id])