from fastapi import APIRouter, HTTPException, status, Depends
from app.models import StockIn
from app.schemas import StockInCreate, StockInResponse, StockInUpdate
from app.database import get_db
from typing import List, Optional
from sqlalchemy.orm import Session
from app.api.exceptions import stock_in_exception

router = APIRouter(prefix="/stock", tags=["Stock In and Out"])

db_dependency: Session = Depends(get_db)

@router.get("/in", response_model=List[StockInResponse])
def get_incoming_stock(
    db=db_dependency
):
    # add to stock_in table
    stock_in = StockIn(
        
    )

    # update items.stock