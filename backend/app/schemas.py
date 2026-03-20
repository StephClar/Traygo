from pydantic import BaseModel, EmailStr
from typing import Optional, List
from datetime import datetime
from .models import UserRole, OrderStatus

class UserCreate(BaseModel):
    name: str
    email: EmailStr
    password: str
    role: UserRole = UserRole.student

class UserOut(BaseModel):
    id: int
    name: str
    email: str
    role: UserRole
    class Config:
        from_attributes = True

class Token(BaseModel):
    access_token: str
    token_type: str
    user: UserOut

class MenuItemCreate(BaseModel):
    name: str
    description: Optional[str] = ""
    price: float
    calories: Optional[int] = 0
    protein: Optional[float] = 0
    carbs: Optional[float] = 0
    category: Optional[str] = "main"

class MenuItemOut(BaseModel):
    id: int
    name: str
    description: Optional[str]
    price: float
    calories: int
    protein: float
    carbs: float
    category: str
    is_available: bool
    class Config:
        from_attributes = True

class OrderItemIn(BaseModel):
    menu_item_id: int
    quantity: int = 1

class OrderCreate(BaseModel):
    items: List[OrderItemIn]

class OrderItemOut(BaseModel):
    menu_item: MenuItemOut
    quantity: int
    class Config:
        from_attributes = True

class OrderOut(BaseModel):
    id: int
    status: OrderStatus
    token_number: str
    total_price: float
    created_at: datetime
    items: List[OrderItemOut]
    user: UserOut
    class Config:
        from_attributes = True