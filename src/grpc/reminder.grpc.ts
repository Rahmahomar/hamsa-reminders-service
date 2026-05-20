import "dotenv/config";
import path from "path";
import { fileURLToPath } from "url";
import grpc from "@grpc/grpc-js";
import protoLoader from "@grpc/proto-loader";

import prisma from "../lib/prisma.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PROTO_PATH = path.resolve(
  __dirname,
  "../../proto/reminder.proto"
);

const packageDefinition = protoLoader.loadSync(PROTO_PATH, {
  keepCase: false,
  longs: String,
  enums: String,
  defaults: true,
  oneofs: true,
});

const protoDescriptor = grpc.loadPackageDefinition(
  packageDefinition
) as any;

const remindersPackage = protoDescriptor.reminders;

if (!remindersPackage?.ReminderService) {
  console.log("Loaded proto descriptor:", JSON.stringify(protoDescriptor, null, 2));
  throw new Error("ReminderService was not found in proto descriptor");
}

const mapReminder = (reminder: any) => ({
  id: reminder.id,
  userId: reminder.userId,
  projectId: reminder.projectId,
  title: reminder.title,
  body: reminder.body || "",
  fireAt: reminder.fireAt.toISOString(),
  status: reminder.status,
  createdAt: reminder.createdAt.toISOString(),
  updatedAt: reminder.updatedAt.toISOString(),
});

const getReminder = async (call: any, callback: any) => {
  try {
    const reminder = await prisma.reminder.findUnique({
      where: {
        id: call.request.id,
      },
    });

    if (!reminder) {
      return callback({
        code: grpc.status.NOT_FOUND,
        message: "Reminder not found",
      });
    }

    return callback(null, mapReminder(reminder));
  } catch {
    return callback({
      code: grpc.status.INTERNAL,
      message: "Internal server error",
    });
  }
};

const listUserReminders = async (call: any) => {
  try {
    const { userId, status } = call.request;

    const reminders = await prisma.reminder.findMany({
      where: {
        userId,
        ...(status ? { status } : {}),
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    reminders.forEach((reminder) => {
      call.write(mapReminder(reminder));
    });

    call.end();
  } catch {
    call.destroy();
  }
};

const server = new grpc.Server();

server.addService(remindersPackage.ReminderService.service, {
  GetReminder: getReminder,
  ListUserReminders: listUserReminders,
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