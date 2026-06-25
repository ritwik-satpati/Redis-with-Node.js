import express from 'express';
import Redis from 'ioredis';

const PORT = process.env.PORT || 3000;
const REDIS_URL = process.env.REDIS_URL || 'redis://localhost:6379';

const app = express();
const redis = new Redis(REDIS_URL);

app.use(express.json());  

function getRedisKey(userId) {
  const dataTimeStamp = new Date().toISOString();
  return `user:${userId}:hit:${dataTimeStamp}`;
}

async function setUserRateLimiting(userId, seconds = 60) {
  const user = await redis.set(getRedisKey(userId), '1', 'EX', seconds);
  return;
}

async function isUserReachedLimit(userId, limit = 10) {
  const allKeys = await redis.keys(`user:${userId}:hit:*`);
  if (allKeys.length <= limit) {
    return false;
  }
  return true;
}

async function getUserReachedLimitCount(userId, limit = 10) {
  const allKeys = await redis.keys(`user:${userId}:hit:*`);
  return allKeys.length;
}

async function clearUserRateLimiting(userId) {
  const allKeys = await redis.keys(`user:${userId}:hit:*`);
  if (allKeys.length > 0) {
    await redis.del(...allKeys);
  }
}

app.get('/user/:userId', async (req, res) => {
  try {
    const userId = req.params.userId;
    if (!userId) {
      return res.status(400).json({ success: false, error: 'Bad Request: userId is required' });
    }
    if (await isUserReachedLimit(userId)) {
      return res.status(429).json({ success: false, error: 'Too Many Requests' });
    }
    await setUserRateLimiting(userId);
    res.status(200).json({ success: true, message: `Hello, ${userId} welcome to Redis!` });
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ success:false, error: 'Internal Server Error' });
  }
});

app.get('/user/:userId/limit', async (req, res) => {
  try {
    const userId = req.params.userId;
    const limitCount = await getUserReachedLimitCount(userId);
    res.status(200).json({ success: true, userId: userId, limitCount: limitCount });
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ success: false, error: 'Internal Server Error' });
  }
});

app.delete('/user/:userId/limit', async (req, res) => {
  try {
    const userId = req.params.userId;
    if (!userId) {
      return res.status(400).json({ success: false, error: 'Bad Request: userId is required' });
    }
    await clearUserRateLimiting(userId);
    res.status(200).json({ success: true, message: `Rate limit cleared for user: ${userId}` });
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ success: false, error: 'Internal Server Error' });
  }
});

app.listen(PORT, () => {
  console.log(`Server is running on port: localhost:${PORT}`);
});