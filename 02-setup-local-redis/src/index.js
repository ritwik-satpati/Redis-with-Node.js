import express from 'express';
import Redis from 'ioredis';
import mongoose from 'mongoose';

const PORT = process.env.PORT || 3000;
const REDIS_URL = process.env.REDIS_URL || 'redis://localhost:6379';
const MONGO_URL = process.env.MONGO_URL || 'mongodb://localhost:27017/redis-db';

const app = express();

const redis = new Redis(REDIS_URL);

app.get('/redis', async (req, res) => {
  try {
    const reply = await redis.ping();
    res.send({ redis: reply });
  } catch (error) {
    console.error('Error pinging Redis:', error);
    res.status(500).send('Error connecting to Redis');
  }
});

app.get('/mongo', async (req, res) => {
  try {
    if (mongoose.connection.readyState === 0) {
      await mongoose.connect(MONGO_URL, {
        useNewUrlParser: true,
        useUnifiedTopology: true,
      });
    }
    res.send({ mongo: 'connected', database: mongoose.connection.name });
  } catch (error) {
    console.error('Error connecting to MongoDB:', error);
    res.status(500).send('Error connecting to MongoDB');
  }
});

app.listen(PORT, () => {
  console.log(`Server is running on port: localhost:${PORT}`);
});