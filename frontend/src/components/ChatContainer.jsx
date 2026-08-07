import {
  Fragment,
  useCallback,
  useEffect,
  useRef,
} from "react";

import {
  Check,
  CheckCheck,
} from "lucide-react";

import { useChatStore } from "../store/useChatStore";
import { useAuthStore } from "../store/useAuthStore";

import ChatHeader from "./ChatHeader";
import MessageInput from "./MessageInput";
import MessageSkeleton from "./skeletons/MessageSkeleton";

import {
  formatMessageDateLabel,
  formatMessageTime,
  isSameCalendarDay,
} from "../lib/utils";

const ChatContainer = () => {
  const {
    messages,
    getMessages,
    isMessagesLoading,
    selectedUser,
    typingUsers,
  } = useChatStore();

  const { authUser } =
    useAuthStore();

  const messageEndRef =
    useRef(null);

  const hasCompletedInitialScroll =
    useRef(false);

  const isTyping = Boolean(
    typingUsers[
      String(selectedUser._id)
    ],
  );

  const scrollToBottom =
    useCallback(
      (behavior = "smooth") => {
        window.requestAnimationFrame(
          () => {
            messageEndRef.current?.scrollIntoView(
              {
                behavior,
                block: "end",
              },
            );
          },
        );
      },
      [],
    );

  useEffect(() => {
    hasCompletedInitialScroll.current =
      false;

    getMessages(selectedUser._id);
  }, [
    selectedUser._id,
    getMessages,
  ]);

  useEffect(() => {
    if (isMessagesLoading) return;

    const behavior =
      hasCompletedInitialScroll.current
        ? "smooth"
        : "auto";

    scrollToBottom(behavior);

    hasCompletedInitialScroll.current =
      true;
  }, [
    messages,
    isTyping,
    isMessagesLoading,
    scrollToBottom,
  ]);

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
            Start your conversation with{" "}
            {selectedUser.fullName}
          </div>
        )}

        {messages.map(
          (message, index) => {
            const isSent =
              String(
                message.senderId,
              ) ===
              String(authUser._id);

            const previousMessage =
              messages[index - 1];

            const showDateSeparator =
              !previousMessage ||
              !isSameCalendarDay(
                previousMessage.createdAt,
                message.createdAt,
              );

            return (
              <Fragment
                key={message._id}
              >
                {showDateSeparator && (
                  <div className="cs-date-separator">
                    <span>
                      {formatMessageDateLabel(
                        message.createdAt,
                      )}
                    </span>
                  </div>
                )}

                <article
                  className={`cs-message ${
                    isSent
                      ? "cs-message--sent"
                      : ""
                  }`}
                >
                  <img
                    src={
                      isSent
                        ? authUser.profilePic ||
                          "/avatar.png"
                        : selectedUser.profilePic ||
                          "/avatar.png"
                    }
                    alt=""
                    className="cs-message-avatar"
                  />

                  <div className="cs-message-content">
                    <div className="cs-message-meta">
                      {formatMessageTime(
                        message.createdAt,
                      )}
                    </div>

                    <div className="cs-bubble">
                      {message.image && (
                        <img
                          src={
                            message.image
                          }
                          alt="Attachment"
                          className="cs-message-image"
                          onLoad={() =>
                            scrollToBottom(
                              "smooth",
                            )
                          }
                        />
                      )}

                      {message.text && (
                        <p>
                          {message.text}
                        </p>
                      )}
                    </div>

                    {isSent && (
                      <div
                        className={`cs-message-receipt ${
                          message.isRead
                            ? "is-seen"
                            : ""
                        }`}
                        title={
                          message.isRead
                            ? "Seen"
                            : "Sent"
                        }
                      >
                        {message.isRead ? (
                          <CheckCheck
                            size={13}
                            strokeWidth={2.3}
                          />
                        ) : (
                          <Check
                            size={13}
                            strokeWidth={2.3}
                          />
                        )}

                        <span>
                          {message.isRead
                            ? "Seen"
                            : "Sent"}
                        </span>
                      </div>
                    )}
                  </div>
                </article>
              </Fragment>
            );
          },
        )}

        {isTyping && (
          <div className="cs-typing-row">
            <img
              src={
                selectedUser.profilePic ||
                "/avatar.png"
              }
              alt=""
              className="cs-message-avatar"
            />

            <div className="cs-typing-bubble">
              <span />
              <span />
              <span />
            </div>
          </div>
        )}

        <div ref={messageEndRef} />
      </div>

      <MessageInput />
    </section>
  );
};

export default ChatContainer;
