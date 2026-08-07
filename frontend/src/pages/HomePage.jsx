import { useEffect, useMemo } from "react";
import { useChatStore } from "../store/useChatStore";
import { useAuthStore } from "../store/useAuthStore";
import Sidebar from "../components/Sidebar";
import NoChatSelected from "../components/NoChatSelected";
import ChatContainer from "../components/ChatContainer";

const HomePage = () => {
  const {
    selectedUser,
    unreadCounts,
    subscribeToMessages,
    unsubscribeFromMessages,
  } = useChatStore();

  const socket = useAuthStore((state) => state.socket);

  const totalUnread = useMemo(
    () =>
      Object.values(unreadCounts).reduce(
        (total, count) => total + Number(count || 0),
        0,
      ),
    [unreadCounts],
  );

  useEffect(() => {
    if (!socket) return undefined;

    subscribeToMessages();

    return () => unsubscribeFromMessages();
  }, [socket, subscribeToMessages, unsubscribeFromMessages]);

  useEffect(() => {
    document.title = totalUnread
      ? `(${totalUnread}) ChatSphere`
      : "ChatSphere";

    return () => {
      document.title = "ChatSphere";
    };
  }, [totalUnread]);

  return (
    <main className="cs-home">
      <section
        className={`cs-chat-shell ${
          selectedUser ? "cs-chat-shell--active" : ""
        }`}
        aria-label="Chat workspace"
      >
        <Sidebar />
        {!selectedUser ? <NoChatSelected /> : <ChatContainer />}
      </section>
    </main>
  );
};

export default HomePage;
