import pandas as pd
import numpy as np
from sklearn.ensemble import RandomForestRegressor
from sklearn.preprocessing import LabelEncoder
import joblib
import os

# Generate Synthetic Training Data since we cannot download Kaggle datasets automatically
def generate_synthetic_data(samples=10000):
    np.random.seed(42)
    hours = np.random.randint(0, 24, samples)
    days = np.random.randint(0, 7, samples)
    months = np.random.randint(1, 13, samples)
    is_holiday = np.random.choice([0, 1], samples, p=[0.97, 0.03])
    
    weather_types = ['Clear', 'Clouds', 'Rain', 'Snow', 'Mist']
    weather = np.random.choice(weather_types, samples)
    
    temps = np.random.normal(280, 10, samples) # Temp in Kelvin
    
    volumes = []
    for i in range(samples):
        vol = 2000
        # Rush hours
        if 7 <= hours[i] <= 9: vol += 2000
        if 16 <= hours[i] <= 18: vol += 2500
        # Night
        if 0 <= hours[i] <= 5: vol -= 1500
        # Weekends
        if days[i] >= 5: vol -= 1000
        # Bad weather
        if weather[i] in ['Rain', 'Snow']: vol *= 0.8
        
        volumes.append(max(0, int(vol + np.random.normal(0, 300))))
        
    df = pd.DataFrame({
        'hour': hours,
        'day_of_week': days,
        'month': months,
        'is_holiday': is_holiday,
        'weather_main': weather,
        'temp': temps,
        'traffic_volume': volumes
    })
    return df

def train_and_save_model():
    print("Generating synthetic data...")
    df = generate_synthetic_data(20000)
    
    print("Preprocessing...")
    encoders = {}
    le = LabelEncoder()
    df['weather_main_encoded'] = le.fit_transform(df['weather_main'])
    encoders['weather_main'] = le
    
    features = ['hour', 'day_of_week', 'month', 'is_holiday', 'weather_main_encoded', 'temp']
    X = df[features]
    y = df['traffic_volume']
    
    print("Training Random Forest Regressor...")
    model = RandomForestRegressor(n_estimators=100, random_state=42)
    model.fit(X, y)
    
    print("Saving models...")
    os.makedirs('model', exist_ok=True)
    joblib.dump(model, 'model/traffic_model.joblib')
    joblib.dump(encoders, 'model/label_encoders.joblib')
    print("Training complete and model saved.")

if __name__ == "__main__":
    train_and_save_model()
