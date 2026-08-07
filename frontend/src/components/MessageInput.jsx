import {
  useEffect,
  useRef,
  useState,
} from "react";

import {
  ImagePlus,
  SendHorizontal,
  SmilePlus,
  X,
} from "lucide-react";

import { useChatStore } from "../store/useChatStore";
import toast from "react-hot-toast";

const EMOJIS = [
  "😀", "😃", "😄", "😁", "😂", "🤣",
  "😊", "😍", "🥰", "😘", "😎", "🤩",
  "🥳", "🤔", "😅", "😭", "😢", "😡",
  "👍", "👎", "👏", "🙌", "🤝", "🙏",
  "💪", "👀", "❤️", "💚", "💯", "🔥",
  "✨", "🎉", "✅", "😂", "🤍", "💬",
];

const MessageInput = () => {
  const {
    sendMessage,
    selectedUser,
    setTypingStatus,
    getDraft,
    setDraft,
    clearDraft,
  } = useChatStore();

  const [text, setText] = useState(() =>
    selectedUser?._id
      ? getDraft(selectedUser._id)
      : "",
  );

  const [
    imagePreview,
    setImagePreview,
  ] = useState(null);

  const [
    showEmojiPicker,
    setShowEmojiPicker,
  ] = useState(false);

  const fileInputRef =
    useRef(null);

  const messageInputRef =
    useRef(null);

  const emojiPickerRef =
    useRef(null);

  const emojiButtonRef =
    useRef(null);

  const typingTimerRef =
    useRef(null);

  const selectedUserIdRef =
    useRef(selectedUser?._id);

  useEffect(() => {
    selectedUserIdRef.current =
      selectedUser?._id;

    const savedDraft =
      selectedUser?._id
        ? getDraft(selectedUser._id)
        : "";

    setText(savedDraft);
    setImagePreview(null);
    setShowEmojiPicker(false);
  }, [
    selectedUser?._id,
    getDraft,
  ]);

  const stopTyping = (
    receiverId =
      selectedUser?._id,
  ) => {
    if (typingTimerRef.current) {
      clearTimeout(
        typingTimerRef.current,
      );

      typingTimerRef.current =
        null;
    }

    setTypingStatus(
      false,
      receiverId,
    );
  };

  const signalTyping = (
    nextText,
  ) => {
    if (!selectedUser?._id) {
      return;
    }

    if (typingTimerRef.current) {
      clearTimeout(
        typingTimerRef.current,
      );
    }

    if (nextText.trim()) {
      setTypingStatus(true);

      typingTimerRef.current =
        setTimeout(() => {
          setTypingStatus(false);
          typingTimerRef.current =
            null;
        }, 1200);
    } else {
      setTypingStatus(false);
    }
  };

  useEffect(() => {
    const handlePointerDown = (
      event,
    ) => {
      const clickedPicker =
        emojiPickerRef.current?.contains(
          event.target,
        );

      const clickedButton =
        emojiButtonRef.current?.contains(
          event.target,
        );

      if (
        !clickedPicker &&
        !clickedButton
      ) {
        setShowEmojiPicker(false);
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

  useEffect(() => {
    const receiverId =
      selectedUser?._id;

    return () => {
      if (
        typingTimerRef.current
      ) {
        clearTimeout(
          typingTimerRef.current,
        );
      }

      if (receiverId) {
        setTypingStatus(
          false,
          receiverId,
        );
      }
    };
  }, [
    selectedUser?._id,
    setTypingStatus,
  ]);

  const handleTextChange = (
    event,
  ) => {
    const nextText =
      event.target.value;

    setText(nextText);

    if (selectedUser?._id) {
      setDraft(
        selectedUser._id,
        nextText,
      );
    }

    signalTyping(nextText);
  };

  const insertEmoji = (emoji) => {
    const input =
      messageInputRef.current;

    const start =
      input?.selectionStart ??
      text.length;

    const end =
      input?.selectionEnd ??
      text.length;

    const nextText =
      `${text.slice(0, start)}${emoji}${text.slice(end)}`;

    setText(nextText);

    if (selectedUser?._id) {
      setDraft(
        selectedUser._id,
        nextText,
      );
    }

    signalTyping(nextText);

    window.requestAnimationFrame(
      () => {
        input?.focus();

        const nextPosition =
          start + emoji.length;

        input?.setSelectionRange(
          nextPosition,
          nextPosition,
        );
      },
    );
  };

  const handleImageChange = (
    event,
  ) => {
    const file =
      event.target.files?.[0];

    if (!file) return;

    if (
      !file.type.startsWith(
        "image/",
      )
    ) {
      toast.error(
        "Please select an image file",
      );

      event.target.value = "";
      return;
    }

    const reader =
      new FileReader();

    reader.onloadend = () =>
      setImagePreview(
        reader.result,
      );

    reader.readAsDataURL(file);
  };

  const removeImage = () => {
    setImagePreview(null);

    if (fileInputRef.current) {
      fileInputRef.current.value =
        "";
    }
  };

  const handleSendMessage =
    async (event) => {
      event.preventDefault();

      if (
        !text.trim() &&
        !imagePreview
      ) {
        return;
      }

      const recipientId =
        selectedUser?._id;

      try {
        stopTyping(
          recipientId,
        );

        await sendMessage({
          text: text.trim(),
          image: imagePreview,
        });

        setText("");
        setImagePreview(null);
        setShowEmojiPicker(false);

        if (recipientId) {
          clearDraft(
            recipientId,
          );
        }

        if (fileInputRef.current) {
          fileInputRef.current.value =
            "";
        }

        messageInputRef.current?.focus();
      } catch (error) {
        console.error(
          "Failed to send message:",
          error,
        );
      }
    };

  return (
    <footer className="cs-composer">
      {imagePreview && (
        <div className="cs-image-preview">
          <img
            src={imagePreview}
            alt="Attachment preview"
          />

          <button
            type="button"
            onClick={removeImage}
            aria-label="Remove attachment"
          >
            <X size={13} />
          </button>
        </div>
      )}

      {showEmojiPicker && (
        <div
          ref={emojiPickerRef}
          className="cs-emoji-picker"
          role="dialog"
          aria-label="Choose an emoji"
        >
          <div className="cs-emoji-picker-header">
            <strong>
              Emojis
            </strong>

            <small>
              Click to insert
            </small>
          </div>

          <div className="cs-emoji-grid">
            {EMOJIS.map(
              (emoji, index) => (
                <button
                  key={`${emoji}-${index}`}
                  type="button"
                  onClick={() =>
                    insertEmoji(
                      emoji,
                    )
                  }
                  aria-label={`Insert ${emoji}`}
                >
                  {emoji}
                </button>
              ),
            )}
          </div>
        </div>
      )}

      <form
        className="cs-composer-form"
        onSubmit={
          handleSendMessage
        }
      >
        <div className="cs-composer-box">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            hidden
            onChange={
              handleImageChange
            }
          />

          <button
            ref={emojiButtonRef}
            type="button"
            className={`cs-attach-button ${
              showEmojiPicker
                ? "has-image"
                : ""
            }`}
            onClick={() =>
              setShowEmojiPicker(
                (value) => !value,
              )
            }
            aria-label="Choose emoji"
            title="Emoji"
          >
            <SmilePlus size={19} />
          </button>

          <button
            type="button"
            className={`cs-attach-button ${
              imagePreview
                ? "has-image"
                : ""
            }`}
            onClick={() =>
              fileInputRef.current?.click()
            }
            aria-label="Attach image"
            title="Attach image"
          >
            <ImagePlus size={19} />
          </button>

          <input
            ref={messageInputRef}
            type="text"
            className="cs-composer-input"
            placeholder="Message…"
            value={text}
            onChange={
              handleTextChange
            }
            onBlur={() => {
              window.setTimeout(
                () => {
                  if (
                    !showEmojiPicker
                  ) {
                    stopTyping();
                  }
                },
                120,
              );
            }}
            aria-label="Message"
            autoComplete="off"
          />
        </div>

        <button
          type="submit"
          className="cs-send-button"
          disabled={
            !text.trim() &&
            !imagePreview
          }
          aria-label="Send message"
        >
          <SendHorizontal
            size={20}
          />
        </button>
      </form>
    </footer>
  );
};

export default MessageInput;
