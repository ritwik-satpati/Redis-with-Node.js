import express from 'express';
// import Redis from 'ioredis';

const PORT = process.env.PORT || 3000;
// const REDIS_URL = process.env.REDIS_URL || 'redis://localhost:6379';

const app = express();
// const redis = new Redis(REDIS_URL);

app.get('/', async (req, res) => {
  res.send('Hello, Redis!');
});

app.listen(PORT, () => {
  console.log(`Server is running on port: localhost:${PORT}`);
});