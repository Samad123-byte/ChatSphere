import { create } from "zustand";
import toast from "react-hot-toast";
import { axiosInstance } from "../lib/axios";
import { useAuthStore } from "./useAuthStore";

const MOBILE_CHAT_HISTORY_KEY =
  "chatsphereConversationOpen";

const typingExpiryTimers = new Map();

const DRAFT_STORAGE_KEY = "chatsphere_message_drafts_v1";

const loadDrafts = () => {
  if (typeof window === "undefined") return {};

  try {
    const saved = window.sessionStorage.getItem(
      DRAFT_STORAGE_KEY,
    );

    return saved ? JSON.parse(saved) : {};
  } catch {
    return {};
  }
};

const persistDrafts = (drafts) => {
  if (typeof window === "undefined") return;

  try {
    window.sessionStorage.setItem(
      DRAFT_STORAGE_KEY,
      JSON.stringify(drafts),
    );
  } catch {
    // Draft persistence should never interrupt messaging.
  }
};

const getDraftKey = (recipientId) => {
  const currentUserId =
    useAuthStore.getState().authUser?._id;

  if (!currentUserId || !recipientId) {
    return null;
  }

  return `${String(currentUserId)}:${String(recipientId)}`;
};

const isMobileChatViewport = () =>
  typeof window !== "undefined" &&
  window.matchMedia("(max-width: 760px)").matches;

const buildConversationState = (users) => {
  const unreadCounts = {};
  const latestMessages = {};
  const authUser = useAuthStore.getState().authUser;

  users.forEach((user) => {
    unreadCounts[user._id] =
      Number(user.unreadCount || 0);

    if (user.latestMessage) {
      latestMessages[user._id] = {
        text:
          user.latestMessage.text ||
          (user.latestMessage.image
            ? "Photo"
            : "Message"),
        createdAt: user.latestMessage.createdAt,
        isOwn:
          user.latestMessage.isOwn ??
          String(user.latestMessage.senderId) ===
            String(authUser?._id),
        isRead: Boolean(
          user.latestMessage.isRead,
        ),
        readAt:
          user.latestMessage.readAt || null,
      };
    }
  });

  return {
    unreadCounts,
    latestMessages,
  };
};

