import "dotenv/config";
import grpc from "@grpc/grpc-js";

import { ReminderService } from "./proto.js";
import * as handlers from "./reminder.handlers.js";

const server = new grpc.Server();

server.addService(ReminderService.service, {
  CreateReminder: handlers.createReminder,
  GetReminder: handlers.getReminder,
  ListUserReminders: handlers.listUserReminders,
  UpdateReminder: handlers.updateReminder,
  DeleteReminder: handlers.deleteReminder,
});

const GRPC_PORT = Number(process.env.GRPC_PORT || 50051);

server.bindAsync(
  `0.0.0.0:${GRPC_PORT}`,
  grpc.ServerCredentials.createInsecure(),
  (error, port) => {
    if (error) {
      console.error("Failed to start gRPC server", error);
      return;
    }

    console.log(`gRPC server running on port ${port}`);
  }
);
