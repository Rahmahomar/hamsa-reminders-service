import type { z } from "zod";

import {
  createReminderSchema,
  updateReminderSchema,
} from "../reminder.validation.js";

export type CreateReminderBody = z.infer<typeof createReminderSchema>;
export type UpdateReminderBody = z.infer<typeof updateReminderSchema>;

export type CreateReminderInput = CreateReminderBody & {
  userId: string;
};

export type UpdateReminderInput = UpdateReminderBody;

export const reminderStatuses = ["PENDING", "FIRED", "CANCELLED"] as const;
export type ReminderStatus = (typeof reminderStatuses)[number];
