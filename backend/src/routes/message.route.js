import express from "express";
import {
  getMessages,
  getUsersForSidebar,
  markMessagesRead,
  sendMessages,
} from "../controllers/message.controller.js";
import { protectRoute } from "../middleware/auth.middleware.js";

const router = express.Router();

router.get("/users", protectRoute, getUsersForSidebar);

router.patch(
  "/read/:id",
  protectRoute,
  markMessagesRead,
);

router.get("/:id", protectRoute, getMessages);

router.post(
  "/send/:id",
  protectRoute,
  sendMessages,
);

export default router;
