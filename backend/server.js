const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
const { MongoMemoryServer } = require('mongodb-memory-server');

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/predict', require('./routes/predict'));
app.use('/api/analytics', require('./routes/analytics'));
app.use('/api/chatbot', require('./routes/chatbot'));
app.use('/api/history', require('./routes/history'));
app.use('/api/routes', require('./routes/routeCalculator'));
app.use('/api/export', require('./routes/export'));
app.use('/api/weather', require('./routes/weather'));

const PORT = process.env.PORT || 5000;

async function connectDB() {
  try {
    console.log('Attempting to connect to external MongoDB...');
    await mongoose.connect(process.env.MONGO_URI, { serverSelectionTimeoutMS: 2000 });
    console.log('✅ External MongoDB Connected');
  } catch (err) {
    console.log('⚠️ External MongoDB failed. Starting In-Memory Fallback Database...');
    const mongoServer = await MongoMemoryServer.create();
    const mongoUri = mongoServer.getUri();
    await mongoose.connect(mongoUri);
    console.log('✅ In-Memory MongoDB Connected Seamlessly!');
    
    // Auto-seed the memory db so the app works immediately
    console.log('Seeding memory database...');
    require('./seed_memory_db.js'); 
  }
  
  app.listen(PORT, () => {
    console.log(`🚀 Backend Server running on port ${PORT}`);
  });
}

connectDB();
