import pandas as pd
import numpy as np
import os
from datetime import date, timedelta
import sys

# Add backend path to import database models
backend_dir = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "backend")
sys.path.insert(0, backend_dir)

try:
    from database import engine, SessionLocal
    from models import SalesHistory, Menu, Inventory
except ImportError:
    print("⚠️ Could not import database models. Run from backend directory or ensure database is set up.")
    engine = None
    SessionLocal = None

# Set random seed for perfectly reproducible hackathon demos
np.random.seed(42)

def generate_recipes(output_path: str):
    """
    Generates a rich, expanded recipe matrix mapped to exact ingredients.
    """
    recipes_data = [
        # Moroccan Core
        {"dish": "Tajine Poulet Citron", "ingredient": "Poulet", "amount_kg_l": 0.25},
        {"dish": "Tajine Poulet Citron", "ingredient": "Citron confit", "amount_kg_l": 0.05},
        {"dish": "Tajine Poulet Citron", "ingredient": "Olives", "amount_kg_l": 0.03},
        {"dish": "Couscous Royal", "ingredient": "Semoule", "amount_kg_l": 0.20},
        {"dish": "Couscous Royal", "ingredient": "Viande hachée", "amount_kg_l": 0.10},
        {"dish": "Couscous Royal", "ingredient": "Légumes", "amount_kg_l": 0.20},
        {"dish": "Harira", "ingredient": "Tomates", "amount_kg_l": 0.15},
        {"dish": "Harira", "ingredient": "Pois chiches", "amount_kg_l": 0.05},
        {"dish": "Harira", "ingredient": "Viande", "amount_kg_l": 0.05},
        {"dish": "Salade Marocaine", "ingredient": "Tomates", "amount_kg_l": 0.10},
        {"dish": "Salade Marocaine", "ingredient": "Oignons", "amount_kg_l": 0.05},
        
        # French/International
        {"dish": "Bœuf Bourguignon", "ingredient": "Bœuf", "amount_kg_l": 0.25},
        {"dish": "Bœuf Bourguignon", "ingredient": "Pommes de terre", "amount_kg_l": 0.20},
        {"dish": "Ratatouille", "ingredient": "Courgettes", "amount_kg_l": 0.15},
        {"dish": "Ratatouille", "ingredient": "Tomates", "amount_kg_l": 0.15},
        {"dish": "Quiche Lorraine", "ingredient": "Œufs", "amount_kg_l": 0.10}, # roughly 2 eggs
        {"dish": "Quiche Lorraine", "ingredient": "Farine", "amount_kg_l": 0.05},
        {"dish": "Quiche Lorraine", "ingredient": "Beurre", "amount_kg_l": 0.03},
        {"dish": "Entrecôte Grillée", "ingredient": "Bœuf", "amount_kg_l": 0.30},
        {"dish": "Entrecôte Grillée", "ingredient": "Beurre", "amount_kg_l": 0.02},
    ]
    df = pd.DataFrame(recipes_data)
    df.to_csv(output_path, index=False)
    print(f"✅ Generated 100% relational recipe matrix: {output_path}")


def generate_menu_plan(output_path: str):
    """
    Base probabilities for what people order. 
    The Friday Couscous spike is hardcoded here to give the AI a clear pattern.
    """
    base_menu = [
        {"dish": "Tajine Poulet Citron", "normal_prob": 0.20, "friday_prob": 0.10, "is_hot": 1},
        {"dish": "Bœuf Bourguignon", "normal_prob": 0.15, "friday_prob": 0.05, "is_hot": 1},
        {"dish": "Couscous Royal", "normal_prob": 0.10, "friday_prob": 0.45, "is_hot": 1}, # Huge Friday Spike
        {"dish": "Ratatouille", "normal_prob": 0.10, "friday_prob": 0.10, "is_hot": 1},
        {"dish": "Harira", "normal_prob": 0.15, "friday_prob": 0.05, "is_hot": 1},
        {"dish": "Quiche Lorraine", "normal_prob": 0.10, "friday_prob": 0.10, "is_hot": 0},
        {"dish": "Salade Marocaine", "normal_prob": 0.10, "friday_prob": 0.05, "is_hot": 0},
        {"dish": "Entrecôte Grillée", "normal_prob": 0.10, "friday_prob": 0.10, "is_hot": 1},
    ]
    df = pd.DataFrame(base_menu)
    df.to_csv(output_path, index=False)
    print(f"✅ Generated menu probabilities: {output_path}")


