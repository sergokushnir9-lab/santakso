from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.api.deps import get_current_user
from app.core.db import get_db
from app.models.order import Order
from app.models.user import User
from app.schemas.order import OrderCreate, OrderOut

router = APIRouter(prefix="/orders", tags=["orders"])


@router.post("", response_model=OrderOut)
def create_order(
    payload: OrderCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    order = Order(
        passenger_id=current_user.id,
        from_address=payload.from_address,
        to_address=payload.to_address,
        phone=payload.phone,
        offered_price=payload.offered_price,
        child_seat=payload.child_seat,
        luggage=payload.luggage,
        status="new",
    )
    db.add(order)
    db.commit()
    db.refresh(order)
    return order


@router.get("/me", response_model=list[OrderOut])
def get_my_orders(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    orders = (
        db.query(Order)
        .filter(Order.passenger_id == current_user.id)
        .order_by(Order.id.desc())
        .all()
    )
    return orders


@router.get("/available", response_model=list[OrderOut])
def get_available_orders(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    if current_user.role != "driver":
        raise HTTPException(status_code=403, detail="Только для водителя")

    orders = (
        db.query(Order)
        .filter(Order.status == "new")
        .order_by(Order.id.desc())
        .all()
    )
    return orders


@router.post("/{order_id}/take")
def take_order(
    order_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    if current_user.role != "driver":
        raise HTTPException(status_code=403, detail="Только для водителя")

    order = db.query(Order).filter(Order.id == order_id).first()
    if not order:
        raise HTTPException(status_code=404, detail="Заказ не найден")

    if order.status != "new":
        raise HTTPException(status_code=400, detail="Заказ уже занят")

    order.driver_id = current_user.id
    order.status = "in_progress"
    db.add(order)
    db.commit()

    return {"ok": True, "message": "Заказ принят"}


@router.post("/{order_id}/complete")
def complete_order(
    order_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    if current_user.role != "driver":
        raise HTTPException(status_code=403, detail="Только для водителя")

    order = (
        db.query(Order)
        .filter(Order.id == order_id, Order.driver_id == current_user.id)
        .first()
    )
    if not order:
        raise HTTPException(status_code=404, detail="Заказ не найден")

    order.status = "completed"
    db.add(order)
    db.commit()

    return {"ok": True, "message": "Заказ завершён"}
