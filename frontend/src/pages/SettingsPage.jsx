import { THEMES } from "../constants";
import { useThemeStore } from "../store/useThemeStore";
import { SendHorizontal } from "lucide-react";

const PREVIEW_MESSAGES = [
  { id: 1, content: "Hey! How's it going?", isSent: false },
  {
    id: 2,
    content: "I'm doing great! Just working on some new features.",
    isSent: true,
  },
];

const SettingsPage = () => {
  const { theme, setTheme } = useThemeStore();

  return (
    <main className="cs-page">
      <section className="cs-page-card">
        <header className="cs-page-heading">
          <h1>Appearance</h1>
          <p>Choose a theme while keeping the same professional chat layout.</p>
        </header>

        <div className="cs-theme-grid">
          {THEMES.map((item) => (
            <button
              type="button"
              key={item}
              className={`cs-theme-card ${theme === item ? "is-active" : ""}`}
              onClick={() => setTheme(item)}
            >
              <div className="cs-theme-swatches" data-theme={item}>
                <span className="bg-primary rounded" />
                <span className="bg-secondary rounded" />
                <span className="bg-accent rounded" />
                <span className="bg-neutral rounded" />
              </div>
              <span className="cs-theme-name">
                {item.charAt(0).toUpperCase() + item.slice(1)}
              </span>
            </button>
          ))}
        </div>

        <div className="cs-settings-preview">
          <div className="cs-settings-preview-header">
            <div className="cs-chat-user">
              <div className="w-9 h-9 rounded-xl bg-emerald-500 text-white grid place-items-center font-bold">
                J
              </div>
              <div className="cs-chat-user-copy">
                <h3>John Doe</h3>
                <p className="is-online">Active now</p>
              </div>
            </div>
          </div>

          <div className="p-5 min-h-[220px]" data-theme={theme}>
            {PREVIEW_MESSAGES.map((message) => (
              <div
                key={message.id}
                className={`cs-message ${
                  message.isSent ? "cs-message--sent" : ""
                }`}
              >
                <div className="cs-message-content">
                  <div className="cs-message-meta">12:00 PM</div>
                  <div className="cs-bubble">
                    <p>{message.content}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="p-4 border-t" style={{ borderColor: "var(--cs-border)" }}>
            <div className="cs-composer-form">
              <div className="cs-composer-box">
                <input
                  className="cs-composer-input"
                  value="This is a preview"
                  readOnly
                  aria-label="Preview message"
                />
              </div>
              <button className="cs-send-button" type="button" aria-label="Send preview">
                <SendHorizontal size={18} />
              </button>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
};

export default SettingsPage;
