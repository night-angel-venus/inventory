from fastapi import APIRouter, HTTPException, status, Depends, Query
from sqlalchemy import extract
from app.models import DR_Order, StockIn, StockOut, Item
from app.schemas import DROrderCreate, DROrderResponse, DROrderUpdate, TrackedOrder, TrackedItem
from app.database import get_db
from typing import List, Optional
from sqlalchemy.orm import Session
from app.api.exceptions import existing_dr_exception, non_existing_dr_exception
from datetime import date as date_type


router = APIRouter(prefix="/dr-orders", tags=["DR Orders"])

db_dependency:Session = Depends(get_db)

@router.get("/", response_model=List[DROrderResponse], status_code=status.HTTP_200_OK)
def get_all_dr_orders(
    keyword: Optional[str] = Query(None, description="Search by Order Number"),
    specific_date: Optional[date_type] = Query(None, description="Filter by exact date (YYYY-MM-DD)"),
    month: Optional[int] = Query(None, ge=1, le=12, description="Filter by Month (1-12)"),
    year: Optional[int] = Query(None, description="Filter by Year"),
    type: Optional[str] = Query(None, description="In or Out"),
    db=db_dependency
):
    query = db.query(DR_Order).order_by(DR_Order.date.desc(), DR_Order.id.desc())

    if keyword:
        query = query.filter(DR_Order.order_no.ilike(f"%{keyword}%"))

    if specific_date:
        query = query.filter(DR_Order.date == specific_date)

    if month:
        query = query.filter(extract('month', DR_Order.date) == month)
    if year:
        query = query.filter(extract('year', DR_Order.date) == year)

    if type:
        query = query.filter(DR_Order.type == type)

    return query.all()


@router.post("/", response_model=DROrderResponse, status_code=status.HTTP_201_CREATED)
def create_dr_order(
    payload:DROrderCreate,
    db=db_dependency
):

    if payload.type.upper() == "IN":
        prefix = "SI-"
    elif payload.type.upper() == "OUT":
        prefix = "DR-"
    else:
        raise HTTPException(status_code=400, detail="Type must be 'IN' or 'OUT'")

    order_no = payload.order_no

    if not order_no.startswith(prefix):
        order_no = f"{prefix}{order_no}"

    check_existing_dr = db.query(DR_Order).filter(
        DR_Order.order_no == order_no
    ).first()

    if check_existing_dr:
        raise existing_dr_exception


    new_dr_order = DR_Order(
        order_no = order_no,
        date = payload.date,
        type = payload.type
    )

    db.add(new_dr_order)
    db.commit()
    db.refresh(new_dr_order)
    
    return new_dr_order

@router.put("/{order_id}", response_model=DROrderResponse, status_code = status.HTTP_200_OK)
def update_dr_order(
    order_id: int,
    payload: DROrderUpdate,
    db = db_dependency
):

    order_to_update = db.query(DR_Order).filter(
        DR_Order.id == order_id
    ).first()

    if not order_to_update:
        raise non_existing_dr_exception

    update_data = payload.model_dump(exclude_unset=True)

    for key, value in update_data.items():
        setattr(order_to_update, key, value)

    db.commit()
    db.refresh(order_to_update)

    return order_to_update


@router.get("/{order_id}", response_model=TrackedOrder, status_code = status.HTTP_200_OK)
def get_order_details(
    order_id: int,
    db = db_dependency
):

    order = db.query(DR_Order).filter(
        DR_Order.id == order_id
    ).first()

    items = []

    if order.type == "IN":
        order_data = db.query(StockIn).filter(
            StockIn.dr_id == order_id
        ).all()

        for data in order_data:
            item = db.query(Item).filter(
                Item.id == data.item_id
            ).first()

            items.append({
                "item_id": item.id,
                "item_name": item.name,
                "quantity": data.quantity
            })


    elif order.type == "OUT":
        order_data = db.query(StockOut).filter(
            StockOut.dr_id == order_id
        ).all()

        for data in order_data:
            item = db.query(Item).filter(
                Item.id == data.item_id
            ).first()

            items.append({
                "item_id": item.id,
                "item_name": item.name,
                "quantity": data.quantity
            })

    return {
        "id": order.id,
        "order_no": order.order_no,
        "date": order.date,
        "type": order.type,
        "items": items
    }