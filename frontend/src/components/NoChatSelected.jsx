import { MessageCircleMore, ShieldCheck } from "lucide-react";

const NoChatSelected = () => {
  return (
    <section className="cs-no-chat">
      <div className="cs-no-chat-card">
        <div className="cs-no-chat-icon">
          <span />
          <MessageCircleMore size={31} strokeWidth={1.9} />
        </div>

        <h2>Your conversations, in one place.</h2>
        <p>
          Choose a contact from the left to open a conversation. Messages and
          images stay organized in a clean, focused workspace.
        </p>

        <div className="cs-no-chat-pill">
          <ShieldCheck size={13} className="inline-block mr-1" />
          Real-time messaging
        </div>
      </div>
    </section>
  );
};

export default NoChatSelected;
