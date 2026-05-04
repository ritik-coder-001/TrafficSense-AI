const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const TrafficData = require('../models/TrafficData');

// @route   POST api/chatbot
// @desc    Rule-based chatbot for traffic queries
router.post('/', auth, async (req, res) => {
  try {
    const { message } = req.body;
    const lowerMsg = message.toLowerCase();
    
    let reply = "I'm sorry, I didn't understand that. You can ask me things like 'When is traffic highest?', 'What is the average traffic?', or 'Show peak traffic this week'.";

    if (lowerMsg.includes('highest') || lowerMsg.includes('peak') || lowerMsg.includes('worst')) {
      // Find peak hour
      const data = await TrafficData.find();
      if (data.length > 0) {
        const hourlyDistribution = Array.from({length: 24}, () => ({ volume: 0, count: 0 }));
        data.forEach(entry => {
          hourlyDistribution[entry.hour].volume += entry.traffic_volume;
          hourlyDistribution[entry.hour].count += 1;
        });
        
        let maxVol = 0;
        let peakHour = 0;
        hourlyDistribution.forEach((h, i) => {
          if (h.count > 0 && (h.volume / h.count) > maxVol) {
            maxVol = h.volume / h.count;
            peakHour = i;
          }
        });
        
        reply = `Based on historical data, traffic is usually highest around ${peakHour}:00 with an average volume of ${Math.round(maxVol)} vehicles.`;
      } else {
        reply = "I don't have enough data to determine peak traffic yet.";
      }
    } else if (lowerMsg.match(/average|normal|typical/i)) {
      const data = await TrafficData.find();
      if (data.length > 0) {
        const avg = data.reduce((acc, curr) => acc + curr.traffic_volume, 0) / data.length;
        reply = `The overall average traffic volume is approximately ${Math.round(avg)} vehicles per hour.`;
      }
    } else if (lowerMsg.match(/hello|hi|hey|greetings/i)) {
      reply = "Hello! I am TrafficSense AI. How can I help you with traffic insights today?";
    } else if (lowerMsg.match(/voice|speech|assistant|mic/i)) {
      reply = "You can use my voice assistant by clicking the microphone icon at the bottom right. Try commands like 'show traffic near me' or 'predict traffic in Delhi'!";
    } else if (lowerMsg.match(/history|activity|logs|sessions/i)) {
      reply = "Your search history and login sessions are stored in the 'Activity History' section. You can view, export, or clear your logs there.";
    } else if (lowerMsg.match(/predict|pridict|forecast|future|tomorrow/i)) {
      reply = "To predict traffic, use the 'Predict' page. Our Random Forest engine will analyze your parameters and generate a risk report!";
    }

    res.json({ reply });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Chatbot Error');
  }
});

module.exports = router;
