import "dotenv/config";
import { Server } from "socket.io";
import http from "http";
import express from "express";

const app = express();
const server = http.createServer(app);

const allowedOrigins = [
  process.env.CLIENT_URL,
  "http://localhost:5173",
].filter(Boolean);

const io = new Server(server, {
  cors: {
    origin: allowedOrigins,
    credentials: true,
  },
});

const userSocketMap = {};

export function getReceiverSocketId(userId) {
  return userSocketMap[String(userId)];
}

io.on("connection", (socket) => {
  const userId = socket.handshake.query.userId
    ? String(socket.handshake.query.userId)
    : null;

  if (userId) {
    userSocketMap[userId] = socket.id;
  }

  io.emit(
    "getOnlineUsers",
    Object.keys(userSocketMap),
  );

  // Real-time typing indicator.
  socket.on(
    "typing",
    ({ receiverId, isTyping } = {}) => {
      if (!userId || !receiverId) return;

      const receiverSocketId =
        getReceiverSocketId(String(receiverId));

      if (!receiverSocketId) return;

      io.to(receiverSocketId).emit("typing", {
        senderId: userId,
        isTyping: Boolean(isTyping),
      });
    },
  );

  socket.on("disconnect", () => {
    if (userId) {
      delete userSocketMap[userId];
    }

    io.emit(
      "getOnlineUsers",
      Object.keys(userSocketMap),
    );
  });
});

export { io, server, app };
