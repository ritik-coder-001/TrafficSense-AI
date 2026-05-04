const mongoose = require('mongoose');
const dotenv = require('dotenv');
const TrafficData = require('./models/TrafficData');
const AccidentData = require('./models/AccidentData');

dotenv.config();

mongoose.connect(process.env.MONGO_URI).then(() => console.log('MongoDB Connected for Seeding'))
  .catch(err => console.log(err));

const seedData = async () => {
  try {
    await TrafficData.deleteMany();
    await AccidentData.deleteMany();
    console.log('Old data cleared');

    const locations = ['Downtown Metro', 'Highway 94 West', 'North Interstate', 'South Bridge'];
    const weatherTypes = ['Clear', 'Clouds', 'Rain', 'Snow', 'Mist'];
    
    const trafficEntries = [];
    const accidentEntries = [];
    
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - 90); // Last 90 days

    for (let i = 0; i < 90; i++) {
      const currentDate = new Date(startDate);
      currentDate.setDate(startDate.getDate() + i);
      
      const isWeekend = currentDate.getDay() === 0 || currentDate.getDay() === 6;
      
      for (let hour = 0; hour < 24; hour++) {
        const loc = locations[Math.floor(Math.random() * locations.length)];
        const weather = weatherTypes[Math.floor(Math.random() * weatherTypes.length)];
        const temp = 273 + Math.floor(Math.random() * 30); // 0 to 30 C in Kelvin

        // Generate realistic volume
        let baseVolume = isWeekend ? 1500 : 3000;
        if (hour >= 7 && hour <= 9) baseVolume += 2500; // Morning rush
        if (hour >= 16 && hour <= 18) baseVolume += 3000; // Evening rush
        if (hour >= 0 && hour <= 5) baseVolume = 500; // Night
        
        if (weather === 'Rain' || weather === 'Snow') baseVolume *= 0.8;

        const volume = Math.floor(baseVolume + (Math.random() * 500 - 250));
        let category = 'Low';
        if (volume > 4000) category = 'High';
        else if (volume > 2000) category = 'Medium';

        const entryDate = new Date(currentDate);
        entryDate.setHours(hour);

        trafficEntries.push({
          date_time: entryDate,
          hour,
          day_of_week: entryDate.getDay(),
          month: entryDate.getMonth() + 1,
          is_holiday: false,
          weather_main: weather,
          temp,
          location: loc,
          traffic_volume: volume,
          traffic_category: category
        });

        // Occasional accidents (higher chance in bad weather or high traffic)
        if (Math.random() < 0.01 || (weather === 'Snow' && Math.random() < 0.05)) {
          const severities = ['Minor', 'Moderate', 'Severe'];
          accidentEntries.push({
            date: entryDate,
            location: loc,
            severity: severities[Math.floor(Math.random() * severities.length)],
            description: `Accident reported during ${weather} conditions.`,
            weather_condition: weather
          });
        }
      }
    }

    await TrafficData.insertMany(trafficEntries);
    console.log(`Seeded ${trafficEntries.length} traffic records`);
    
    await AccidentData.insertMany(accidentEntries);
    console.log(`Seeded ${accidentEntries.length} accident records`);

    process.exit();
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
};

seedData();
