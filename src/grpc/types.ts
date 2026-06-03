import type { ServiceError } from "@grpc/grpc-js";

export type GrpcReminder = {
  id: string;
  userId: string;
  projectId: string;
  title: string;
  body: string;
  fireAt: string;
  status: string;
  createdAt: string;
  updatedAt: string;
};

export type CreateReminderRequest = {
  userId: string;
  projectId: string;
  title: string;
  body?: string;
  fireAt: string;
};

export type GetReminderRequest = {
  id: string;
  userId: string;
};

export type ListUserRemindersRequest = {
  userId: string;
  status?: string;
};

export type UpdateReminderRequest = {
  id: string;
  userId: string;
  title?: string;
  body?: string;
  fireAt?: string;
};

export type DeleteReminderRequest = {
  id: string;
  userId: string;
};

export type UnaryCallback<T> = (
  error: ServiceError | null,
  response: T | null
) => void;

export type ReminderServiceClient = {
  CreateReminder: (
    request: CreateReminderRequest,
    callback: UnaryCallback<GrpcReminder>
  ) => void;
  GetReminder: (
    request: GetReminderRequest,
    callback: UnaryCallback<GrpcReminder>
  ) => void;
  ListUserReminders: (
    request: ListUserRemindersRequest
  ) => import("@grpc/grpc-js").ClientReadableStream<GrpcReminder>;
  UpdateReminder: (
    request: UpdateReminderRequest,
    callback: UnaryCallback<GrpcReminder>
  ) => void;
  DeleteReminder: (
    request: DeleteReminderRequest,
    callback: UnaryCallback<GrpcReminder>
  ) => void;
};
