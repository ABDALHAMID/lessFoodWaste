import pandas as pd
import requests
from typing import Tuple

def engineer_features(df: pd.DataFrame) -> pd.DataFrame:
    """
    Extract time features from date and prepare data for ML.
    """
    df = df.copy()
    if not pd.api.types.is_datetime64_any_dtype(df["date"]):
        df["date"] = pd.to_datetime(df["date"])
        
    df["day_of_week"] = df["date"].dt.dayofweek
    df["month"] = df["date"].dt.month
    df["is_weekend"] = df["day_of_week"].apply(lambda x: 1 if x >= 5 else 0)
    
    return df

def prepare_data_for_xgboost(csv_path: str) -> Tuple[pd.DataFrame, pd.Series]:
    """
    Loads daily sales data, engineers features, and drops the date column natively.
    Returns X (features) and y (target).
    """
    df = pd.read_csv(csv_path)
    df = engineer_features(df)
    
    # Target and Features
    y = df["total_meals_served"]
    # Drop non-numeric / non-feature columns
    X = df.drop(columns=["date", "total_meals_served"])
    
    return X, y

def fetch_weather_j_plus_1(latitude: float = 30.4278, longitude: float = -9.5981) -> dict:
    """
    Fetch J+1 weather from Open-Meteo API.
    Provides weather_temp and weather_rain probability.
    """
    url = f"https://api.open-meteo.com/v1/forecast?latitude={latitude}&longitude={longitude}&daily=temperature_2m_max,precipitation_probability_max&timezone=auto&forecast_days=2"
    response = requests.get(url)
    response.raise_for_status()
    data = response.json()
    
    # Index 1 is tomorrow (J+1)
    temp_max = data["daily"]["temperature_2m_max"][1]
    rain_prob = data["daily"]["precipitation_probability_max"][1]
    
    return {
        "weather_temp": temp_max,
        "weather_rain": 1 if rain_prob > 50 else 0
    }
