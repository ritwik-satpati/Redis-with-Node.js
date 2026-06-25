import express from 'express';
import { emailQueue } from './queue.js';

const PORT = process.env.PORT || 3000;

const app = express();

app.use(express.json());

app.post('/email/welcome', async (req, res) => {
    try {
        const { to, name } = req.body;
        const subject = "Welcome to our App";
        const body = `Hi ${name}, welcome to our app! We're glad to have you on board.`;
        const job = await emailQueue.add(
            'send-welcome-email',               // Job Name
            {                                   // Job Data
                to: to,
                name: name,
                subject: subject,
                body: body
            },
            {                                   // Job Configuaration
                attempts: 3,
                backoff: {
                    type: 'exponential',
                    delay: 5000, // 5 seconds
                },
            }
        );
        res.status(200).send(`Welcome Email job added to queue with ID: ${job.id}`);
    } catch (error) {
        console.error('Error adding email job to queue:', error);
        res.status(500).send('Error adding email job to queue');
    }
});

app.listen(PORT, () => {
    console.log(`Server is running on port: localhost:${PORT}`);
});