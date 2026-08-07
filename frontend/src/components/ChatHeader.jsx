import { ArrowLeft, X } from "lucide-react";
import { useAuthStore } from "../store/useAuthStore";
import { useChatStore } from "../store/useChatStore";

const ChatHeader = () => {
  const { selectedUser, setSelectedUser } = useChatStore();
  const { onlineUsers } = useAuthStore();

  const isOnline = onlineUsers.includes(selectedUser._id);

  return (
    <header className="cs-chat-header">
      <div className="cs-chat-user">
        <button
          type="button"
          className="cs-back-button"
          onClick={() => setSelectedUser(null)}
          aria-label="Back to conversations"
        >
          <ArrowLeft size={18} />
        </button>

        <span className="cs-chat-header-avatar-wrap">
          <img
            src={selectedUser.profilePic || "/avatar.png"}
            alt={selectedUser.fullName}
            className="cs-chat-header-avatar"
          />
          <span className={`cs-status-dot ${isOnline ? "is-online" : ""}`} />
        </span>

        <div className="cs-chat-user-copy">
          <h3>{selectedUser.fullName}</h3>
          <p className={isOnline ? "is-online" : ""}>
            {isOnline ? "Active now" : "Offline"}
          </p>
        </div>
      </div>

      <button
        type="button"
        className="cs-chat-action"
        onClick={() => setSelectedUser(null)}
        aria-label="Close conversation"
        title="Close conversation"
      >
        <X size={18} />
      </button>
    </header>
  );
};

export default ChatHeader;
