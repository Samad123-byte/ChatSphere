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

  useEffect(() => {
    const handlePopState = () => {
      const state = useChatStore.getState();

      if (state.selectedUser) {
        state.setSelectedUser(null, {
          fromPopState: true,
        });
      }
    };

    window.addEventListener("popstate", handlePopState);

    return () => {
      window.removeEventListener("popstate", handlePopState);
    };
  }, []);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(max-width: 760px)");

    const syncMobileChatClass = () => {
      document.body.classList.toggle(
        "cs-mobile-chat-open",
        Boolean(selectedUser) && mediaQuery.matches,
      );
    };

    syncMobileChatClass();
    mediaQuery.addEventListener?.("change", syncMobileChatClass);

    return () => {
      mediaQuery.removeEventListener?.(
        "change",
        syncMobileChatClass,
      );
      document.body.classList.remove("cs-mobile-chat-open");
    };
  }, [selectedUser]);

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
