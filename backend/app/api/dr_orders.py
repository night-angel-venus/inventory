from fastapi import APIRouter, HTTPException, status, Depends, Query
from app.models import DR_Order
from app.schemas import DROrderCreate, DROrderResponse, DROrderUpdate
from app.database import get_db
from typing import List, Optional
from sqlalchemy.orm import Session
from app.api.exceptions import existing_dr_exception, non_existing_dr_exception


router = APIRouter(prefix="/dr-orders", tags=["DR Orders"])

db_dependency:Session = Depends(get_db)

@router.get("/", response_model=List[DROrderResponse], status_code=status.HTTP_200_OK)
def get_all_dr_orders(
    dr_id_query: Optional[str] = Query(None, description="Search specific ID"), 
    db=db_dependency
):

    query = db.query(DR_Order).order_by(DR_Order.date.desc(), DR_Order.id.desc())

    if dr_id_query:
        query = query.filter(DR_Order.order_no.ilike(f"%{dr_id_query}%"))

    dr_orders = query.all()

    if not dr_orders:
        return []

    return dr_orders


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