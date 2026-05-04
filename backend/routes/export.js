const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const TrafficData = require('../models/TrafficData');
const { createObjectCsvWriter } = require('csv-writer');
const fs = require('fs');
const path = require('path');

// @route   GET api/export/csv
// @desc    Export traffic data as CSV
router.get('/csv', auth, async (req, res) => {
  try {
    const data = await TrafficData.find().sort({ date_time: -1 }).limit(1000); // Limit to last 1000 for safety
    
    const filePath = path.join(__dirname, '../traffic_export.csv');
    const csvWriter = createObjectCsvWriter({
      path: filePath,
      header: [
        { id: 'date_time', title: 'Date Time' },
        { id: 'location', title: 'Location' },
        { id: 'weather_main', title: 'Weather' },
        { id: 'temp', title: 'Temperature' },
        { id: 'traffic_volume', title: 'Volume' },
        { id: 'traffic_category', title: 'Category' }
      ]
    });

    const records = data.map(d => ({
      date_time: d.date_time.toISOString(),
      location: d.location,
      weather_main: d.weather_main,
      temp: d.temp,
      traffic_volume: d.traffic_volume,
      traffic_category: d.traffic_category
    }));

    await csvWriter.writeRecords(records);
    res.download(filePath, 'traffic_export.csv');
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// @route   GET api/export/json
// @desc    Export traffic data as JSON
router.get('/json', auth, async (req, res) => {
  try {
    const data = await TrafficData.find().sort({ date_time: -1 }).limit(1000);
    res.json(data);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

module.exports = router;
