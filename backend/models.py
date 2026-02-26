from sqlalchemy import Column, Integer, String, Float, Boolean, Date, DateTime, Text
from database import Base

class RestaurantConfig(Base):
    __tablename__ = "restaurant_config"
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, index=True)
    latitude = Column(Float, default=30.4278)  # Agadir default
    longitude = Column(Float, default=-9.5981)

class SalesHistory(Base):
    __tablename__ = "sales_history"
    id = Column(Integer, primary_key=True, index=True)
    date = Column(Date, unique=True, index=True)
    total_meals = Column(Integer)
    weather_temp = Column(Float, nullable=True)
    weather_rain = Column(Float, nullable=True)
    event_level = Column(Integer, default=0)
    is_holiday = Column(Boolean, default=False)

class Menu(Base):
    __tablename__ = "menu"
    id = Column(Integer, primary_key=True, index=True)
    dish_name = Column(String, index=True)
    category = Column(String) 
    active_share = Column(Float, default=0.0)

class Inventory(Base):
    __tablename__ = "inventory"
    id = Column(Integer, primary_key=True, index=True)
    ingredient_name = Column(String, index=True)
    current_qty = Column(Float)
    unit = Column(String)
    reorder_point = Column(Float)
    expiry_date = Column(DateTime, nullable=True)

class PredictionHistory(Base):
    __tablename__ = "prediction_history"
    id = Column(Integer, primary_key=True, index=True)
    target_date = Column(Date, index=True)
    predicted_meals = Column(Integer)
    saved_at = Column(Date)

class CharityPartner(Base):
    __tablename__ = "charity_partners"
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, index=True)
    city = Column(String)
    contact_info = Column(String, nullable=True)
    description = Column(Text, nullable=True)