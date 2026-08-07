import User from "../models/user.model.js";
import Message from "../models/message.model.js";
import cloudinary from "../lib/cloudinary.js";
import { getReceiverSocketId, io } from "../lib/socket.js";

const messagePreview = (message, loggedInUserId) => {
  if (!message) return null;

  return {
    _id: message._id,
    text: message.text || "",
    image: message.image || "",
    createdAt: message.createdAt,
    senderId: message.senderId,
    receiverId: message.receiverId,
    isOwn:
      String(message.senderId) === String(loggedInUserId),
  };
};

export const getUsersForSidebar = async (req, res) => {
  try {
    const loggedInUserId = req.user._id;

    const users = await User.find({
      _id: { $ne: loggedInUserId },
    })
      .select("-password")
      .lean();

    const conversations = await Promise.all(
      users.map(async (user) => {
        const [latestMessage, unreadCount] = await Promise.all([
          Message.findOne({
            $or: [
              {
                senderId: loggedInUserId,
                receiverId: user._id,
              },
              {
                senderId: user._id,
                receiverId: loggedInUserId,
              },
            ],
          })
            .sort({ createdAt: -1 })
            .lean(),

          // Only messages created with the new persistent unread field count.
          // Historic messages that predate this update do not suddenly appear
          // as unread after deployment.
          Message.countDocuments({
            senderId: user._id,
            receiverId: loggedInUserId,
            isRead: false,
          }),
        ]);

        return {
          ...user,
          unreadCount,
          latestMessage: messagePreview(
            latestMessage,
            loggedInUserId,
          ),
        };
      }),
    );

    conversations.sort((a, b) => {
      const aTime = a.latestMessage?.createdAt
        ? new Date(a.latestMessage.createdAt).getTime()
        : 0;

      const bTime = b.latestMessage?.createdAt
        ? new Date(b.latestMessage.createdAt).getTime()
        : 0;

      if (aTime !== bTime) return bTime - aTime;

      return String(a.fullName || "").localeCompare(
        String(b.fullName || ""),
      );
    });

    res.status(200).json(conversations);
  } catch (error) {
    console.error(
      "Error in getUsersForSidebar controller:",
      error.message,
    );

    res.status(500).json({
      message: "Unable to load conversations",
    });
  }
};

export const getMessages = async (req, res) => {
  try {
    const { id: userToChatId } = req.params;
    const myId = req.user._id;

    // Opening the conversation marks all unread messages from this sender read.
    await Message.updateMany(
      {
        senderId: userToChatId,
        receiverId: myId,
        isRead: false,
      },
      {
        $set: {
          isRead: true,
          readAt: new Date(),
        },
      },
    );

    const messages = await Message.find({
      $or: [
        {
          senderId: myId,
          receiverId: userToChatId,
        },
        {
          senderId: userToChatId,
          receiverId: myId,
        },
      ],
    }).sort({ createdAt: 1 });

    res.status(200).json(messages);
  } catch (error) {
    console.error(
      "Error in getMessages controller:",
      error.message,
    );

    res.status(500).json({
      message: "Unable to load messages",
    });
  }
};

export const sendMessages = async (req, res) => {
  try {
    const { text, image } = req.body;
    const { id: receiverId } = req.params;
    const senderId = req.user._id;

    let imageUrl;

    if (image) {
      const uploadResponse = await cloudinary.uploader.upload(image);
      imageUrl = uploadResponse.secure_url;
    }

    const newMessage = new Message({
      senderId,
      receiverId,
      text,
      image: imageUrl,
      isRead: false,
      readAt: null,
    });

    await newMessage.save();

    const receiverSocketId = getReceiverSocketId(receiverId);

    if (receiverSocketId) {
      io.to(receiverSocketId).emit("newMessage", newMessage);
    }

    res.status(201).json(newMessage);
  } catch (error) {
    console.error(
      "Error in sendMessages controller:",
      error.message,
    );

    res.status(500).json({
      message: "Unable to send message",
    });
  }
};
