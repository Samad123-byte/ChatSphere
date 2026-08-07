import { create } from "zustand";
import toast from "react-hot-toast";
import { axiosInstance } from "../lib/axios";
import { useAuthStore } from "./useAuthStore";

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
      set({ users: res.data });
    } catch (error) {
      toast.error(error.response?.data?.message || "Unable to load contacts");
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
      toast.error(error.response?.data?.message || "Unable to load messages");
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
            text: res.data.text || (res.data.image ? "Photo" : "Message"),
            createdAt: res.data.createdAt,
            isOwn: true,
          },
        },
        users: [
          selectedUser,
          ...state.users.filter((user) => user._id !== selectedUser._id),
        ],
      }));
    } catch (error) {
      toast.error(error.response?.data?.message || "Unable to send message");
    }
  },

  subscribeToMessages: () => {
    const socket = useAuthStore.getState().socket;

    if (!socket || get().isMessageSubscriptionActive) return;

    const handleNewMessage = (newMessage) => {
      const state = get();
      const senderId = newMessage.senderId;
      const isOpenConversation = state.selectedUser?._id === senderId;

      const sender = state.users.find((user) => user._id === senderId);
      const currentUnread = state.unreadCounts[senderId] || 0;

      const nextState = {
        latestMessages: {
          ...state.latestMessages,
          [senderId]: {
            text:
              newMessage.text ||
              (newMessage.image ? "Sent you a photo" : "New message"),
            createdAt: newMessage.createdAt,
            isOwn: false,
          },
        },
        users: sender
          ? [sender, ...state.users.filter((user) => user._id !== senderId)]
          : state.users,
      };

      if (isOpenConversation) {
        nextState.messages = [...state.messages, newMessage];
        nextState.unreadCounts = {
          ...state.unreadCounts,
          [senderId]: 0,
        };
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

  setSelectedUser: (selectedUser) => {
    if (!selectedUser) {
      set({ selectedUser: null });
      return;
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
