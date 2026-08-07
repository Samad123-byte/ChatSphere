import { useRef, useState } from "react";
import { useChatStore } from "../store/useChatStore";
import { ImagePlus, SendHorizontal, X } from "lucide-react";
import toast from "react-hot-toast";

const MessageInput = () => {
  const [text, setText] = useState("");
  const [imagePreview, setImagePreview] = useState(null);
  const fileInputRef = useRef(null);
  const { sendMessage } = useChatStore();

  const handleImageChange = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Please select an image file");
      event.target.value = "";
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => setImagePreview(reader.result);
    reader.readAsDataURL(file);
  };

  const removeImage = () => {
    setImagePreview(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleSendMessage = async (event) => {
    event.preventDefault();
    if (!text.trim() && !imagePreview) return;

    try {
      await sendMessage({
        text: text.trim(),
        image: imagePreview,
      });

      setText("");
      setImagePreview(null);
      if (fileInputRef.current) fileInputRef.current.value = "";
    } catch (error) {
      console.error("Failed to send message:", error);
    }
  };

  return (
    <footer className="cs-composer">
      {imagePreview && (
        <div className="cs-image-preview">
          <img src={imagePreview} alt="Attachment preview" />
          <button
            type="button"
            onClick={removeImage}
            aria-label="Remove attachment"
          >
            <X size={13} />
          </button>
        </div>
      )}

      <form className="cs-composer-form" onSubmit={handleSendMessage}>
        <div className="cs-composer-box">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            hidden
            onChange={handleImageChange}
          />

          <button
            type="button"
            className={`cs-attach-button ${imagePreview ? "has-image" : ""}`}
            onClick={() => fileInputRef.current?.click()}
            aria-label="Attach image"
            title="Attach image"
          >
            <ImagePlus size={19} />
          </button>

          <input
            type="text"
            className="cs-composer-input"
            placeholder="Message…"
            value={text}
            onChange={(event) => setText(event.target.value)}
            aria-label="Message"
          />
        </div>

        <button
          type="submit"
          className="cs-send-button"
          disabled={!text.trim() && !imagePreview}
          aria-label="Send message"
        >
          <SendHorizontal size={20} />
        </button>
      </form>
    </footer>
  );
};

export default MessageInput;
