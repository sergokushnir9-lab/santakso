from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.core.db import get_db
from app.models.user import User
from app.schemas.auth import TelegramAuthIn
from app.services.telegram_auth import create_token, parse_user_from_init_data

router = APIRouter(prefix="/auth", tags=["auth"])


@router.post("/telegram")
def auth_telegram(payload: TelegramAuthIn, db: Session = Depends(get_db)):
    try:
        user_data = parse_user_from_init_data(payload.init_data)
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

    telegram_id = user_data["id"]

    user = db.query(User).filter(User.telegram_id == telegram_id).first()
    if not user:
        user = User(
            telegram_id=telegram_id,
            username=user_data.get("username"),
            first_name=user_data.get("first_name"),
            last_name=user_data.get("last_name"),
            role="passenger",
            balance=0,
            bonus_balance=0,
        )
        db.add(user)
        db.commit()
        db.refresh(user)

    token = create_token(user.id)

    return {
        "access_token": token,
        "token_type": "bearer",
        "user": {
            "id": user.id,
            "telegram_id": user.telegram_id,
            "username": user.username,
            "first_name": user.first_name,
            "last_name": user.last_name,
            "phone": user.phone,
            "role": user.role,
            "balance": user.balance,
            "bonus_balance": user.bonus_balance,
        },
    }
