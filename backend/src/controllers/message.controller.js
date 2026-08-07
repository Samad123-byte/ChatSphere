import User from "../models/user.model.js";
import Message from "../models/message.model.js";
import cloudinary from "../lib/cloudinary.js";
import {
  getReceiverSocketId,
  io,
} from "../lib/socket.js";

const messagePreview = (
  message,
  loggedInUserId,
) => {
  if (!message) return null;

  return {
    _id: message._id,
    text: message.text || "",
    image: message.image || "",
    createdAt: message.createdAt,
    senderId: message.senderId,
    receiverId: message.receiverId,
    isRead: Boolean(message.isRead),
    readAt: message.readAt || null,
    editedAt: message.editedAt || null,
    isOwn:
      String(message.senderId) ===
      String(loggedInUserId),
  };
};

const getConversationLatestMessage =
  async (
    userA,
    userB,
    loggedInUserId,
  ) => {
    const latestMessage =
      await Message.findOne({
        $or: [
          {
            senderId: userA,
            receiverId: userB,
          },
          {
            senderId: userB,
            receiverId: userA,
          },
        ],
      })
        .sort({
          createdAt: -1,
        })
        .lean();

    return messagePreview(
      latestMessage,
      loggedInUserId,
    );
  };

const emitMessageUpdate = (
  receiverId,
  event,
  payload,
) => {
  const receiverSocketId =
    getReceiverSocketId(
      String(receiverId),
    );

  if (receiverSocketId) {
    io.to(receiverSocketId).emit(
      event,
      payload,
    );
  }
};

const removeCloudinaryImage =
  async (publicId) => {
    if (!publicId) return;

    try {
      await cloudinary.uploader.destroy(
        publicId,
      );
    } catch (error) {
      // Do not block message deletion if Cloudinary cleanup fails.
      console.error(
        "Cloudinary cleanup warning:",
        error.message,
      );
    }
  };

const markConversationRead =
  async ({
    senderId,
    receiverId,
  }) => {
    const unreadMessages =
      await Message.find({
        senderId,
        receiverId,
        isRead: {
          $ne: true,
        },
      })
        .select("_id")
        .lean();

    if (
      unreadMessages.length === 0
    ) {
      return {
        messageIds: [],
        readAt: null,
      };
    }

    const messageIds =
      unreadMessages.map(
        (message) =>
          String(message._id),
      );

    const readAt = new Date();

    await Message.updateMany(
      {
        _id: {
          $in: unreadMessages.map(
            (message) =>
              message._id,
          ),
        },
      },
      {
        $set: {
          isRead: true,
          readAt,
        },
      },
    );

    const senderSocketId =
      getReceiverSocketId(
        String(senderId),
      );

    if (senderSocketId) {
      io.to(senderSocketId).emit(
        "messagesRead",
        {
          readerId:
            String(receiverId),
          messageIds,
          readAt,
        },
      );
    }

    return {
      messageIds,
      readAt,
    };
  };

export const getUsersForSidebar =
  async (req, res) => {
    try {
      const loggedInUserId =
        req.user._id;

      const users =
        await User.find({
          _id: {
            $ne: loggedInUserId,
          },
        })
          .select("-password")
          .lean();

      const conversations =
        await Promise.all(
          users.map(
            async (user) => {
              const [
                latestMessage,
                unreadCount,
              ] =
                await Promise.all([
                  Message.findOne({
                    $or: [
                      {
                        senderId:
                          loggedInUserId,
                        receiverId:
                          user._id,
                      },
                      {
                        senderId:
                          user._id,
                        receiverId:
                          loggedInUserId,
                      },
                    ],
                  })
                    .sort({
                      createdAt: -1,
                    })
                    .lean(),

                  Message.countDocuments({
                    senderId:
                      user._id,
                    receiverId:
                      loggedInUserId,
                    isRead: false,
                  }),
                ]);

              return {
                ...user,
                unreadCount,
                latestMessage:
                  messagePreview(
                    latestMessage,
                    loggedInUserId,
                  ),
              };
            },
          ),
        );

      conversations.sort(
        (a, b) => {
          const aTime =
            a.latestMessage
              ?.createdAt
              ? new Date(
                  a.latestMessage
                    .createdAt,
                ).getTime()
              : 0;

          const bTime =
            b.latestMessage
              ?.createdAt
              ? new Date(
                  b.latestMessage
                    .createdAt,
                ).getTime()
              : 0;

          if (aTime !== bTime) {
            return bTime - aTime;
          }

          return String(
            a.fullName || "",
          ).localeCompare(
            String(
              b.fullName || "",
            ),
          );
        },
      );

      res
        .status(200)
        .json(conversations);
    } catch (error) {
      console.error(
        "Error in getUsersForSidebar controller:",
        error.message,
      );

      res.status(500).json({
        message:
          "Unable to load conversations",
      });
    }
  };

export const getMessages =
  async (req, res) => {
    try {
      const {
        id: userToChatId,
      } = req.params;

      const myId = req.user._id;

      await markConversationRead({
        senderId: userToChatId,
        receiverId: myId,
      });

      const messages =
        await Message.find({
          $or: [
            {
              senderId: myId,
              receiverId:
                userToChatId,
            },
            {
              senderId:
                userToChatId,
              receiverId: myId,
            },
          ],
        }).sort({
          createdAt: 1,
        });

      res
        .status(200)
        .json(messages);
    } catch (error) {
      console.error(
        "Error in getMessages controller:",
        error.message,
      );

      res.status(500).json({
        message:
          "Unable to load messages",
      });
    }
  };

