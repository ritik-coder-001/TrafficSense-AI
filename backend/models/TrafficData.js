const mongoose = require('mongoose');

const TrafficDataSchema = new mongoose.Schema({
  date_time: { type: Date, required: true },
  hour: { type: Number, required: true },
  day_of_week: { type: Number, required: true },
  month: { type: Number, required: true },
  is_holiday: { type: Boolean, default: false },
  weather_main: { type: String, required: true },
  temp: { type: Number, required: true }, // in Kelvin or Celsius
  location: { type: String, required: true },
  traffic_volume: { type: Number, required: true }, // Predicted or actual
  traffic_category: { type: String, required: true } // Low, Medium, High
});

TrafficDataSchema.index({ location: 1, date_time: -1 });
TrafficDataSchema.index({ date_time: -1 });

module.exports = mongoose.model('TrafficData', TrafficDataSchema);
