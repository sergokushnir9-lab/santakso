from pydantic import BaseModel, Field


class OrderCreate(BaseModel):
    from_address: str = Field(min_length=3, max_length=255)
    to_address: str = Field(min_length=3, max_length=255)
    phone: str = Field(min_length=6, max_length=32)
    offered_price: int = Field(ge=1, le=100000)
    child_seat: bool = False
    luggage: bool = False


class OrderOut(BaseModel):
    id: int
    from_address: str
    to_address: str
    phone: str
    offered_price: int
    child_seat: bool
    luggage: bool
    status: str

    class Config:
        from_attributes = True
