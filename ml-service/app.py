from flask import Flask, request, jsonify
from flask_cors import CORS
import joblib
import pandas as pd
import numpy as np
import os

app = Flask(__name__)
CORS(app)

# Load model and encoders
MODEL_PATH = os.path.join(os.path.dirname(__file__), 'model', 'traffic_model.joblib')
ENCODER_PATH = os.path.join(os.path.dirname(__file__), 'model', 'label_encoders.joblib')

# Wait until model is generated before loading
model = None
encoders = None

def load_models():
    global model, encoders
    if os.path.exists(MODEL_PATH) and os.path.exists(ENCODER_PATH):
        model = joblib.load(MODEL_PATH)
        encoders = joblib.load(ENCODER_PATH)

@app.route('/predict', methods=['POST'])
def predict():
    load_models()
    if model is None or encoders is None:
        return jsonify({'error': 'Model not trained yet. Run train_model.py first.'}), 500

    try:
        data = request.json
        hour = data.get('hour')
        day_of_week = data.get('day_of_week')
        month = data.get('month')
        is_holiday = data.get('is_holiday')
        weather_main = data.get('weather_main')
        temp = data.get('temp')

        # Encode weather
        weather_encoded = encoders['weather_main'].transform([weather_main])[0] if weather_main in encoders['weather_main'].classes_ else -1

        features = pd.DataFrame([{
            'hour': hour,
            'day_of_week': day_of_week,
            'month': month,
            'is_holiday': is_holiday,
            'weather_main_encoded': weather_encoded,
            'temp': temp
        }])

        # Predict volume
        predicted_volume = int(model.predict(features)[0])

        # Determine category and reasoning
        reasons = []
        if hour >= 7 and hour <= 9: reasons.append("morning rush hour")
        if hour >= 16 and hour <= 19: reasons.append("evening peak traffic")
        if weather_main in ['Rain', 'Snow', 'Mist']: reasons.append(f"adverse {weather_main.lower()} conditions")
        if is_holiday: reasons.append("public holiday activity")
        if temp > 303: reasons.append("extreme heat affecting driving behavior") # > 30C

        if predicted_volume > 4000:
            category = 'High'
            risk = 'High'
            base_reason = f"Congestion is {category} primarily due to " + (", ".join(reasons) if reasons else "high network demand") + "."
        elif predicted_volume > 2000:
            category = 'Medium'
            risk = 'Moderate'
            base_reason = f"Expect {category.lower()} delays. Factors include " + (", ".join(reasons) if reasons else "typical urban flow") + "."
        else:
            category = 'Low'
            risk = 'Low'
            base_reason = "Traffic flow is optimal. No significant delays detected."

        # Simulate trend for next 2 hours
        trend = []
        for i in range(1, 3):
            next_hour = (hour + i) % 24
            # Simplified trend logic
            change = np.random.randint(-500, 500)
            if (next_hour >= 7 and next_hour <= 9) or (next_hour >= 16 and next_hour <= 19):
                change += 1000
            trend.append({
                'hour': f"{next_hour}:00",
                'predicted_volume': max(0, predicted_volume + change)
            })

        return jsonify({
            'traffic_volume': predicted_volume,
            'traffic_category': category,
            'reasoning': base_reason,
            'risk_level': risk,
            'trend': trend
        })
    except Exception as e:
        return jsonify({'error': str(e)}), 400

if __name__ == '__main__':
    app.run(port=5001, debug=True)
