from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from .. import models, schemas, auth
from ..database import get_db

router = APIRouter(prefix="/api/menu", tags=["menu"])

@router.get("/", response_model=List[schemas.MenuItemOut])
def get_menu(db: Session = Depends(get_db)):
    return db.query(models.MenuItem).filter(models.MenuItem.is_available == True).all()

@router.post("/", response_model=schemas.MenuItemOut)
def add_item(item: schemas.MenuItemCreate, db: Session = Depends(get_db),
             current_user: models.User = Depends(auth.require_role("staff", "admin"))):
    new_item = models.MenuItem(**item.dict())
    db.add(new_item)
    db.commit()
    db.refresh(new_item)
    return new_item

@router.put("/{item_id}", response_model=schemas.MenuItemOut)
def update_item(item_id: int, item: schemas.MenuItemCreate, db: Session = Depends(get_db),
                current_user: models.User = Depends(auth.require_role("staff", "admin"))):
    db_item = db.query(models.MenuItem).filter(models.MenuItem.id == item_id).first()
    if not db_item:
        raise HTTPException(status_code=404, detail="Item not found")
    for key, value in item.dict().items():
        setattr(db_item, key, value)
    db.commit()
    db.refresh(db_item)
    return db_item

@router.delete("/{item_id}")
def delete_item(item_id: int, db: Session = Depends(get_db),
                current_user: models.User = Depends(auth.require_role("admin"))):
    db_item = db.query(models.MenuItem).filter(models.MenuItem.id == item_id).first()
    if not db_item:
        raise HTTPException(status_code=404, detail="Item not found")
    db_item.is_available = False
    db.commit()
    return {"message": "Item removed from menu"}