import { useAuthStore } from "../store/useAuthStore";
import { Link } from "react-router-dom";
import { LogOut, MessageCircleMore, Settings2, UserRound } from "lucide-react";

const Navbar = () => {
  const { logout, authUser } = useAuthStore();

  return (
    <header className="cs-navbar">
      <div className="cs-navbar-inner">
        <Link to="/" className="cs-brand" aria-label="ChatSphere home">
          <span className="cs-brand-mark">
            <MessageCircleMore size={21} strokeWidth={2.2} />
          </span>
          <span className="cs-brand-copy">
            <strong>ChatSphere</strong>
            <small>Conversations, simplified</small>
          </span>
        </Link>

        <nav className="cs-navbar-actions" aria-label="Account navigation">
          <Link to="/settings" className="cs-nav-button" title="Settings">
            <Settings2 size={17} />
            <span>Settings</span>
          </Link>

          {authUser && (
            <>
              <Link to="/profile" className="cs-nav-button" title="Profile">
                <UserRound size={17} />
                <span>Profile</span>
              </Link>

              <button
                type="button"
                className="cs-nav-button cs-nav-button--logout"
                onClick={logout}
                title="Logout"
              >
                <LogOut size={17} />
                <span>Logout</span>
              </button>
            </>
          )}
        </nav>
      </div>
    </header>
  );
};

export default Navbar;
