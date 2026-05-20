import {
  reminderStatuses,
  type ReminderStatus,
} from "../types/index.js";

export function parseReminderStatus(
  value: unknown
): ReminderStatus | undefined {
  if (
    typeof value === "string" &&
    reminderStatuses.includes(value as ReminderStatus)
  ) {
    return value as ReminderStatus;
  }
  return undefined;
}
