import type { Server } from "socket.io";

let io: Server | null = null;

export const setSocketServer = (server: Server) => {
  io = server;
};

export const emitReminderFired = (data: unknown) => {
  if (!io) {
    console.log("Socket server not initialized");
    return;
  }

  io.emit("reminder:fired", data);
};