def generate_sales_daily(output_path: str):
    """
    Generates 2 years of historical sales data + 2 months future for XGBoost to learn from.
    - Summer in Agadir = More tourists (Higher baseline).
    - Weekends = More locals (Spike).
    - Rain = Fewer walk-ins, people stay home (Drop).
    - Heatwaves = Drop in heavy meals, slight drop overall.
    """
    # 2 years historical + 2 months future
    dates = pd.date_range(start="2024-01-01", end="2026-04-30", freq="D")
    n_days = len(dates)

    # Base arrays
    is_holiday = np.random.choice([0, 1], size=n_days, p=[0.96, 0.04])
    event_level = np.random.choice([0, 1, 2], size=n_days, p=[0.85, 0.10, 0.05])
    
    # Simulate Agadir Weather (Mild winters, hot summers)
    weather_temp = np.zeros(n_days)
    weather_rain = np.zeros(n_days)
    meals_served = np.zeros(n_days)

    for i, dt in enumerate(dates):
        # 1. Weather Generation based on month
        month = dt.month
        day_of_week = dt.dayofweek
        
        # Temp curve: Cooler in Jan (18C), Hot in Aug (32C)
        base_temp = 18 + (14 * np.sin(np.pi * (month - 1) / 6))
        weather_temp[i] = np.random.normal(loc=base_temp, scale=3)
        
        # Rain is more likely in Winter (Nov-Feb)
        rain_prob = 0.3 if month in [11, 12, 1, 2] else 0.05
        weather_rain[i] = np.random.choice([0, 1], p=[1-rain_prob, rain_prob])

        # 2. Base Meals Calculation
        # Agadir tourist season peaks in July/August (Summer)
        tourist_multiplier = 1.4 if month in [7, 8] else 1.0
        
        baseline = 180 * tourist_multiplier
        
        # Weekend bump (Sat = 5, Sun = 6)
        if day_of_week >= 5:
            baseline += 60
            
        # Weather impact
        if weather_rain[i] == 1:
            baseline -= 45  # People stay home when it rains
            
        if weather_temp[i] > 32:
            baseline -= 20  # Too hot to eat heavy food out
            
        # Event/Holiday impact
        if is_holiday[i] == 1:
            baseline += 30
        baseline += (event_level[i] * 40)
        
        # Add random noise (real life is never perfectly smooth)
        noise = np.random.normal(0, 12)
        final_meals = max(40, baseline + noise) # Never drop below 40
        
        meals_served[i] = round(final_meals)

    df = pd.DataFrame({
        "date": dates,
        "is_holiday": is_holiday,
        "event_level": event_level,
        "weather_temp": np.round(weather_temp, 1),
        "weather_rain": weather_rain.astype(int),
        "total_meals_served": meals_served.astype(int)
    })
    
    df.to_csv(output_path, index=False)
    print(f"✅ Generated {n_days} days of correlated historical sales: {output_path}")


def generate_inventory_mock() -> list[dict]:
    """
    Dynamic Inventory seeder for the backend database.
    """
    today = date.today()
    return [
        {"ingredient_name": "Poulet", "current_qty": 4.5, "unit": "kg", "reorder_point": 10.0, "expiry_date": (today + timedelta(days=1)).isoformat()},
        {"ingredient_name": "Bœuf", "current_qty": 18.0, "unit": "kg", "reorder_point": 5.0, "expiry_date": (today + timedelta(days=4)).isoformat()},
        {"ingredient_name": "Tomates", "current_qty": 3.0, "unit": "kg", "reorder_point": 8.0, "expiry_date": (today + timedelta(days=1)).isoformat()},
        {"ingredient_name": "Semoule", "current_qty": 25.0, "unit": "kg", "reorder_point": 10.0, "expiry_date": (today + timedelta(days=30)).isoformat()},
        {"ingredient_name": "Légumes", "current_qty": 12.0, "unit": "kg", "reorder_point": 8.0, "expiry_date": (today + timedelta(days=3)).isoformat()},
        {"ingredient_name": "Œufs", "current_qty": 15.0, "unit": "units", "reorder_point": 30.0, "expiry_date": (today + timedelta(days=2)).isoformat()},
    ]


