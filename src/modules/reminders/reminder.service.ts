import prisma from "../../lib/prisma.js";

import {
  scheduleReminderJob,
  cancelReminderJob,
} from "../../queues/reminder.queue.js";

import type {
  CreateReminderInput,
  ReminderStatus,
  UpdateReminderInput,
} from "./types/index.js";

export type ReminderSort =
  | "newest"
  | "soonest"
  | "latest";

export type GetRemindersFilters = {
  status?: ReminderStatus;
  search?: string;
  sort?: ReminderSort;
};

export const createReminder = async (
  data: CreateReminderInput
) => {
  const createData: {
    userId: string;
    title: string;
    projectId: string;
    fireAt: Date;
    body?: string;
  } = {
    userId: data.userId,
    title: data.title,
    projectId: data.projectId,
    fireAt: new Date(data.fireAt),
  };

  if (data.body !== undefined) {
    createData.body = data.body;
  }

  const reminder = await prisma.reminder.create({
    data: createData,
  });

  await scheduleReminderJob(reminder.id, reminder.fireAt);

  return reminder;
};

export const getUserReminders = async (
  userId: string,
  filters: GetRemindersFilters = {}
) => {
  const where: any = {
    userId,
  };

  if (filters.status !== undefined) {
    where.status = filters.status;
  }

  if (
    filters.search !== undefined &&
    filters.search.trim() !== ""
  ) {
    where.OR = [
      {
        title: {
          contains: filters.search.trim(),
          mode: "insensitive",
        },
      },
      {
        body: {
          contains: filters.search.trim(),
          mode: "insensitive",
        },
      },
    ];
  }

  let orderBy: any = {
    createdAt: "desc",
  };

  if (filters.sort === "soonest") {
    orderBy = {
      fireAt: "asc",
    };
  }

  if (filters.sort === "latest") {
    orderBy = {
      fireAt: "desc",
    };
  }

  return prisma.reminder.findMany({
    where,
    orderBy,
  });
};

export const getReminderById = async (
  id: string,
  userId: string
) => {
  return prisma.reminder.findFirst({
    where: {
      id,
      userId,
    },
  });
};

export const updateReminder = async (
  id: string,
  userId: string,
  data: UpdateReminderInput
) => {
  const existingReminder =
    await prisma.reminder.findFirst({
      where: {
        id,
        userId,
      },
    });

  if (!existingReminder) {
    throw new Error("Reminder not found");
  }

  const updateData: {
    title?: string;
    body?: string;
    fireAt?: Date;
  } = {};

  if (data.title !== undefined) {
    updateData.title = data.title;
  }

  if (data.body !== undefined) {
    updateData.body = data.body;
  }

  if (data.fireAt !== undefined) {
    updateData.fireAt = new Date(data.fireAt);
  }

  const updatedReminder =
    await prisma.reminder.update({
      where: {
        id,
      },
      data: updateData,
    });

  if (data.fireAt !== undefined) {
    await cancelReminderJob(id);
    await scheduleReminderJob(
      updatedReminder.id,
      updatedReminder.fireAt
    );
  }

  return updatedReminder;
};

export const cancelReminder = async (
  id: string,
  userId: string
) => {
  const existingReminder =
    await prisma.reminder.findFirst({
      where: {
        id,
        userId,
      },
    });

  if (!existingReminder) {
    throw new Error("Reminder not found");
  }

  await cancelReminderJob(id);

  return prisma.reminder.update({
    where: {
      id,
    },
    data: {
      status: "CANCELLED",
    },
  });
};