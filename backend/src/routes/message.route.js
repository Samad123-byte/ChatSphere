import express from "express";
import {
  deleteMessage,
  editMessage,
  getMessages,
  getUsersForSidebar,
  markMessagesRead,
  removeMessageImage,
  sendMessages,
} from "../controllers/message.controller.js";
import { protectRoute } from "../middleware/auth.middleware.js";

const router = express.Router();

router.get(
  "/users",
  protectRoute,
  getUsersForSidebar,
);

router.patch(
  "/read/:id",
  protectRoute,
  markMessagesRead,
);

router.patch(
  "/:id",
  protectRoute,
  editMessage,
);

router.delete(
  "/:id/image",
  protectRoute,
  removeMessageImage,
);

router.delete(
  "/:id",
  protectRoute,
  deleteMessage,
);

router.get(
  "/:id",
  protectRoute,
  getMessages,
);

router.post(
  "/send/:id",
  protectRoute,
  sendMessages,
);

export default router;
