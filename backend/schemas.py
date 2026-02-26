from pydantic import BaseModel
from typing import Optional, List
from datetime import date, datetime

class ConfigUpdate(BaseModel):
    latitude: Optional[float] = None
    longitude: Optional[float] = None

class ManualSalesEntry(BaseModel):
    date: date
    total_meals: int
    weather_temp: Optional[float] = None
    weather_rain: Optional[float] = None

class MenuEntry(BaseModel):
    dish_name: str
    category: str
    active_share: Optional[float] = 0.0

class InventoryEntry(BaseModel):
    ingredient_name: str
    current_qty: float
    unit: str
    reorder_point: float
    expiry_date: Optional[datetime] = None

class ChatRequest(BaseModel):
    query: str
    