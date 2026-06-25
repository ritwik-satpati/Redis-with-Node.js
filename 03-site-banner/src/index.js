import express from 'express';
import Redis from 'ioredis';

const PORT = process.env.PORT || 3000;
const REDIS_URL = process.env.REDIS_URL || 'redis://localhost:6379';

const app = express();
const redis = new Redis(REDIS_URL);

const RADIS_BANNER_KEY = 'app:banner';

app.post('/banner', async (req, res) => {
  try {
    // # Get the banner link from the request body #
    const banner = req?.body?.banner || 'This is a banner message'
    await redis.set(RADIS_BANNER_KEY, banner);
    res.status(200).json({ success: true, message: 'Banner updated successfully' });
  } catch (error) {
    console.error('Error updating banner:', error);
    res.status(500).json({ success: false, message: 'Failed to update banner' });
  }
});

app.get('/banner', async (req, res) => {
  try {
    const banner = await redis.get(RADIS_BANNER_KEY);
    res.status(200).json({ success: true, banner: banner });
  } catch (error) {
    console.error('Error fetching banner:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch banner' });
  }
});

app.delete('/banner', async (req, res) => {
  try {
    await redis.del(RADIS_BANNER_KEY);
    res.status(200).json({ success: true, message: 'Banner deleted successfully' });
  } catch (error) {
    console.error('Error deleting banner:', error);
    res.status(500).json({ success: false, message: 'Failed to delete banner' });
  }
});

app.get('/banner/exists', async (req, res) => {
  try {
    const exists = await redis.exists(RADIS_BANNER_KEY);
    res.status(200).json({ success: true, exists: Boolean(exists) });
  } catch (error) {
    console.error('Error checking banner existence:', error);
    res.status(500).json({ success: false, message: 'Failed to check banner existence' });
  }
});

app.listen(PORT, () => {
  console.log(`Server is running on port: localhost:${PORT}`);
});