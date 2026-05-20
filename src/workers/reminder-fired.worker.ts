import "dotenv/config";
import { Worker } from "bullmq";
import { connection } from "../queues/connection.js";

new Worker(
  "reminder-fired",
  async (job) => {
    console.log("reminder.fired event received:", job.data);
  },
  { connection }
);

console.log("Reminder fired event worker is running");