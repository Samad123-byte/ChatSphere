import { MessageCircleMore, Sparkles } from "lucide-react";

const AuthImagePattern = ({ title, subtitle }) => {
  return (
    <aside className="cs-auth-visual">
      <div className="cs-auth-visual-content">
        <div className="cs-auth-demo" aria-hidden="true">
          <div className="cs-auth-demo-bubble">
            Hey 👋 Are we still on for later?
          </div>
          <div className="cs-auth-demo-bubble">
            Absolutely. I’ll send you the details now.
          </div>
          <div className="cs-auth-demo-bubble">
            Perfect — see you there!
          </div>
        </div>

        <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[.16em] text-emerald-200 mb-5">
          <Sparkles size={15} />
          Better conversations
        </div>

        <h2>{title}</h2>
        <p>{subtitle}</p>

        <div className="mt-8 inline-flex items-center gap-2 text-xs text-white/60">
          <MessageCircleMore size={16} />
          Fast, simple, real-time messaging
        </div>
      </div>
    </aside>
  );
};

export default AuthImagePattern;
