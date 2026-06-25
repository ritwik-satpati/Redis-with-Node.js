import express from 'express';
import Redis from 'ioredis';

const PORT = process.env.PORT || 3000;
const REDIS_URL = process.env.REDIS_URL || 'redis://localhost:6379';

const app = express();
const publisher = new Redis(REDIS_URL);

app.use(express.json());

app.post('/notifications', async (req, res) => {
  try {
    const payload = {
      title: req.body.title || 'Default Title',
      message: req.body.message || 'Default Message',
      timestamp: new Date().toISOString()
    };
    const receiver = await publisher.publish('notifications', JSON.stringify(payload));
    console.log(`Notification published to ${receiver} subscribers.`);
    res.status(200).json({ message: `Notification published to ${receiver} subscribers.`, receiver: receiver, payload: payload });
  } catch (error) {
    console.error('Error publishing notification:', error);
    res.status(500).json({ error: 'Failed to publish notification' });
  }
});

app.listen(PORT, () => {
  console.log(`Server is running on port: localhost:${PORT}`);
});