import { z } from "zod";

export const createReminderSchema = z.object({
  title: z.string().min(1).max(120),

  body: z.string().optional(),

  projectId: z.uuid(),

  fireAt: z.string().datetime(),
});

export const updateReminderSchema = z.object({
  title: z.string().min(1).max(120).optional(),

  body: z.string().optional(),

  fireAt: z.string().datetime().optional(),
});