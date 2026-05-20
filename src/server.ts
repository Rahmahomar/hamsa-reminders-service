import "dotenv/config";
import http from "http";
import { Server } from "socket.io";

import app from "./app.js";
import { setSocketServer, emitReminderFired } from "./socket/socket.js";
import { connection } from "./queues/connection.js";

const PORT = process.env.PORT || 3000;

const httpServer = http.createServer(app);

const io = new Server(httpServer, {
  cors: {
    origin: "http://localhost:5173",
  },
});

setSocketServer(io);

io.on("connection", (socket) => {
  console.log("Frontend connected:", socket.id);
});

const subscriber = connection.duplicate();

subscriber.subscribe("reminder:fired", (error) => {
  if (error) {
    console.error("Failed to subscribe to reminder:fired", error);
    return;
  }

  console.log("Subscribed to reminder:fired Redis channel");
});

subscriber.on("message", (channel, message) => {
  if (channel !== "reminder:fired") return;

  const event = JSON.parse(message);

  emitReminderFired(event);
});

httpServer.listen(PORT, () => {
  console.log(`hamsa-reminders-service running on port ${PORT}`);
});