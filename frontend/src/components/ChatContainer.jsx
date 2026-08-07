import { useEffect, useRef } from "react";
import { useChatStore } from "../store/useChatStore";
import { useAuthStore } from "../store/useAuthStore";
import ChatHeader from "./ChatHeader";
import MessageInput from "./MessageInput";
import MessageSkeleton from "./skeletons/MessageSkeleton";
import { formatMessageTime } from "../lib/utils";

const ChatContainer = () => {
  const {
    messages,
    getMessages,
    isMessagesLoading,
    selectedUser,
  } = useChatStore();

  const { authUser } = useAuthStore();
  const messageEndRef = useRef(null);

  useEffect(() => {
    getMessages(selectedUser._id);
  }, [selectedUser._id, getMessages]);

  useEffect(() => {
    if (messageEndRef.current && messages) {
      messageEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages]);

  if (isMessagesLoading) {
    return (
      <section className="cs-chat-pane">
        <ChatHeader />
        <MessageSkeleton />
        <MessageInput />
      </section>
    );
  }

  return (
    <section className="cs-chat-pane">
      <ChatHeader />

      <div className="cs-message-list">
        {messages.length === 0 && (
          <div className="cs-message-day">
            Start your conversation with {selectedUser.fullName}
          </div>
        )}

        {messages.map((message) => {
          const isSent = message.senderId === authUser._id;

          return (
            <article
              key={message._id}
              className={`cs-message ${
                isSent ? "cs-message--sent" : ""
              }`}
            >
              <img
                src={
                  isSent
                    ? authUser.profilePic || "/avatar.png"
                    : selectedUser.profilePic || "/avatar.png"
                }
                alt=""
                className="cs-message-avatar"
              />

              <div className="cs-message-content">
                <div className="cs-message-meta">
                  {formatMessageTime(message.createdAt)}
                </div>

                <div className="cs-bubble">
                  {message.image && (
                    <img
                      src={message.image}
                      alt="Attachment"
                      className="cs-message-image"
                    />
                  )}
                  {message.text && <p>{message.text}</p>}
                </div>
              </div>
            </article>
          );
        })}

        <div ref={messageEndRef} />
      </div>

      <MessageInput />
    </section>
  );
};

export default ChatContainer;
