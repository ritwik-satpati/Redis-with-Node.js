import express from 'express';
import Redis from 'ioredis';

const PORT = process.env.PORT || 3000;
const REDIS_URL = process.env.REDIS_URL || 'redis://localhost:6379';

const app = express();
const redis = new Redis(REDIS_URL);

app.use(express.json());

const createRedisJsonUserKey = (userId) => `user:json:${userId}`;
const createRedisHashUserKey = (userId) => `user:hash:${userId}`;

app.post('/json/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    const { name, mobileNumber, email } = req.body;
    // await redis.del(createRedisJsonUserKey(userId));
    const data = await redis.set(createRedisJsonUserKey(userId), JSON.stringify({ userId, name, mobileNumber, email }));
    res.status(200).json({ success: true, message: 'User profile saved as JSON', data: data });
  } catch (error) {
    console.error('Error saving user profile:', error);
    res.status(500).json({ success: false, message: 'Error saving user profile' });
  }
});

app.get('/json/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    const user = await redis.get(createRedisJsonUserKey(userId));
    // user = JSON.parse(user);
    res.status(200).json({ success: true, message: 'User profile retrieved as JSON', user: user });
  } catch (error) {
    console.error('Error retrieving user profile:', error);
    res.status(500).json({ success: false, message: 'Error retrieving user profile' });
  }
});

app.post('/hash/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    const { name, mobileNumber, email } = req.body;
    // await redis.del(createRedisHashUserKey(userId));
    const data = await redis.hset(createRedisHashUserKey(userId), {
      userId,
      name,
      mobileNumber,
      email
    });
    res.status(200).json({ success: true, message: 'User profile saved as hash', data: data });
  } catch (error) {
    console.error('Error saving user profile as hash:', error);
    res.status(500).json({ success: false, message: 'Error saving user profile as hash' });
  }
});

app.get('/hash/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    // const data = await redis.hget(createRedisHashUserKey(userId)); 
    const user = await redis.hgetall(createRedisHashUserKey(userId));
    res.status(200).json({ success: true, message: 'User profile retrieved as hash', user: user });
  } catch (error) {
    console.error('Error retrieving user profile as hash:', error);
    res.status(500).json({ success: false, message: 'Error retrieving user profile as hash' });
  }
});

app.listen(PORT, () => {
  console.log(`Server is running on port: localhost:${PORT}`);
});