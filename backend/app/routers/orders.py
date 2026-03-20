from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
import random, string
from .. import models, schemas, auth
from ..database import get_db

router = APIRouter(prefix="/api/orders", tags=["orders"])

def generate_token():
    return "TG-" + "".join(random.choices(string.digits, k=4))

@router.post("/", response_model=schemas.OrderOut)
def create_order(order: schemas.OrderCreate, db: Session = Depends(get_db),
                 current_user: models.User = Depends(auth.get_current_user)):
    total = 0
    order_items = []
    for item_in in order.items:
        menu_item = db.query(models.MenuItem).filter(
            models.MenuItem.id == item_in.menu_item_id,
            models.MenuItem.is_available == True
        ).first()
        if not menu_item:
            raise HTTPException(status_code=404, detail=f"Menu item {item_in.menu_item_id} not found")
        total += menu_item.price * item_in.quantity
        order_items.append(models.OrderItem(menu_item_id=item_in.menu_item_id, quantity=item_in.quantity))
    new_order = models.Order(
        user_id=current_user.id,
        token_number=generate_token(),
        total_price=round(total, 2),
        items=order_items
    )
    db.add(new_order)
    db.commit()
    db.refresh(new_order)
    return new_order

@router.get("/my", response_model=List[schemas.OrderOut])
def my_orders(db: Session = Depends(get_db),
              current_user: models.User = Depends(auth.get_current_user)):
    return db.query(models.Order).filter(models.Order.user_id == current_user.id)\
             .order_by(models.Order.created_at.desc()).all()

@router.get("/all", response_model=List[schemas.OrderOut])
def all_orders(db: Session = Depends(get_db),
               current_user: models.User = Depends(auth.require_role("staff", "admin"))):
    return db.query(models.Order).order_by(models.Order.created_at.desc()).limit(50).all()

@router.put("/{order_id}/status")
def update_status(order_id: int, status: models.OrderStatus, db: Session = Depends(get_db),
                  current_user: models.User = Depends(auth.require_role("staff", "admin"))):
    order = db.query(models.Order).filter(models.Order.id == order_id).first()
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    order.status = status
    db.commit()
    return {"message": f"Order {order_id} updated to {status}"}