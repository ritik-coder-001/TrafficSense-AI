const express = require('express');
const router = express.Router();
const axios = require('axios');
const auth = require('../middleware/auth');

// @route   POST api/routes/calculate
// @desc    Calculate realistic route using OSRM and simulated traffic
router.post('/calculate', auth, async (req, res) => {
  try {
    const { origin, destination, preferences = ['driving', 'cycling', 'walking'] } = req.body;
    
    if (!origin || !destination) {
      return res.status(400).json({ message: 'Origin and destination are required' });
    }

    const modePromises = preferences.map(async (mode) => {
      const osrmUrl = `http://router.project-osrm.org/route/v1/${mode}/${origin.lon},${origin.lat};${destination.lon},${destination.lat}?overview=full&geometries=geojson`;
      try {
        const response = await axios.get(osrmUrl);
        if (response.data.code === 'Ok' && response.data.routes.length > 0) {
          const route = response.data.routes[0];
          const distanceMiles = (route.distance * 0.000621371).toFixed(1);
          const baseTimeMin = Math.round(route.duration / 60);
          
          let trafficDelay = 0;
          if (mode === 'driving') {
            trafficDelay = Math.floor(Math.random() * (baseTimeMin * 0.3));
          } else if (mode === 'cycling') {
            trafficDelay = Math.floor(Math.random() * (baseTimeMin * 0.05));
          }

          return {
            mode: mode.charAt(0).toUpperCase() + mode.slice(1),
            baseTime: baseTimeMin,
            trafficDelay,
            totalTime: baseTimeMin + trafficDelay,
            distance: distanceMiles,
            geometry: route.geometry
          };
        }
      } catch (e) {
        return null;
      }
    });

    const results = (await Promise.all(modePromises)).filter(r => r !== null);

    if (results.length === 0) {
      return res.status(404).json({ message: "No routes found." });
    }

    // Determine the "Best Route" based on least time
    const sorted = [...results].sort((a, b) => a.totalTime - b.totalTime);
    const bestRoute = sorted[0];

    // Create a mode lookup for comparison
    const allModes = {
      driving: results.find(r => r.mode === 'Driving') || { time: '--' },
      cycling: results.find(r => r.mode === 'Cycling') || { time: '--' },
      walking: results.find(r => r.mode === 'Walking') || { time: '--' }
    };

    // AI Insights (Simulated)
    let insights = "Fastest route selected based on current traffic density.";
    if (bestRoute.mode === 'Driving' && bestRoute.trafficDelay > 10) {
      insights = "Despite heavy traffic, driving remains the fastest option due to the distance. Exercise caution.";
    } else if (bestRoute.mode === 'Cycling') {
      insights = "Cycling is highly efficient right now as it bypasses major road congestion on the main artery.";
    } else if (bestRoute.mode === 'Walking') {
      insights = "For this short distance, walking is the most reliable way to avoid all traffic unpredictable delays.";
    }

    res.json({ 
      bestRoute,
      allModes: {
        driving: { time: allModes.driving.totalTime || '--' },
        cycling: { time: allModes.cycling.totalTime || '--' },
        walking: { time: allModes.walking.totalTime || '--' }
      },
      insights
    });

  } catch (err) {
    console.error(err.message);
    res.status(500).json({ message: 'Routing calculation failed.' });
  }
});

module.exports = router;
