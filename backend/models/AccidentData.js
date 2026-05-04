const mongoose = require('mongoose');

const AccidentDataSchema = new mongoose.Schema({
  date: { type: Date, required: true },
  location: { type: String, required: true },
  severity: { type: String, enum: ['Minor', 'Moderate', 'Severe'], required: true },
  description: { type: String },
  weather_condition: { type: String }
});

module.exports = mongoose.model('AccidentData', AccidentDataSchema);
