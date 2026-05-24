import type { Request, Response } from "express";

import * as reminderService from "./reminder.service.js";

import {
  createReminderSchema,
  updateReminderSchema,
} from "./reminder.validation.js";

import {
  getRouteParam,
  parseReminderStatus,
} from "./utils/index.js";

export const createReminder = async (
  req: Request,
  res: Response
) => {
  try {
    const validatedData =
      createReminderSchema.parse(req.body);

    const reminder =
      await reminderService.createReminder({
        userId: req.user!.sub.id,
        title: validatedData.title,
        projectId: validatedData.projectId,
        fireAt: validatedData.fireAt,
        ...(validatedData.body !== undefined
          ? { body: validatedData.body }
          : {}),
      });

    return res.status(201).json({
      success: true,
      data: reminder,
      message: "Reminder created successfully",
    });
  } catch (error: any) {
    return res.status(400).json({
      success: false,
      data: null,
      message: error.message,
    });
  }
};

export const getReminders = async (
  req: Request,
  res: Response
) => {
  try {
    const status = parseReminderStatus(req.query.status);

    const search =
      typeof req.query.search === "string" &&
      req.query.search.trim() !== ""
        ? req.query.search
        : undefined;

    const sort =
      req.query.sort === "newest" ||
      req.query.sort === "soonest" ||
      req.query.sort === "latest"
        ? req.query.sort
        : undefined;

    const filters: reminderService.GetRemindersFilters = {};

    if (status !== undefined) {
      filters.status = status;
    }

    if (search !== undefined) {
      filters.search = search;
    }

    if (sort !== undefined) {
      filters.sort = sort;
    }

    const reminders =
      await reminderService.getUserReminders(
        req.user!.sub.id,
        filters
      );

    return res.json({
      success: true,
      data: reminders,
      message: "Reminders fetched successfully",
    });
  } catch (error: any) {
    return res.status(400).json({
      success: false,
      data: null,
      message: error.message,
    });
  }
};

export const getReminder = async (
  req: Request,
  res: Response
) => {
  const id = getRouteParam(req.params, "id");

  if (!id) {
    return res.status(400).json({
      success: false,
      data: null,
      message: "Invalid reminder id",
    });
  }

  const reminder =
    await reminderService.getReminderById(
      id,
      req.user!.sub.id
    );

  if (!reminder) {
    return res.status(404).json({
      success: false,
      data: null,
      message: "Reminder not found",
    });
  }

  return res.json({
    success: true,
    data: reminder,
    message: "Reminder fetched successfully",
  });
};

export const updateReminder = async (
  req: Request,
  res: Response
) => {
  try {
    const id = getRouteParam(req.params, "id");

    if (!id) {
      return res.status(400).json({
        success: false,
        data: null,
        message: "Invalid reminder id",
      });
    }

    const validatedData =
      updateReminderSchema.parse(req.body);

    const existingReminder =
      await reminderService.getReminderById(
        id,
        req.user!.sub.id
      );

    if (!existingReminder) {
      return res.status(404).json({
        success: false,
        data: null,
        message: "Reminder not found",
      });
    }

    if (existingReminder.status !== "PENDING") {
      return res.status(400).json({
        success: false,
        data: null,
        message: "Only pending reminders can be updated",
      });
    }

    const updatedReminder =
      await reminderService.updateReminder(
        id,
        req.user!.sub.id,
        {
          ...(validatedData.title !== undefined
            ? { title: validatedData.title }
            : {}),
          ...(validatedData.body !== undefined
            ? { body: validatedData.body }
            : {}),
          ...(validatedData.fireAt !== undefined
            ? { fireAt: validatedData.fireAt }
            : {}),
        }
      );

    return res.json({
      success: true,
      data: updatedReminder,
      message: "Reminder updated successfully",
    });
  } catch (error: any) {
    return res.status(400).json({
      success: false,
      data: null,
      message: error.message,
    });
  }
};

export const deleteReminder = async (
  req: Request,
  res: Response
) => {
  const id = getRouteParam(req.params, "id");

  if (!id) {
    return res.status(400).json({
      success: false,
      data: null,
      message: "Invalid reminder id",
    });
  }

  const existingReminder =
    await reminderService.getReminderById(
      id,
      req.user!.sub.id
    );

  if (!existingReminder) {
    return res.status(404).json({
      success: false,
      data: null,
      message: "Reminder not found",
    });
  }

  await reminderService.cancelReminder(
    id,
    req.user!.sub.id
  );

  return res.json({
    success: true,
    data: null,
    message: "Reminder cancelled successfully",
  });
};