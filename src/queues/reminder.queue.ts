import { Queue } from "bullmq";
import { connection } from "./connection.js";

export const reminderQueue = new Queue("reminder-scheduler", {
  connection,
});

export const reminderFiredQueue = new Queue("reminder-fired", {
  connection,
});

export const scheduleReminderJob = async (
  reminderId: string,
  fireAt: Date
) => {
  const delay = fireAt.getTime() - Date.now();

  return reminderQueue.add(
    "fire-reminder",
    { reminderId },
    {
      delay: Math.max(delay, 0),
      jobId: reminderId,
      removeOnComplete: true,
      removeOnFail: false,
    }
  );
};

export const cancelReminderJob = async (reminderId: string) => {
  const job = await reminderQueue.getJob(reminderId);

  if (job) {
    await job.remove();
  }
};