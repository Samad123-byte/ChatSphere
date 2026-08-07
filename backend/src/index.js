import "dotenv/config";
import express from "express";
import cookieParser from "cookie-parser";
import cors from "cors";

import authRoutes from "./routes/auth.route.js";
import messageRoutes from "./routes/message.route.js";
import { connectDB } from "./lib/db.js";
import { app, server } from "./lib/socket.js";

const allowedOrigins = [
  process.env.CLIENT_URL,
  "http://localhost:5173",
].filter(Boolean);

app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ limit: "10mb", extended: true }));
app.use(cookieParser());

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }

      return callback(new Error(`CORS blocked origin: ${origin}`));
    },
    credentials: true,
  }),
);

app.get("/", (_req, res) => {
  res.status(200).json({
    success: true,
    message: "ChatSphere API is running",
  });
});

app.get("/api/health", (_req, res) => {
  res.status(200).json({
    success: true,
    message: "ChatSphere API is healthy",
  });
});

app.use("/api/auth", authRoutes);
app.use("/api/messages", messageRoutes);

connectDB().catch((error) => {
  console.error("MongoDB startup error:", error.message);
});

if (!process.env.VERCEL) {
  const PORT = Number(process.env.PORT) || 5001;

  server.listen(PORT, () => {
    console.log(`ChatSphere backend running on port ${PORT}`);
  });
}

// Vercel WebSocket functions can export the Node HTTP server.
// Socket.IO is attached to this server in lib/socket.js.
export default server;
