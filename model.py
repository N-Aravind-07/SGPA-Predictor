import os
import pandas as pd
import numpy as np
from sklearn.model_selection import train_test_split
from sklearn.linear_model import LinearRegression
from sklearn.tree import DecisionTreeRegressor
from sklearn.ensemble import RandomForestRegressor
from sklearn.metrics import mean_squared_error, r2_score
import joblib

DATASET_PATH = 'dataset/sample.csv'
MODEL_PATH = 'dataset/main_model.pkl'

def generate_sample_data():
    os.makedirs('dataset', exist_ok=True)
    if not os.path.exists(DATASET_PATH):
        np.random.seed(42)
        n_samples = 500
        
        # Features
        sleep_hours = np.random.uniform(4, 10, n_samples)
        study_hours = np.random.uniform(0, 10, n_samples)
        
        max_screen_total = 24 - (sleep_hours + study_hours)
        screen_time = np.random.uniform(1, 12, n_samples)
        
        # We need screen + social_media + gaming <= max_screen_total
        # And social_media + gaming <= screen_time
        # So screen_time + screen_time <= max_screen_total => screen_time <= max_screen_total / 2.0
        max_screen = np.maximum(0, max_screen_total / 2.0)
        screen_time = np.minimum(screen_time, max_screen)
        
        social_media = np.random.uniform(0, 8, n_samples)
        social_media = np.minimum(social_media, screen_time)
        gaming_hours = np.random.uniform(0, 8, n_samples)
        gaming_hours = np.minimum(gaming_hours, screen_time - social_media)

        attendance = np.random.uniform(50, 100, n_samples)
        
        # 1. Core Weight Correction
        # Study Hours (0.4) Strong Pos, Attendance (0.1) Moderate Pos, Screen Time (-0.1) Moderate Neg
        sgpa = -2.5 + (study_hours * 0.4) + (sleep_hours * 0.1) + (attendance * 0.1) \
               - (screen_time * 0.1) - (social_media * 0.05) - (gaming_hours * 0.05) \
               + np.random.normal(0, 0.4, n_samples)
        
        sgpa = np.clip(sgpa, 0, 10)
        
        df = pd.DataFrame({
            'Screen_Time': round(pd.Series(screen_time), 1),
            'Study_Hours': round(pd.Series(study_hours), 1),
            'Sleep_Hours': round(pd.Series(sleep_hours), 1),
            'Social_Media': round(pd.Series(social_media), 1),
            'Gaming_Hours': round(pd.Series(gaming_hours), 1),
            'Attendance': round(pd.Series(attendance), 1),
            'SGPA': round(pd.Series(sgpa), 2)
        })
        
        df.to_csv(DATASET_PATH, index=False)
        print(f"Generated sample dataset at {DATASET_PATH}")
    return pd.read_csv(DATASET_PATH)

def train_and_compare_models():
    df = generate_sample_data()
    X = df.drop('SGPA', axis=1)
    y = df['SGPA']
    
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)
    
    # Train Models
    models = {
        'Linear Regression': LinearRegression(),
        'Decision Tree': DecisionTreeRegressor(random_state=42),
        'Random Forest': RandomForestRegressor(random_state=42, n_estimators=100)
    }
    
    results = {}
    
    for name, model in models.items():
        model.fit(X_train, y_train)
        y_pred = model.predict(X_test)
        
        r2 = r2_score(y_test, y_pred)
        mse = mean_squared_error(y_test, y_pred)
        # Simulate Accuracy % (Using R2 for regression models as pseudo-accuracy)
        accuracy = max(0, r2 * 100)
        
        results[name] = {
            'r2': round(r2, 4),
            'mse': round(mse, 4),
            'accuracy': round(accuracy, 2)
        }
        
    # Save the main model (Multiple Linear Regression)
    main_model = models['Linear Regression']
    joblib.dump(main_model, MODEL_PATH)
    
    # Get Feature Importance for main model (Coefficients)
    coef = pd.Series(main_model.coef_, index=X.columns).to_dict()
    
    # Convert numpy numbers to standard python types for JSON serialization
    results = {k: {kk: float(vv) for kk, vv in v.items()} for k, v in results.items()}
    coef = {k: float(v) for k, v in coef.items()}
    
    return {
        'metrics': results,
        'coefficients': coef,
        'intercept': float(main_model.intercept_)
    }

def get_model():
    if not os.path.exists(MODEL_PATH):
        train_and_compare_models()
    return joblib.load(MODEL_PATH)

def predict_sgpa(features: dict):
    model = get_model()
    # Order must match dataset columns
    cols = ['Screen_Time', 'Study_Hours', 'Sleep_Hours', 'Social_Media', 'Gaming_Hours', 'Attendance']
    X = pd.DataFrame([features])[cols]
    prediction = model.predict(X)[0]
    
    # 1. The Noise Factor (Human Variance)
    import random
    # Make noise deterministic based on features so it gives same result for same inputs
    seed_val = int(sum(features.values()) * 100)
    random.seed(seed_val)
    noise = random.uniform(-0.22, 0.22)
    prediction += noise
    random.seed(None)
    
    # 2. Logical Hard-Capping
    prediction = max(0.0, min(10.0, prediction))
    
    return round(prediction, 2)

if __name__ == '__main__':
    train_and_compare_models()
