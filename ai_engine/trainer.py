import os
import joblib
from sklearn.model_selection import train_test_split
from sklearn.metrics import mean_absolute_error
from xgboost import XGBRegressor
from preprocessing import prepare_data_for_xgboost

def train_model():
    # Define paths
    base_dir = os.path.dirname(os.path.abspath(__file__))
    data_path = os.path.join(base_dir, "sales_daily.csv")
    models_dir = os.path.join(base_dir, "models")
    os.makedirs(models_dir, exist_ok=True)
    
    # 1. Prepare data
    print("Loading and preprocessing data...")
    X, y = prepare_data_for_xgboost(data_path)
    
    # 2. Split data: 80% train, 20% test
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.20, random_state=42)
    
    # 3. Initialize and train an XGBRegressor (optimized for speed)
    print("Training XGBRegressor (optimized for speed)...")
    model = XGBRegressor(
        n_estimators=50,  # Reduced from 100 for faster training
        learning_rate=0.2,  # Increased to compensate for fewer estimators
        max_depth=4,  # Reduced from 5 for faster training
        random_state=42,
        n_jobs=-1,  # Use all available CPU cores
        tree_method='hist'  # Faster histogram-based algorithm
    )
    model.fit(X_train, y_train)
    
    # 4. Calculate MAE on the test set and print it
    predictions = model.predict(X_test)
    mae = mean_absolute_error(y_test, predictions)
    print(f"Test MAE (Mean Absolute Error): {mae:.2f} meals")
    
    # Check if target is met
    if mae < 8:
        print("Success! MAE is less than 8 meals.")
    else:
        print("Warning: MAE is higher than the target of 8 meals. Tuning may be required.")
    
    # 5. Save the trained model
    model_path = os.path.join(models_dir, "xgb_model.pkl")
    joblib.dump(model, model_path)
    print(f"Model saved to {model_path}")

if __name__ == "__main__":
    train_model()
