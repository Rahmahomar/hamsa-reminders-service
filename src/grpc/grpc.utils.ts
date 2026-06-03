import grpc from "@grpc/grpc-js";
import type { sendUnaryData } from "@grpc/grpc-js";

import type { ReminderStatus } from "../modules/reminders/types/index.js";

export type GrpcCallback<T> = sendUnaryData<T>;

export const grpcError = (code: grpc.status, message: string) => ({
  code,
  message,
});

export const streamError = (code: grpc.status, message: string) => {
  const error = new Error(message) as grpc.ServiceError;
  error.code = code;
  return error;
};

export const parseReminderStatus = (
  value: string | undefined
): ReminderStatus | undefined => {
  if (
    value === "PENDING" ||
    value === "FIRED" ||
    value === "CANCELLED"
  ) {
    return value;
  }

  return undefined;
};
