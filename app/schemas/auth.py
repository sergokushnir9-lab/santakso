from pydantic import BaseModel


class TelegramAuthIn(BaseModel):
    init_data: str


class AuthResponse(BaseModel):
    access_token: str
    token_type: str
    user: dict
