import "dotenv/config";
import { Worker } from "bullmq";

import prisma from "../lib/prisma.js";
import { connection } from "../queues/connection.js";
import { reminderFiredQueue } from "../queues/reminder.queue.js";

new Worker(
  "reminder-scheduler",
  async (job) => {
    const { reminderId } = job.data as { reminderId: string };

    const reminder = await prisma.reminder.findUnique({
      where: {
        id: reminderId,
      },
    });

    if (!reminder || reminder.status !== "PENDING") {
      return;
    }

    const updatedReminder = await prisma.reminder.update({
      where: {
        id: reminderId,
      },
      data: {
        status: "FIRED",
      },
    });

    const firedEvent = {
      reminderId: updatedReminder.id,
      userId: updatedReminder.userId,
      projectId: updatedReminder.projectId,
      title: updatedReminder.title,
      body: updatedReminder.body,
      fireAt: updatedReminder.fireAt.toISOString(),
      firedAt: new Date().toISOString(),
    };

    await reminderFiredQueue.add("reminder.fired", firedEvent);

    await connection.publish(
      "reminder:fired",
      JSON.stringify(firedEvent)
    );

    console.log("Reminder fired:", updatedReminder.id);
  },
  {
    connection,
  }
);

console.log("Reminder worker is running");