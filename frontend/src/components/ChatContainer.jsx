import {
  Fragment,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";

import {
  Check,
  CheckCheck,
  Check as SaveIcon,
  ImageOff,
  MoreHorizontal,
  Pencil,
  Trash2,
  X,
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
    editMessage,
    removeMessageImage,
    deleteMessage,
  } = useChatStore();

  const { authUser } =
    useAuthStore();

  const messageEndRef =
    useRef(null);

  const actionMenuRef =
    useRef(null);

  const [
    actionMessageId,
    setActionMessageId,
  ] = useState(null);

  const [
    editingMessageId,
    setEditingMessageId,
  ] = useState(null);

  const [
    editText,
    setEditText,
  ] = useState("");

  const [
    isSavingEdit,
    setIsSavingEdit,
  ] = useState(false);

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

    setActionMessageId(null);
    setEditingMessageId(null);
    setEditText("");

    getMessages(selectedUser._id);
  }, [
    selectedUser._id,
    getMessages,
  ]);

  useEffect(() => {
    if (isMessagesLoading) {
      return;
    }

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

  useEffect(() => {
    const handlePointerDown =
      (event) => {
        if (
          !actionMenuRef.current?.contains(
            event.target,
          )
        ) {
          setActionMessageId(
            null,
          );
        }
      };

    document.addEventListener(
      "pointerdown",
      handlePointerDown,
    );

    return () =>
      document.removeEventListener(
        "pointerdown",
        handlePointerDown,
      );
  }, []);

  const beginEditing =
    (message) => {
      setActionMessageId(null);
      setEditingMessageId(
        message._id,
      );
      setEditText(
        message.text || "",
      );
    };

  const cancelEditing = () => {
    setEditingMessageId(null);
    setEditText("");
  };

  const saveEdit =
    async (message) => {
      const trimmed =
        editText.trim();

      if (
        !trimmed &&
        !message.image
      ) {
        return;
      }

      setIsSavingEdit(true);

      try {
        await editMessage(
          message._id,
          trimmed,
        );

        cancelEditing();
      } finally {
        setIsSavingEdit(
          false,
        );
      }
    };

  const handleRemoveImage =
    async (message) => {
      setActionMessageId(null);

      const imageOnly =
        !String(
          message.text || "",
        ).trim();

      const confirmed =
        window.confirm(
          imageOnly
            ? "Remove this image message?"
            : "Remove the image from this message?",
        );

      if (!confirmed) {
        return;
      }

      await removeMessageImage(
        message._id,
      );
    };

  const handleDeleteMessage =
    async (message) => {
      setActionMessageId(null);

      const confirmed =
        window.confirm(
          "Delete this message? This cannot be undone.",
        );

      if (!confirmed) {
        return;
      }

      await deleteMessage(
        message._id,
      );
    };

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

            const isEditing =
              String(
                editingMessageId,
              ) ===
              String(
                message._id,
              );

            const isMenuOpen =
              String(
                actionMessageId,
              ) ===
              String(
                message._id,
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

                      {message.editedAt && (
                        <span className="cs-edited-label">
                          Edited
                        </span>
                      )}
                    </div>

                    <div className="cs-message-bubble-wrap">
                      <div className="cs-bubble">
                        {message.image && (
                          <div className="cs-message-image-wrap">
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

                            {isSent && (
                              <button
                                type="button"
                                className="cs-image-remove-shortcut"
                                onClick={() =>
                                  handleRemoveImage(
                                    message,
                                  )
                                }
                                aria-label="Remove image"
                                title="Remove image"
                              >
                                <ImageOff
                                  size={14}
                                />
                              </button>
                            )}
                          </div>
                        )}

                        {isEditing ? (
                          <div className="cs-inline-editor">
                            <textarea
                              value={editText}
                              onChange={
                                (event) =>
                                  setEditText(
                                    event
                                      .target
                                      .value,
                                  )
                              }
                              autoFocus
                              rows={2}
                              aria-label="Edit message"
                            />

                            <div className="cs-inline-editor-actions">
                              <button
                                type="button"
                                className="cs-inline-edit-cancel"
                                onClick={
                                  cancelEditing
                                }
                                disabled={
                                  isSavingEdit
                                }
                              >
                                <X
                                  size={14}
                                />
                                Cancel
                              </button>

                              <button
                                type="button"
                                className="cs-inline-edit-save"
                                onClick={() =>
                                  saveEdit(
                                    message,
                                  )
                                }
                                disabled={
                                  isSavingEdit ||
                                  (!editText.trim() &&
                                    !message.image)
                                }
                              >
                                <SaveIcon
                                  size={14}
                                />
                                {isSavingEdit
                                  ? "Saving…"
                                  : "Save"}
                              </button>
                            </div>
                          </div>
                        ) : (
                          message.text && (
                            <p>
                              {message.text}
                            </p>
                          )
                        )}
                      </div>

                      {isSent && !isEditing && (
                        <div
                          className="cs-message-actions"
                          ref={
                            isMenuOpen
                              ? actionMenuRef
                              : null
                          }
                        >
                          <button
                            type="button"
                            className="cs-message-actions-trigger"
                            onClick={(event) => {
                              event.stopPropagation();

                              setActionMessageId(
                                isMenuOpen
                                  ? null
                                  : message._id,
                              );
                            }}
                            aria-label="Message actions"
                            aria-expanded={isMenuOpen}
                          >
                            <MoreHorizontal
                              size={16}
                            />
                          </button>

                          {isMenuOpen && (
                            <div className="cs-message-actions-menu">
                              {message.text && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    beginEditing(
                                      message,
                                    )
                                  }
                                >
                                  <Pencil
                                    size={15}
                                  />
                                  Edit message
                                </button>
                              )}

                              {message.image && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleRemoveImage(
                                      message,
                                    )
                                  }
                                >
                                  <ImageOff
                                    size={15}
                                  />
                                  Remove image
                                </button>
                              )}

                              <button
                                type="button"
                                className="is-danger"
                                onClick={() =>
                                  handleDeleteMessage(
                                    message,
                                  )
                                }
                              >
                                <Trash2
                                  size={15}
                                />
                                Delete message
                              </button>
                            </div>
                          )}
                        </div>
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
