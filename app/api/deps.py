from fastapi import Depends, Header, HTTPException
from sqlalchemy.orm import Session

from app.core.db import get_db
from app.models.user import User
from app.services.telegram_auth import create_token


def get_current_user(
    authorization: str | None = Header(default=None),
    db: Session = Depends(get_db),
):
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Не передан токен")

    token = authorization.split(" ", 1)[1].strip()

    users = db.query(User).all()
    for user in users:
        if create_token(user.id) == token:
            return user

    raise HTTPException(status_code=401, detail="Неверный токен")
