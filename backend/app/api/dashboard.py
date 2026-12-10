from fastapi import APIRouter, status, Depends
from app.database import get_db
from app.schemas import DashboardResponse
from sqlalchemy.orm import Session
from sqlalchemy import func, extract
from datetime import date
from app.models import Item, DR_Order


router = APIRouter(prefix="/dashboard", tags=["Dashboard"])
db_dependency:Session = Depends(get_db)


@router.get("/", response_model=DashboardResponse, status_code=status.HTTP_200_OK)
def get_dashboard(
    db=db_dependency
):

    today = date.today()
    current_month = today.month
    current_year = today.year

    total_stock = db.query(func.sum(Item.stock)).scalar() or 0

    total_in_this_year = db.query(DR_Order).filter(
        DR_Order.type == "IN",
        extract('year', DR_Order.date) == current_year
    ).count()

    total_out_this_year = db.query(DR_Order).filter(
        DR_Order.type == "OUT",
        extract('year', DR_Order.date) == current_year
    ).count()

    total_in_this_month = db.query(DR_Order).filter(
        DR_Order.type == "IN",
        extract('month', DR_Order.date) == current_month,
        extract('year', DR_Order.date) == current_year
    ).count()

    total_out_this_month = db.query(DR_Order).filter(
        DR_Order.type == "OUT",
        extract('month', DR_Order.date) == current_month,
        extract('year', DR_Order.date) == current_year
    ).count()


    most_recent_orders = db.query(DR_Order).order_by(
        DR_Order.date.desc(),
        DR_Order.id.desc(),

    ).limit(5).all()

    return {
        "total_current_stock": total_stock,
        "total_in_this_year": total_in_this_year,
        "total_out_this_year": total_out_this_year,
        "total_in_this_month": total_in_this_month,
        "total_out_this_month": total_out_this_month,
        "most_recent_orders": most_recent_orders
    }

   