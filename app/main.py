from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.auth import router as auth_router
from app.api.orders import router as orders_router
from app.api.users import router as users_router
from app.core.db import Base, engine

from app.models.user import User
from app.models.order import Order

Base.metadata.create_all(bind=engine)

app = FastAPI(title="TaxiSan API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_router)
app.include_router(users_router)
app.include_router(orders_router)


@app.get("/health")
def health():
    return {"status": "ok"}
