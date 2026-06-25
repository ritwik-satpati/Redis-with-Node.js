import express from 'express';
import Redis from 'ioredis';

const PORT = process.env.PORT || 3000;
const REDIS_URL = process.env.REDIS_URL || 'redis://localhost:6379';

const app = express();
const redis = new Redis(REDIS_URL);

app.use(express.json());

const REDIS_QUEUE_KEY = 'email_queue';

app.post('/email/queue', async (req, res) => {
  try {
    const { to, subject, body } = req.body;
    await redis.lpush(REDIS_QUEUE_KEY, JSON.stringify(
      {
        to: to,
        subject: subject || 'No Subject',
        body: body

      }
    ));
    res.status(200).json({ success: true, message: 'Email pushed to queue' });
  } catch (error) {
    console.error('Error pushing email to queue:', error);
    res.status(500).json({ success: false, error: 'Failed to push email to queue' });
  }
});


app.get('/email/queue', async (req, res) => {
  try {
    const queueLength = await redis.llen(REDIS_QUEUE_KEY);
    const emailQueue = await redis.lrange(REDIS_QUEUE_KEY, 0, -1);
    const parsedQueue = emailQueue.map(item => JSON.parse(item));   // Converting each email from string back to JSON object
    res.status(200).json({ success: true, queueLength, emailQueue: parsedQueue });
  } catch (error) {
    console.error('Error retrieving email queue:', error);
    res.status(500).json({ success: false, error: 'Failed to retrieve email queue' });
  }
});

app.post('/email/release', async (req, res) => {
  try {
    const poppedEmail = await redis.rpop(REDIS_QUEUE_KEY);
    if (!poppedEmail) {
      res.status(200).json({ success: true, message: 'No emails in queue to release' });
    }
    const emailData = JSON.parse(poppedEmail);  // Convert the popped email string back to JSON object
    // # Use the emailData for further processing like sending the email using SMTP or 3rd Party APIs #
    res.status(200).json({ success: true, email: emailData });
  } catch (error) {
    console.error('Error releasing email from queue:', error);
    res.status(500).json({ success: false, error: 'Failed to release email from queue' });
  }
});


app.listen(PORT, () => {
  console.log(`Server is running on port: localhost:${PORT}`);
});