export const useChatStore = create((set, get) => ({
  messages: [],
  users: [],
  selectedUser: null,
  isUsersLoading: false,
  isMessagesLoading: false,

  unreadCounts: {},
  latestMessages: {},
  typingUsers: {},
  drafts: loadDrafts(),

  isMessageSubscriptionActive: false,

  getUsers: async () => {
    set({ isUsersLoading: true });

    try {
      const res =
        await axiosInstance.get("/messages/users");

      const users = res.data || [];

      const {
        unreadCounts,
        latestMessages,
      } = buildConversationState(users);

      set({
        users,
        unreadCounts,
        latestMessages,
        selectedUser: null,
      });
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          "Unable to load contacts",
      );
    } finally {
      set({ isUsersLoading: false });
    }
  },

  getMessages: async (userId) => {
    set({ isMessagesLoading: true });

    try {
      const res =
        await axiosInstance.get(
          `/messages/${userId}`,
        );

      set((state) => ({
        messages: res.data,
        unreadCounts: {
          ...state.unreadCounts,
          [userId]: 0,
        },
      }));
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          "Unable to load messages",
      );
    } finally {
      set({ isMessagesLoading: false });
    }
  },

  markMessagesRead: async (userId) => {
    if (!userId) return;

    try {
      const res =
        await axiosInstance.patch(
          `/messages/read/${userId}`,
        );

      const messageIds =
        res.data?.messageIds || [];

      if (messageIds.length === 0) return;

      const idSet = new Set(
        messageIds.map(String),
      );

      set((state) => ({
        messages: state.messages.map(
          (message) =>
            idSet.has(String(message._id))
              ? {
                  ...message,
                  isRead: true,
                  readAt:
                    res.data?.readAt ||
                    new Date().toISOString(),
                }
              : message,
        ),
        unreadCounts: {
          ...state.unreadCounts,
          [userId]: 0,
        },
      }));
    } catch (error) {
      // A read receipt should never block the chat UI.
      console.error(
        "Unable to mark messages as read:",
        error.message,
      );
    }
  },

  sendMessage: async (messageData) => {
    const {
      selectedUser,
      messages,
    } = get();

    try {
      const res =
        await axiosInstance.post(
          `/messages/send/${selectedUser._id}`,
          messageData,
        );

      set((state) => ({
        messages: [...messages, res.data],
        latestMessages: {
          ...state.latestMessages,
          [selectedUser._id]: {
            text:
              res.data.text ||
              (res.data.image
                ? "Photo"
                : "Message"),
            createdAt: res.data.createdAt,
            isOwn: true,
            isRead: Boolean(res.data.isRead),
            readAt: res.data.readAt || null,
          },
        },
        users: [
          selectedUser,
          ...state.users.filter(
            (user) =>
              String(user._id) !==
              String(selectedUser._id),
          ),
        ],
      }));
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          "Unable to send message",
      );
    }
  },

  getDraft: (recipientId) => {
    const key = getDraftKey(recipientId);

    if (!key) return "";

    return get().drafts[key] || "";
  },

  setDraft: (recipientId, value) => {
    const key = getDraftKey(recipientId);

    if (!key) return;

    const nextDrafts = {
      ...get().drafts,
    };

    if (value) {
      nextDrafts[key] = value;
    } else {
      delete nextDrafts[key];
    }

    persistDrafts(nextDrafts);

    set({
      drafts: nextDrafts,
    });
  },

  clearDraft: (recipientId) => {
    const key = getDraftKey(recipientId);

    if (!key) return;

    const nextDrafts = {
      ...get().drafts,
    };

    delete nextDrafts[key];

    persistDrafts(nextDrafts);

    set({
      drafts: nextDrafts,
    });
  },

  setTypingStatus: (
    isTyping,
    receiverId = get().selectedUser?._id,
  ) => {
    const socket =
      useAuthStore.getState().socket;

    if (
      !socket?.connected ||
      !receiverId
    ) {
      return;
    }

    socket.emit("typing", {
      receiverId: String(receiverId),
      isTyping: Boolean(isTyping),
    });
  },

  subscribeToMessages: () => {
    const socket =
      useAuthStore.getState().socket;

    if (
      !socket ||
      get().isMessageSubscriptionActive
    ) {
      return;
    }

    const handleNewMessage = (
      newMessage,
    ) => {
      const state = get();

      const senderId = String(
        newMessage.senderId,
      );

      const selectedUserId =
        state.selectedUser?._id
          ? String(state.selectedUser._id)
          : null;

      const isOpenConversation =
        selectedUserId === senderId;

      const sender = state.users.find(
        (user) =>
          String(user._id) === senderId,
      );

      const currentUnread =
        state.unreadCounts[senderId] || 0;

      const nextState = {
        latestMessages: {
          ...state.latestMessages,
          [senderId]: {
            text:
              newMessage.text ||
              (newMessage.image
                ? "Sent you a photo"
                : "New message"),
            createdAt:
              newMessage.createdAt,
            isOwn: false,
            isRead: false,
            readAt: null,
          },
        },

        users: sender
          ? [
              sender,
              ...state.users.filter(
                (user) =>
                  String(user._id) !==
                  senderId,
              ),
            ]
          : state.users,
      };

      if (isOpenConversation) {
        nextState.messages = [
          ...state.messages,
          newMessage,
        ];

        nextState.unreadCounts = {
          ...state.unreadCounts,
          [senderId]: 0,
        };
      } else {
        nextState.unreadCounts = {
          ...state.unreadCounts,
          [senderId]:
            currentUnread + 1,
        };
      }

      set(nextState);

      if (isOpenConversation) {
        get().markMessagesRead(senderId);
      } else if (currentUnread === 0) {
        toast.success(
          sender?.fullName
            ? `New message from ${sender.fullName}`
            : "You have a new message",
          {
            duration: 3000,
            icon: "💬",
          },
        );
      }
    };

    const handleMessagesRead = ({
      readerId,
      messageIds = [],
      readAt,
    } = {}) => {
      if (!readerId) return;

      const readIdSet = new Set(
        messageIds.map(String),
      );

      set((state) => ({
        messages: state.messages.map(
          (message) => {
            const belongsToReader =
              String(message.receiverId) ===
              String(readerId);

            const wasExplicitlyRead =
              readIdSet.size > 0
                ? readIdSet.has(
                    String(message._id),
                  )
                : belongsToReader;

            if (
              !belongsToReader ||
              !wasExplicitlyRead
            ) {
              return message;
            }

            return {
              ...message,
              isRead: true,
              readAt:
                readAt ||
                new Date().toISOString(),
            };
          },
        ),

        latestMessages: {
          ...state.latestMessages,
          [readerId]:
            state.latestMessages[
              readerId
            ]
              ? {
                  ...state.latestMessages[
                    readerId
                  ],
                  isRead: true,
                  readAt:
                    readAt ||
                    new Date().toISOString(),
                }
              : undefined,
        },
      }));
    };

    const handleTyping = ({
      senderId,
      isTyping,
    } = {}) => {
      if (!senderId) return;

      const normalizedId =
        String(senderId);

      const existingTimer =
        typingExpiryTimers.get(
          normalizedId,
        );

      if (existingTimer) {
        clearTimeout(existingTimer);
      }

      set((state) => ({
        typingUsers: {
          ...state.typingUsers,
          [normalizedId]:
            Boolean(isTyping),
        },
      }));

      if (isTyping) {
        const timer = setTimeout(() => {
          set((state) => ({
            typingUsers: {
              ...state.typingUsers,
              [normalizedId]: false,
            },
          }));

          typingExpiryTimers.delete(
            normalizedId,
          );
        }, 2600);

        typingExpiryTimers.set(
          normalizedId,
          timer,
        );
      } else {
        typingExpiryTimers.delete(
          normalizedId,
        );
      }
    };

    socket.on(
      "newMessage",
      handleNewMessage,
    );

    socket.on(
      "messagesRead",
      handleMessagesRead,
    );

    socket.on(
      "typing",
      handleTyping,
    );

    set({
      isMessageSubscriptionActive: true,
    });
  },

  unsubscribeFromMessages: () => {
    const socket =
      useAuthStore.getState().socket;

    if (socket) {
      socket.off("newMessage");
      socket.off("messagesRead");
      socket.off("typing");
    }

    typingExpiryTimers.forEach(
      (timer) => clearTimeout(timer),
    );

    typingExpiryTimers.clear();

    set({
      isMessageSubscriptionActive: false,
      typingUsers: {},
    });
  },

  setSelectedUser: (
    selectedUser,
    options = {},
  ) => {
    const currentUser =
      get().selectedUser;

    const isMobile =
      isMobileChatViewport();

    if (!selectedUser) {
      if (
        isMobile &&
        !options.fromPopState &&
        currentUser &&
        window.history.state?.[
          MOBILE_CHAT_HISTORY_KEY
        ]
      ) {
        window.history.back();
        return;
      }

      set({
        selectedUser: null,
      });

      return;
    }

    if (
      isMobile &&
      !currentUser &&
      !options.skipHistory
    ) {
      window.history.pushState(
        {
          ...(window.history.state ||
            {}),
          [MOBILE_CHAT_HISTORY_KEY]:
            true,
        },
        "",
        window.location.href,
      );
    }

    set((state) => ({
      selectedUser,
      unreadCounts: {
        ...state.unreadCounts,
        [selectedUser._id]: 0,
      },
    }));
  },
}));
