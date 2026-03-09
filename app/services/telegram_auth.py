import hashlib
import hmac
import json
from urllib.parse import parse_qs

from app.core.config import settings


def extract_user_data(init_data: str) -> dict:
    parsed = parse_qs(init_data, keep_blank_values=True)
    return {k: v[0] for k, v in parsed.items()}


def create_token(user_id: int) -> str:
    raw = f"{user_id}:{settings.secret_key}"
    return hmac.new(
        settings.secret_key.encode(),
        raw.encode(),
        hashlib.sha256
    ).hexdigest()


def parse_user_from_init_data(init_data: str) -> dict:
    data = extract_user_data(init_data)
    raw_user = data.get("user")
    if not raw_user:
        raise ValueError("Telegram user data not found")
    return json.loads(raw_user)
