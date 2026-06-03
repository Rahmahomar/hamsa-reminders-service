import { createReminderServiceClient } from "./proto.js";
import type { GrpcReminder } from "./types.js";

const client = createReminderServiceClient("localhost:50051");

const userId = "admin-user-id";
const projectId = "00000000-0000-4000-8000-000000000001";

client.CreateReminder(
  {
    userId,
    projectId,
    title: "gRPC test reminder",
    body: "Created via test client",
    fireAt: new Date(Date.now() + 60 * 60 * 1000).toISOString(),
  },
  (error, reminder: GrpcReminder | null) => {
    if (error || !reminder) {
      console.error("CreateReminder:", error?.message ?? "No reminder");
      return;
    }

    console.log("CreateReminder:", reminder);

    client.GetReminder(
      { id: reminder.id, userId },
      (getError, fetched: GrpcReminder | null) => {
        if (getError || !fetched) {
          console.error("GetReminder:", getError?.message ?? "Not found");
          return;
        }

        console.log("GetReminder:", fetched);
      }
    );
  }
);

const stream = client.ListUserReminders({
  userId,
  status: "PENDING",
});

stream.on("data", (reminder: GrpcReminder) => {
  console.log("Stream reminder:", reminder.id, reminder.title);
});

stream.on("end", () => {
  console.log("Stream ended");
});
