from fastapi import APIRouter, HTTPException, status, Depends
from app.models import StockIn, StockOut, Item, DR_Order
from app.schemas import StockInCreate, StockInResponse, StockOutCreate, StockOutResponse
from app.database import get_db
from typing import List, Optional
from sqlalchemy.orm import Session
from app.api.exceptions import stock_in_exception

router = APIRouter(prefix="/stock", tags=["Stock In and Out"])

db_dependency: Session = Depends(get_db)

@router.post("/in", response_model=StockInResponse, status_code=status.HTTP_201_CREATED)
def stock_in(
    payload: StockInCreate,
    db=db_dependency
):

    dr_order = db.query(DR_Order).filter(
        DR_Order.id == payload.dr_id
    ).first()

    if not dr_order:
        return "No DR Order"
    
    if dr_order.type != "IN":
        raise HTTPException(status_code=400, detail="You can only use a Service Invoice (SI) for Stock In")

    item = db.query(Item).filter(
        Item.id == payload.item_id
    ).first()
    
    # add to stock_in table
    stock_in = StockIn(
        dr_id = payload.dr_id,
        item_id = payload.item_id,
        quantity = payload.quantity
    )
    
    db.add(stock_in)
    
    item.stock += payload.quantity

    db.commit()
    db.refresh(stock_in)

    return stock_in


@router.post("/out", response_model=StockOutResponse, status_code=status.HTTP_201_CREATED)
def stock_out(
    payload: StockOutCreate,
    db=db_dependency
):

    # get item
    item = db.query(Item).filter(
        Item.id == payload.item_id
    ).first()

    if payload.quantity > item.stock:
        return "Insufficient Stock!"
    # add to stock_out

    stock_out = StockOut(
        dr_id = payload.dr_id,
        item_id = payload.item_id,
        quantity = payload.quantity
    )

    db.add(stock_out)

    # update stock column in items table


    
    item.stock -= payload.quantity

    db.commit()
    db.refresh(stock_out)

    return stock_out