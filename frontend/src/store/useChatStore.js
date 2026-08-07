import { create } from "zustand";
import toast from "react-hot-toast";
import { axiosInstance } from "../lib/axios";
import { useAuthStore } from "./useAuthStore";

const MOBILE_CHAT_HISTORY_KEY = "chatsphereConversationOpen";

const isMobileChatViewport = () =>
  typeof window !== "undefined" &&
  window.matchMedia("(max-width: 760px)").matches;

const buildConversationState = (users) => {
  const unreadCounts = {};
  const latestMessages = {};
  const authUser = useAuthStore.getState().authUser;

  users.forEach((user) => {
    unreadCounts[user._id] = Number(user.unreadCount || 0);

    if (user.latestMessage) {
      latestMessages[user._id] = {
        text:
          user.latestMessage.text ||
          (user.latestMessage.image ? "Photo" : "Message"),
        createdAt: user.latestMessage.createdAt,
        isOwn:
          user.latestMessage.isOwn ??
          String(user.latestMessage.senderId) ===
            String(authUser?._id),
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
  isMessageSubscriptionActive: false,

  getUsers: async () => {
    set({ isUsersLoading: true });

    try {
      const res = await axiosInstance.get("/messages/users");
      const users = res.data || [];
      const {
        unreadCounts,
        latestMessages,
      } = buildConversationState(users);

      // Backend already sorts by newest conversation.
      // This means offline messages appear at the top immediately after login.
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
      const res = await axiosInstance.get(`/messages/${userId}`);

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

  sendMessage: async (messageData) => {
    const { selectedUser, messages } = get();

    try {
      const res = await axiosInstance.post(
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
              (res.data.image ? "Photo" : "Message"),
            createdAt: res.data.createdAt,
            isOwn: true,
          },
        },
        users: [
          selectedUser,
          ...state.users.filter(
            (user) => user._id !== selectedUser._id,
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

  subscribeToMessages: () => {
    const socket = useAuthStore.getState().socket;

    if (!socket || get().isMessageSubscriptionActive) return;

    const handleNewMessage = (newMessage) => {
      const state = get();
      const senderId = String(newMessage.senderId);
      const selectedUserId = state.selectedUser?._id
        ? String(state.selectedUser._id)
        : null;

      const isOpenConversation =
        selectedUserId === senderId;

      const sender = state.users.find(
        (user) => String(user._id) === senderId,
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
            createdAt: newMessage.createdAt,
            isOwn: false,
          },
        },
        users: sender
          ? [
              sender,
              ...state.users.filter(
                (user) => String(user._id) !== senderId,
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

        // Persist the read state because this conversation is already open.
        axiosInstance
          .get(`/messages/${senderId}`)
          .catch(() => {});
      } else {
        nextState.unreadCounts = {
          ...state.unreadCounts,
          [senderId]: currentUnread + 1,
        };

        if (currentUnread === 0) {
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
      }

      set(nextState);
    };

    socket.on("newMessage", handleNewMessage);
    set({ isMessageSubscriptionActive: true });
  },

  unsubscribeFromMessages: () => {
    const socket = useAuthStore.getState().socket;

    if (socket) {
      socket.off("newMessage");
    }

    set({ isMessageSubscriptionActive: false });
  },

  setSelectedUser: (selectedUser, options = {}) => {
    const currentUser = get().selectedUser;
    const isMobile = isMobileChatViewport();

    if (!selectedUser) {
      if (
        isMobile &&
        !options.fromPopState &&
        currentUser &&
        window.history.state?.[MOBILE_CHAT_HISTORY_KEY]
      ) {
        // Keep browser history correct. The popstate listener in HomePage
        // will clear the selected conversation after the history step.
        window.history.back();
        return;
      }

      set({ selectedUser: null });
      return;
    }

    if (
      isMobile &&
      !currentUser &&
      !options.skipHistory
    ) {
      window.history.pushState(
        {
          ...(window.history.state || {}),
          [MOBILE_CHAT_HISTORY_KEY]: true,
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
