import path from "path";
import { fileURLToPath } from "url";
import grpc from "@grpc/grpc-js";
import protoLoader from "@grpc/proto-loader";

import type { ReminderServiceClient } from "./types.js";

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

type RemindersPackage = {
  ReminderService: grpc.ServiceClientConstructor;
};

const protoDescriptor = grpc.loadPackageDefinition(
  packageDefinition
) as grpc.GrpcObject & {
  reminders: RemindersPackage;
};

const remindersPackage = protoDescriptor.reminders;

if (!remindersPackage?.ReminderService) {
  throw new Error("ReminderService was not found in proto descriptor");
}

export const ReminderService = remindersPackage.ReminderService;

export const createReminderServiceClient = (
  address: string,
  credentials = grpc.credentials.createInsecure()
): ReminderServiceClient =>
  new ReminderService(
    address,
    credentials
  ) as unknown as ReminderServiceClient;
