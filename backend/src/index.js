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
app.use(
  express.urlencoded({
    limit: "10mb",
    extended: true,
  }),
);
app.use(cookieParser());

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }

      return callback(
        new Error(`CORS blocked origin: ${origin}`),
      );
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

// This endpoint tests the REAL MongoDB connection.
app.get("/api/db-health", async (_req, res) => {
  try {
    await connectDB();

    res.status(200).json({
      success: true,
      message: "MongoDB is connected",
    });
  } catch (error) {
    res.status(503).json({
      success: false,
      message: "MongoDB connection failed",
      error:
        process.env.NODE_ENV === "production"
          ? undefined
          : error.message,
    });
  }
});

// IMPORTANT:
// Every database-backed API request waits for MongoDB first.
// This prevents Mongoose from buffering queries during Vercel cold starts.
app.use("/api", async (req, res, next) => {
  try {
    await connectDB();
    next();
  } catch (error) {
    console.error(
      "Database unavailable for request:",
      error.message,
    );

    return res.status(503).json({
      success: false,
      message: "Database service is unavailable",
    });
  }
});

app.use("/api/auth", authRoutes);
app.use("/api/messages", messageRoutes);

if (!process.env.VERCEL) {
  const PORT = Number(process.env.PORT) || 5001;

  connectDB()
    .then(() => {
      server.listen(PORT, () => {
        console.log(
          `ChatSphere backend running on port ${PORT}`,
        );
      });
    })
    .catch((error) => {
      console.error(
        "Unable to start ChatSphere:",
        error.message,
      );
      process.exit(1);
    });
}

export default server;
