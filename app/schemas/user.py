from pydantic import BaseModel


class UserOut(BaseModel):
    id: int
    telegram_id: int
    username: str | None = None
    first_name: str | None = None
    last_name: str | None = None
    phone: str | None = None
    role: str
    balance: int
    bonus_balance: int

    class Config:
        from_attributes = True


class UserUpdate(BaseModel):
    phone: str | None = None
    role: str | None = None
