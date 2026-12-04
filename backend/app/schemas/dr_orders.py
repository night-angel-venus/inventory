from pydantic import BaseModel, ConfigDict
from datetime import date as date_type
from typing import Optional, List

class DROrderCreate(BaseModel):
    order_no: str
    date: date_type
    type: str

class DROrderResponse(BaseModel):
    id: int
    order_no: str
    date: date_type
    type: str

    model_config = ConfigDict(from_attributes=True)

class DROrderUpdate(BaseModel):
    order_no: Optional[str] = None
    date: Optional[date_type] = None
    type: Optional[str] = None


class TrackedItem(BaseModel):
    item_id: int
    item_name: str
    quantity: int

class TrackedOrder(BaseModel):
    id: int
    order_no: str
    date: date_type
    type: str
    items: List[TrackedItem]

    model_config = ConfigDict(from_attributes = True)