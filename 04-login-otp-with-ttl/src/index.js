import express from 'express';
import Redis from 'ioredis';

const PORT = process.env.PORT || 3000;
const REDIS_URL = process.env.REDIS_URL || 'redis://localhost:6379';

const app = express();
const redis = new Redis(REDIS_URL);

app.use(express.json());

function generateRedisKey(mobileNumber) {
  return `otp:${mobileNumber}`;
}

app.post('/otp', async (req, res) => {
  try {
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    // await redis.set(generateRedisKey(req.body.mobileNumber), otp); 
    await redis.set(generateRedisKey(req.body.mobileNumber), otp, 'EX', 30);  // Set OTP with a TTL of 30 seconds. In production, consider a longer TTL like 5 minutes (300 seconds).
    // # Send otp using 3rd party like Twilio #
    res.status(200).json({ success: true, message: 'OTP sent successfully', otp: otp });  // Remove otp from response in production 
  } catch (error) {
    console.error('Error generating OTP:', error);
    res.status(500).json({ success: false, message: 'Failed to generate OTP' });
  }
});

app.post('/otp/verify', async (req, res) => {
  try {
    const { mobileNumber, otp } = req.body;
    const storedOtp = await redis.get(generateRedisKey(mobileNumber));
    if (!storedOtp) {
      res.status(404).json({ success: false, message: 'OTP not found or expired' });
      return;
    }
    if (storedOtp !== otp) {
      res.status(400).json({ success: false, message: 'Invalid OTP' });
      return;
    }
    await redis.del(generateRedisKey(mobileNumber));
    // # Proceed with login or registration logic #
    res.status(200).json({ success: true, message: 'OTP verified successfully' });
  } catch (error) {
    console.error('Error verifying OTP:', error);
    res.status(500).json({ success: false, message: 'Failed to verify OTP' });
  }
});
/* In a real application :
mobileNumber: "1234567890",
otp: "123456",
attempt: 1,
maxAttempts: 3,
createdAt: "2024-06-01T12:00:00Z",
lastAttemptAt: "2024-06-01T12:00:00Z"
*/

app.delete('/otp', async (req, res) => {
  try {
    const { mobileNumber } = req.body;
    await redis.del(generateRedisKey(mobileNumber));
    res.status(200).json({ success: true, message: 'OTP deleted successfully' });
  } catch (error) {
    console.error('Error deleting OTP:', error);
    res.status(500).json({ success: false, message: 'Failed to delete OTP' });
  }
});

app.get('/otp/ttl', async (req, res) => {
  try {
    const { mobileNumber } = req.body;
    const ttl = await redis.ttl(generateRedisKey(mobileNumber));
    if (ttl === -2) {
      res.status(404).json({ success: false, message: 'OTP not found', ttl: ttl });
    } else if (ttl === -1) {
      res.status(200).json({ success: true, message: 'OTP exists but has no TTL', ttl: ttl });
    } else {
      res.status(200).json({ success: true, message: 'OTP exists with TTL', ttl: ttl });
    }
  } catch (error) {
    console.error('Error checking OTP TTL:', error);
    res.status(500).json({ success: false, message: 'Failed to check OTP TTL' });
  }
});

app.listen(PORT, () => {
  console.log(`Server is running on port: localhost:${PORT}`);
});