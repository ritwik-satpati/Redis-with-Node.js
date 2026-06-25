import { Worker } from "bullmq";
import { connection } from "./queue.js";

const emailWorker = new Worker(
    'emails',
    async (job) => {
        console.log(`Processing email job: ${job.id}, ${job.name}, ${JSON.stringify(job.data)}`);
        await new Promise((resolve) => setTimeout(resolve, 2000)); // # Simulate email sending delay. In real application, you would integrate with an email service here. #
        console.log(`Email job completed: ${job.id}, ${job.name}, ${JSON.stringify(job.data)}`); // Simulate email sent successfully. In real application, handle success or failure based on the email service response.
    },
    { connection }
);

emailWorker.on('completed', (job) => {
    console.log(`Email job completed: ${job.id}, ${job.name}, ${JSON.stringify(job.data)}`);
});

emailWorker.on('failed', (job, err) => {
    console.error(`Email job failed: ${job.id}, ${job.name}, ${JSON.stringify(job.data)}, error: ${err}`);
});