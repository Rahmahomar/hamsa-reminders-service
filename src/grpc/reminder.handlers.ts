import grpc from "@grpc/grpc-js";
import type {
  ServerUnaryCall,
  ServerWritableStream,
} from "@grpc/grpc-js";

import * as reminderService from "../modules/reminders/reminder.service.js";
import {
  createReminderSchema,
  updateReminderSchema,
} from "../modules/reminders/reminder.validation.js";
import {
  type GrpcCallback,
  grpcError,
  parseReminderStatus,
  streamError,
} from "./grpc.utils.js";
import { mapReminder } from "./reminder.mapper.js";
import type {
  CreateReminderRequest,
  DeleteReminderRequest,
  GetReminderRequest,
  GrpcReminder,
  ListUserRemindersRequest,
  UpdateReminderRequest,
} from "./types.js";

export const createReminder = async (
  call: ServerUnaryCall<CreateReminderRequest, GrpcReminder>,
  callback: GrpcCallback<GrpcReminder>
) => {
  try {
    const validated = createReminderSchema.parse({
      title: call.request.title,
      projectId: call.request.projectId,
      fireAt: call.request.fireAt,
      ...(call.request.body ? { body: call.request.body } : {}),
    });

    if (!call.request.userId) {
      return callback(
        grpcError(grpc.status.INVALID_ARGUMENT, "userId is required"),
        null
      );
    }

    const reminder = await reminderService.createReminder({
      userId: call.request.userId,
      title: validated.title,
      projectId: validated.projectId,
      fireAt: validated.fireAt,
      ...(validated.body !== undefined ? { body: validated.body } : {}),
    });

    return callback(null, mapReminder(reminder));
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Invalid request";

    return callback(
      grpcError(grpc.status.INVALID_ARGUMENT, message),
      null
    );
  }
};

export const getReminder = async (
  call: ServerUnaryCall<GetReminderRequest, GrpcReminder>,
  callback: GrpcCallback<GrpcReminder>
) => {
  try {
    if (!call.request.id || !call.request.userId) {
      return callback(
        grpcError(
          grpc.status.INVALID_ARGUMENT,
          "id and userId are required"
        ),
        null
      );
    }

    const reminder = await reminderService.getReminderById(
      call.request.id,
      call.request.userId
    );

    if (!reminder) {
      return callback(
        grpcError(grpc.status.NOT_FOUND, "Reminder not found"),
        null
      );
    }

    return callback(null, mapReminder(reminder));
  } catch {
    return callback(
      grpcError(grpc.status.INTERNAL, "Internal server error"),
      null
    );
  }
};

export const listUserReminders = async (
  call: ServerWritableStream<ListUserRemindersRequest, GrpcReminder>
) => {
  try {
    if (!call.request.userId) {
      call.destroy(
        streamError(
          grpc.status.INVALID_ARGUMENT,
          "userId is required"
        )
      );
      return;
    }

    const status = parseReminderStatus(call.request.status);

    const reminders = await reminderService.getUserReminders(
      call.request.userId,
      status !== undefined ? { status } : {}
    );

    for (const reminder of reminders) {
      call.write(mapReminder(reminder));
    }

    call.end();
  } catch {
    call.destroy(
      streamError(grpc.status.INTERNAL, "Internal server error")
    );
  }
};

export const updateReminder = async (
  call: ServerUnaryCall<UpdateReminderRequest, GrpcReminder>,
  callback: GrpcCallback<GrpcReminder>
) => {
  try {
    if (!call.request.id || !call.request.userId) {
      return callback(
        grpcError(
          grpc.status.INVALID_ARGUMENT,
          "id and userId are required"
        ),
        null
      );
    }

    const validated = updateReminderSchema.parse({
      ...(call.request.title !== undefined
        ? { title: call.request.title }
        : {}),
      ...(call.request.body !== undefined
        ? { body: call.request.body }
        : {}),
      ...(call.request.fireAt !== undefined
        ? { fireAt: call.request.fireAt }
        : {}),
    });

    const existingReminder = await reminderService.getReminderById(
      call.request.id,
      call.request.userId
    );

    if (!existingReminder) {
      return callback(
        grpcError(grpc.status.NOT_FOUND, "Reminder not found"),
        null
      );
    }

    if (existingReminder.status !== "PENDING") {
      return callback(
        grpcError(
          grpc.status.FAILED_PRECONDITION,
          "Only pending reminders can be updated"
        ),
        null
      );
    }

    const updatedReminder = await reminderService.updateReminder(
      call.request.id,
      call.request.userId,
      {
        ...(validated.title !== undefined
          ? { title: validated.title }
          : {}),
        ...(validated.body !== undefined
          ? { body: validated.body }
          : {}),
        ...(validated.fireAt !== undefined
          ? { fireAt: validated.fireAt }
          : {}),
      }
    );

    return callback(null, mapReminder(updatedReminder));
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Invalid request";

    return callback(
      grpcError(grpc.status.INVALID_ARGUMENT, message),
      null
    );
  }
};

export const deleteReminder = async (
  call: ServerUnaryCall<DeleteReminderRequest, GrpcReminder>,
  callback: GrpcCallback<GrpcReminder>
) => {
  try {
    if (!call.request.id || !call.request.userId) {
      return callback(
        grpcError(
          grpc.status.INVALID_ARGUMENT,
          "id and userId are required"
        ),
        null
      );
    }

    const existingReminder = await reminderService.getReminderById(
      call.request.id,
      call.request.userId
    );

    if (!existingReminder) {
      return callback(
        grpcError(grpc.status.NOT_FOUND, "Reminder not found"),
        null
      );
    }

    const cancelledReminder = await reminderService.cancelReminder(
      call.request.id,
      call.request.userId
    );

    return callback(null, mapReminder(cancelledReminder));
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Invalid request";

    return callback(
      grpcError(grpc.status.INVALID_ARGUMENT, message),
      null
    );
  }
};
