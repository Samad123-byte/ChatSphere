import {
  ArrowLeft,
  X,
} from "lucide-react";
import { useAuthStore } from "../store/useAuthStore";
import { useChatStore } from "../store/useChatStore";

const ChatHeader = () => {
  const {
    selectedUser,
    setSelectedUser,
    typingUsers,
  } = useChatStore();

  const { onlineUsers } =
    useAuthStore();

  const isOnline =
    onlineUsers.includes(
      selectedUser._id,
    );

  const isTyping = Boolean(
    typingUsers[
      String(selectedUser._id)
    ],
  );

  const firstName =
    selectedUser.fullName
      ?.trim()
      .split(/\s+/)[0] ||
    "User";

  return (
    <header className="cs-chat-header">
      <div className="cs-chat-user">
        <button
          type="button"
          className="cs-back-button"
          onClick={() =>
            setSelectedUser(null)
          }
          aria-label="Back to conversations"
        >
          <ArrowLeft size={18} />
        </button>

        <span className="cs-chat-header-avatar-wrap">
          <img
            src={
              selectedUser.profilePic ||
              "/avatar.png"
            }
            alt={selectedUser.fullName}
            className="cs-chat-header-avatar"
          />

          <span
            className={`cs-status-dot ${
              isOnline
                ? "is-online"
                : ""
            }`}
          />
        </span>

        <div className="cs-chat-user-copy">
          <h3>
            {selectedUser.fullName}
          </h3>

          {isTyping ? (
            <p className="cs-typing-status">
              <span>
                {firstName} is typing
              </span>

              <span
                className="cs-typing-mini-dots"
                aria-hidden="true"
              >
                <i />
                <i />
                <i />
              </span>
            </p>
          ) : (
            <p
              className={
                isOnline
                  ? "is-online"
                  : ""
              }
            >
              {isOnline
                ? "Active now"
                : "Offline"}
            </p>
          )}
        </div>
      </div>

      <button
        type="button"
        className="cs-chat-action"
        onClick={() =>
          setSelectedUser(null)
        }
        aria-label="Close conversation"
        title="Close conversation"
      >
        <X size={18} />
      </button>
    </header>
  );
};

export default ChatHeader;