export const markMessagesRead =
  async (req, res) => {
    try {
      const {
        id: senderId,
      } = req.params;

      const receiverId =
        req.user._id;

      const result =
        await markConversationRead({
          senderId,
          receiverId,
        });

      res.status(200).json({
        success: true,
        ...result,
      });
    } catch (error) {
      console.error(
        "Error in markMessagesRead controller:",
        error.message,
      );

      res.status(500).json({
        message:
          "Unable to mark messages as read",
      });
    }
  };

export const sendMessages =
  async (req, res) => {
    try {
      const {
        text,
        image,
      } = req.body;

      const {
        id: receiverId,
      } = req.params;

      const senderId =
        req.user._id;

      let imageUrl;
      let imagePublicId;

      if (image) {
        const uploadResponse =
          await cloudinary.uploader.upload(
            image,
          );

        imageUrl =
          uploadResponse.secure_url;

        imagePublicId =
          uploadResponse.public_id;
      }

      const newMessage =
        new Message({
          senderId,
          receiverId,
          text,
          image: imageUrl,
          imagePublicId:
            imagePublicId || null,
          isRead: false,
          readAt: null,
          editedAt: null,
        });

      await newMessage.save();

      emitMessageUpdate(
        receiverId,
        "newMessage",
        newMessage,
      );

      res
        .status(201)
        .json(newMessage);
    } catch (error) {
      console.error(
        "Error in sendMessages controller:",
        error.message,
      );

      res.status(500).json({
        message:
          "Unable to send message",
      });
    }
  };

export const editMessage =
  async (req, res) => {
    try {
      const {
        id: messageId,
      } = req.params;

      const senderId =
        req.user._id;

      const newText =
        typeof req.body.text ===
        "string"
          ? req.body.text.trim()
          : "";

      const message =
        await Message.findById(
          messageId,
        );

      if (!message) {
        return res
          .status(404)
          .json({
            message:
              "Message not found",
          });
      }

      if (
        String(
          message.senderId,
        ) !== String(senderId)
      ) {
        return res
          .status(403)
          .json({
            message:
              "You can only edit your own messages",
          });
      }

      if (
        !newText &&
        !message.image
      ) {
        return res
          .status(400)
          .json({
            message:
              "Message cannot be empty",
          });
      }

      message.text = newText;
      message.editedAt =
        new Date();

      await message.save();

      emitMessageUpdate(
        message.receiverId,
        "messageUpdated",
        message,
      );

      res.status(200).json(
        message,
      );
    } catch (error) {
      console.error(
        "Error in editMessage controller:",
        error.message,
      );

      res.status(500).json({
        message:
          "Unable to edit message",
      });
    }
  };

export const removeMessageImage =
  async (req, res) => {
    try {
      const {
        id: messageId,
      } = req.params;

      const currentUserId =
        req.user._id;

      const message =
        await Message.findById(
          messageId,
        );

      if (!message) {
        return res
          .status(404)
          .json({
            message:
              "Message not found",
          });
      }

      if (
        String(
          message.senderId,
        ) !==
        String(currentUserId)
      ) {
        return res
          .status(403)
          .json({
            message:
              "You can only remove images from your own messages",
          });
      }

      if (!message.image) {
        return res
          .status(400)
          .json({
            message:
              "This message has no image",
          });
      }

      const receiverId =
        message.receiverId;

      const wasUnread =
        !message.isRead;

      await removeCloudinaryImage(
        message.imagePublicId,
      );

      // Image-only messages disappear completely when the image is removed.
      if (
        !String(
          message.text || "",
        ).trim()
      ) {
        await message.deleteOne();

        const nextLatestMessage =
          await getConversationLatestMessage(
            currentUserId,
            receiverId,
            currentUserId,
          );

        const payload = {
          messageId:
            String(message._id),
          senderId:
            String(currentUserId),
          receiverId:
            String(receiverId),
          wasUnread,
          nextLatestMessage,
        };

        emitMessageUpdate(
          receiverId,
          "messageDeleted",
          payload,
        );

        return res
          .status(200)
          .json({
            deleted: true,
            ...payload,
          });
      }

      message.image = "";
      message.imagePublicId =
        null;
      message.editedAt =
        new Date();

      await message.save();

      emitMessageUpdate(
        receiverId,
        "messageUpdated",
        message,
      );

      return res
        .status(200)
        .json({
          deleted: false,
          message,
        });
    } catch (error) {
      console.error(
        "Error in removeMessageImage controller:",
        error.message,
      );

      res.status(500).json({
        message:
          "Unable to remove image",
      });
    }
  };

export const deleteMessage =
  async (req, res) => {
    try {
      const {
        id: messageId,
      } = req.params;

      const currentUserId =
        req.user._id;

      const message =
        await Message.findById(
          messageId,
        );

      if (!message) {
        return res
          .status(404)
          .json({
            message:
              "Message not found",
          });
      }

      if (
        String(
          message.senderId,
        ) !==
        String(currentUserId)
      ) {
        return res
          .status(403)
          .json({
            message:
              "You can only delete your own messages",
          });
      }

      const receiverId =
        message.receiverId;

      const wasUnread =
        !message.isRead;

      await removeCloudinaryImage(
        message.imagePublicId,
      );

      await message.deleteOne();

      const nextLatestMessage =
        await getConversationLatestMessage(
          currentUserId,
          receiverId,
          currentUserId,
        );

      const payload = {
        messageId:
          String(message._id),
        senderId:
          String(currentUserId),
        receiverId:
          String(receiverId),
        wasUnread,
        nextLatestMessage,
      };

      emitMessageUpdate(
        receiverId,
        "messageDeleted",
        payload,
      );

      res
        .status(200)
        .json(payload);
    } catch (error) {
      console.error(
        "Error in deleteMessage controller:",
        error.message,
      );

      res.status(500).json({
        message:
          "Unable to delete message",
      });
    }
  };
