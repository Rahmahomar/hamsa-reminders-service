import path from "path";
import { fileURLToPath } from "url";
import grpc from "@grpc/grpc-js";
import protoLoader from "@grpc/proto-loader";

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

const client = new protoDescriptor.reminders.ReminderService(
  "localhost:50051",
  grpc.credentials.createInsecure()
);

client.GetReminder(
  {
    id: "90f2a48e-bdb0-4f58-a1aa-0804316b0d89",
  },
  (error: any, reminder: any) => {
    if (error) {
      console.error(error.message);
      return;
    }

    console.log("GetReminder result:", reminder);
  }
);

const stream = client.ListUserReminders({
  userId: "user-1",
  status: "PENDING",
});

stream.on("data", (reminder: any) => {
  console.log("Stream reminder:", reminder);
});

stream.on("end", () => {
  console.log("Stream ended");
});