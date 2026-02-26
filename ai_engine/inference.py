import os
import joblib
import pandas as pd
from typing import Dict, Any, List
from datetime import date, timedelta

from preprocessing import fetch_weather_j_plus_1

def get_prediction(target_date: str) -> Dict[str, Any]:
    """
    Predict meals, dishes, and ingredients for a target date.
    target_date should be 'YYYY-MM-DD'.
    """
    base_dir = os.path.dirname(os.path.abspath(__file__))
    models_dir = os.path.join(base_dir, "models")
    model_path = os.path.join(models_dir, "xgb_model.pkl")
    menu_path = os.path.join(base_dir, "menu_plan.csv")
    recipes_path = os.path.join(base_dir, "recipes.csv")

    if not os.path.exists(model_path):
        raise FileNotFoundError("Model not found. Run trainer.py first.")

    model = joblib.load(model_path)

    date_obj = pd.to_datetime(target_date)
    day_of_week = date_obj.dayofweek
    month = date_obj.month
    is_weekend = 1 if day_of_week >= 5 else 0
    is_friday = (day_of_week == 4)

    weather = fetch_weather_j_plus_1()

    features = pd.DataFrame([{
        "is_holiday": 0,
        "event_level": 0,
        "weather_temp": weather["weather_temp"],
        "weather_rain": weather["weather_rain"],
        "day_of_week": day_of_week,
        "month": month,
        "is_weekend": is_weekend
    }])

    predicted_meals_float = float(model.predict(features)[0])
    predicted_meals = round(predicted_meals_float)

    margin = predicted_meals * 0.05
    confidence_interval = [predicted_meals - margin, predicted_meals + margin]

    menu_df = pd.read_csv(menu_path)
    dish_recommendations = {}

    for _, row in menu_df.iterrows():
        dish = row["dish"]
        prob = row["friday_prob"] if is_friday else row["normal_prob"]
        dish_recommendations[dish] = round(predicted_meals * prob)

    recipes_df = pd.read_csv(recipes_path)
    ingredient_requirements = {}

    for _, row in recipes_df.iterrows():
        dish = row["dish"]
        ingredient = row["ingredient"]
        amount = row["amount_kg_l"]

        portions = dish_recommendations.get(dish, 0)
        total_needed = portions * amount

        if ingredient in ingredient_requirements:
            ingredient_requirements[ingredient] += total_needed
        else:
            ingredient_requirements[ingredient] = total_needed

    ingredient_requirements = {k: round(v, 2) for k, v in ingredient_requirements.items() if v > 0}

    return {
        "predicted_meals": predicted_meals_float,
        "confidence_interval": confidence_interval,
        "dish_recommendations": dish_recommendations,
        "ingredient_requirements": ingredient_requirements
    }


def get_stock_analysis(inventory_items: List[Dict[str, Any]]) -> Dict[str, Any]:
    """
    Compare the ingredient_requirements for the next 3 days against the current
    inventory (current_qty and expiry_date) to produce:
      - alerts: items expiring within 48h or below reorder_point
      - donation_flags: surplus expiring items that exceed predicted 3-day need
    """
    today = date.today()
    horizon_days = 3

    # Aggregate predicted requirements over the next 3 days
    combined_requirements: Dict[str, float] = {}
    try:
        for offset in range(1, horizon_days + 1):
            target = (today + timedelta(days=offset)).strftime("%Y-%m-%d")
            pred = get_prediction(target)
            for ing, qty in pred.get("ingredient_requirements", {}).items():
                combined_requirements[ing] = combined_requirements.get(ing, 0.0) + qty
    except Exception:
        # If model not ready, use fallback zeros
        combined_requirements = {}

    alerts: List[Dict[str, Any]] = []
    donation_flags: List[Dict[str, Any]] = []

    for item in inventory_items:
        name = item.get("ingredient_name", "")
        current_qty = item.get("current_qty", 0.0)
        reorder_point = item.get("reorder_point", 0.0)
        unit = item.get("unit", "kg")
        expiry_raw = item.get("expiry_date")

        expiry_date = None
        if expiry_raw:
            try:
                expiry_date = date.fromisoformat(str(expiry_raw)[:10])
            except Exception:
                expiry_date = None

        days_to_expiry = (expiry_date - today).days if expiry_date else None

        # ── Alert: expiring within 48h (2 days)
        if days_to_expiry is not None and days_to_expiry <= 2:
            alerts.append({
                "ingredient_name": name,
                "current_qty": current_qty,
                "unit": unit,
                "expiry_date": str(expiry_date),
                "days_to_expiry": days_to_expiry,
                "alert_type": "EXPIRING_SOON",
                "message": f"{name} expires in {days_to_expiry} day(s)!"
            })

            # ── Donation flag: expires tomorrow & surplus exceeds 3-day need
            predicted_need_3d = combined_requirements.get(name, 0.0)
            surplus = round(current_qty - predicted_need_3d, 2)
            if days_to_expiry <= 1 and surplus > 0:
                donation_flags.append({
                    "ingredient_name": name,
                    "current_qty": current_qty,
                    "unit": unit,
                    "expiry_date": str(expiry_date),
                    "predicted_need_3d": round(predicted_need_3d, 2),
                    "surplus_qty": surplus,
                    "reason": "Expires tomorrow with surplus stock above predicted sales demand."
                })

        # ── Alert: low stock (below reorder point)
        if current_qty < reorder_point:
            alerts.append({
                "ingredient_name": name,
                "current_qty": current_qty,
                "unit": unit,
                "expiry_date": str(expiry_date) if expiry_date else None,
                "days_to_expiry": days_to_expiry,
                "alert_type": "LOW_STOCK",
                "message": f"{name} is below reorder point ({current_qty} {unit} < {reorder_point} {unit})."
            })

    return {
        "alerts": alerts,
        "donation_flags": donation_flags,
        "combined_requirements_3d": {k: round(v, 2) for k, v in combined_requirements.items()}
    }


if __name__ == "__main__":
    import datetime
    tomorrow = (datetime.date.today() + datetime.timedelta(days=1)).strftime("%Y-%m-%d")
    print(f"Testing inference for target_date: {tomorrow}")
    try:
        results = get_prediction(tomorrow)
        print("Prediction Results:")
        print(results)
    except Exception as e:
        print(e)
