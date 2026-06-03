import type { Reminder } from "@prisma/client";

import type { GrpcReminder } from "./types.js";

export const mapReminder = (reminder: Reminder): GrpcReminder => ({
  id: reminder.id,
  userId: reminder.userId,
  projectId: reminder.projectId,
  title: reminder.title,
  body: reminder.body ?? "",
  fireAt: reminder.fireAt.toISOString(),
  status: reminder.status,
  createdAt: reminder.createdAt.toISOString(),
  updatedAt: reminder.updatedAt.toISOString(),
});
