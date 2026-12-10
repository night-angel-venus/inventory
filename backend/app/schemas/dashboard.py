from pydantic import BaseModel
from typing import List
from datetime import date as date_type

class RecentOrders(BaseModel):
    id: int
    order_no: str
    date: date_type
    type: str

class DashboardResponse(BaseModel):
    total_current_stock: int
    total_in_this_year: int
    total_out_this_year: int
    total_in_this_month: int
    total_out_this_month: int
    most_recent_orders: List[RecentOrders]