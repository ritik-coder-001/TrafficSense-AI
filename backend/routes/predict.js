const express = require('express');
const router = express.Router();
const axios = require('axios');
const auth = require('../middleware/auth');
const TrafficData = require('../models/TrafficData');

// @route   POST api/predict
// @desc    Predict traffic and save to DB
router.post('/', auth, async (req, res) => {
  try {
    const { date, time, location, weather_main, temp, is_holiday } = req.body;
    
    // Parse date and time
    const dateTimeObj = new Date(`${date}T${time}`);
    const hour = dateTimeObj.getHours();
    const day_of_week = dateTimeObj.getDay(); // 0 (Sun) to 6 (Sat)
    const month = dateTimeObj.getMonth() + 1;

    // Send to Python ML microservice
    const mlResponse = await axios.post(`${process.env.ML_SERVICE_URL}/predict`, {
      hour,
      day_of_week,
      month,
      is_holiday: is_holiday ? 1 : 0,
      weather_main,
      temp: parseFloat(temp)
    });

    const { traffic_volume, traffic_category, reasoning, risk_level, trend } = mlResponse.data;

    // Save prediction history to DB
    const newPrediction = new TrafficData({
      date_time: dateTimeObj,
      hour,
      day_of_week,
      month,
      is_holiday: is_holiday || false,
      weather_main,
      temp: parseFloat(temp),
      location,
      traffic_volume,
      traffic_category
    });

    await newPrediction.save();

    res.json({
      traffic_volume,
      traffic_category,
      reasoning,
      risk_level,
      trend,
      message: 'Prediction successful and saved.'
    });

  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error or ML Service Unavailable');
  }
});

module.exports = router;