def load_sales_to_database(csv_path: str):
    """Load sales data from CSV into the database"""
    if not engine:
        print("❌ Database engine not available")
        return
    
    try:
        df = pd.read_csv(csv_path)
        df['date'] = pd.to_datetime(df['date']).dt.date
        
        db = SessionLocal()
        
        # Clear existing data
        db.query(SalesHistory).delete()
        
        # Insert new data
        sales_records = []
        for _, row in df.iterrows():
            record = SalesHistory(
                date=row['date'],
                total_meals=row['total_meals_served'],
                weather_temp=row['weather_temp'],
                weather_rain=row['weather_rain'],
                event_level=row['event_level'],
                is_holiday=bool(row['is_holiday'])
            )
            sales_records.append(record)
        
        db.add_all(sales_records)
        db.commit()
        db.close()
        
        print(f"✅ Loaded {len(sales_records)} sales records into database")
        
    except Exception as e:
        print(f"❌ Error loading sales data: {e}")


def load_menu_to_database(csv_path: str):
    """Load menu data from CSV into the database"""
    if not engine:
        print("❌ Database engine not available")
        return
    
    try:
        df = pd.read_csv(csv_path)
        
        db = SessionLocal()
        
        # Clear existing menu data
        db.query(Menu).delete()
        
        # Insert new menu data
        menu_records = []
        for _, row in df.iterrows():
            # Determine category based on dish name
            category = "Marocain" if any(w in row['dish'] for w in ["Tajine", "Couscous", "Harira", "Salade"]) else "Français"
            
            record = Menu(
                dish_name=row['dish'],
                category=category,
                active_share=row['normal_prob']
            )
            menu_records.append(record)
        
        db.add_all(menu_records)
        db.commit()
        db.close()
        
        print(f"✅ Loaded {len(menu_records)} menu items into database")
        
    except Exception as e:
        print(f"❌ Error loading menu data: {e}")


def load_inventory_to_database():
    """Load mock inventory data into the database"""
    if not engine:
        print("❌ Database engine not available")
        return
    
    try:
        inventory_data = generate_inventory_mock()
        
        db = SessionLocal()
        
        # Clear existing inventory data
        db.query(Inventory).delete()
        
        # Insert new inventory data
        inventory_records = []
        for item in inventory_data:
            record = Inventory(
                ingredient_name=item['ingredient_name'],
                current_qty=item['current_qty'],
                unit=item['unit'],
                reorder_point=item['reorder_point'],
                expiry_date=pd.to_datetime(item['expiry_date']).to_pydatetime()
            )
            inventory_records.append(record)
        
        db.add_all(inventory_records)
        db.commit()
        db.close()
        
        print(f"✅ Loaded {len(inventory_records)} inventory items into database")
        
    except Exception as e:
        print(f"❌ Error loading inventory data: {e}")


def load_all_data_to_database():
    """Load all generated data into the database"""
    if not engine:
        print("❌ Database not available - skipping database load")
        return
    
    base_dir = os.path.dirname(os.path.abspath(__file__))
    
    print("🔄 Loading data into database...")
    load_sales_to_database(os.path.join(base_dir, "sales_daily.csv"))
    load_menu_to_database(os.path.join(base_dir, "menu_plan.csv"))
    load_inventory_to_database()
    print("✅ All data loaded into database successfully!")


if __name__ == "__main__":
    base_dir = os.path.dirname(os.path.abspath(__file__))
    generate_recipes(os.path.join(base_dir, "recipes.csv"))
    generate_menu_plan(os.path.join(base_dir, "menu_plan.csv"))
    generate_sales_daily(os.path.join(base_dir, "sales_daily.csv"))
    
    # Load data into database
    load_all_data_to_database()
    
    print("\n🚀 AI Data Generation Complete. You can now run `python trainer.py`.")