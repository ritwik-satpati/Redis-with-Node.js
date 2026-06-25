import express from 'express';
import Redis from 'ioredis';

const PORT = process.env.PORT || 3000;
const REDIS_URL = process.env.REDIS_URL || 'redis://localhost:6379';

const app = express();
const redis = new Redis(REDIS_URL);

app.use(express.json());


// Set exact score
app.post('/leaderboard/:player/:score', async (req, res) => {
  try {
    const { player, score } = req.params;
    await redis.zadd('leaderboard', parseInt(score), player);
    res.status(200).json({ message: 'Score submitted successfully' });
  } catch (error) {
    console.error('Error submitting score:', error);
    res.status(500).json({ error: 'Failed to submit score' });
  }
});

// Increase/decrease existing score
app.put('/leaderboard/:player/:score', async (req, res) => {
  try {
    const { player, score } = req.params;
    await redis.zincrby('leaderboard', parseInt(score), player);
    res.status(200).json({ message: 'Score updated successfully' });
  } catch (error) {
    console.error('Error updating score:', error);
    res.status(500).json({ error: 'Failed to update score' });
  }
});

app.get('/leaderboard', async (req, res) => {
  try {
    const leaderboard = await redis.zrevrange('leaderboard', 0, -1, 'WITHSCORES');  // Get all players and scores in descending order
    // const leaderboard = await redis.zrevrange('leaderboard', 0, 9, 'WITHSCORES');    // Get top 10
    res.status(200).json({ leaderboard });
  } catch (error) {
    console.error('Error fetching leaderboard:', error);
    res.status(500).json({ error: 'Failed to fetch leaderboard' });
  }
});

app.get('/leaderboard/:player/score', async (req, res) => {
  try {
    const { player } = req.params;
    const score = await redis.zscore('leaderboard', player);
    if (score === null) {
      res.status(404).json({ error: 'Player not found' });
    } else {
      res.status(200).json({ player, score });
    }
  } catch (error) {
    console.error('Error fetching player score:', error);
    res.status(500).json({ error: 'Failed to fetch player score' });
  }
});

app.get('/leaderboard/:player/rank', async (req, res) => {
  try {
    const { player } = req.params;
    const rank = await redis.zrevrank('leaderboard', player);    // Get 0-based rank
    // const rank = await redis.zrank('leaderboard', player);    // In Asending Order
    if (rank === null) {
      res.status(404).json({ error: 'Player not found' });
    } else {
      res.status(200).json({ player, rank: rank + 1 }); // Convert 0-based to 1-based rank
    }
  } catch (error) {
    console.error('Error fetching player rank:', error);
    res.status(500).json({ error: 'Failed to fetch player rank' });
  }
});

app.listen(PORT, () => {
  console.log(`Server is running on port: localhost:${PORT}`);
});