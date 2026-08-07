import { useState } from "react";
import { useAuthStore } from "../store/useAuthStore";
import {
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  MessageCircleMore,
} from "lucide-react";
import { Link } from "react-router-dom";
import AuthImagePattern from "../components/authImagePattern";

const LoginPage = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const { login, isLoggingIn } = useAuthStore();

  const handleSubmit = (event) => {
    event.preventDefault();
    login(formData);
  };

  return (
    <main className="cs-auth-page">
      <section className="cs-auth-form-side">
        <div className="cs-auth-card">
          <span className="cs-auth-icon">
            <MessageCircleMore size={23} />
          </span>

          <h1>Welcome back.</h1>
          <p>Sign in and continue your conversations.</p>

          <form onSubmit={handleSubmit} className="cs-auth-form">
            <div className="cs-field">
              <label htmlFor="login-email">Email address</label>
              <div className="cs-field-wrap">
                <Mail size={18} />
                <input
                  id="login-email"
                  type="email"
                  className="cs-field-input"
                  placeholder="you@example.com"
                  value={formData.email}
                  onChange={(event) =>
                    setFormData({ ...formData, email: event.target.value })
                  }
                />
              </div>
            </div>

            <div className="cs-field">
              <label htmlFor="login-password">Password</label>
              <div className="cs-field-wrap">
                <Lock size={18} />
                <input
                  id="login-password"
                  type={showPassword ? "text" : "password"}
                  className="cs-field-input"
                  placeholder="••••••••"
                  value={formData.password}
                  onChange={(event) =>
                    setFormData({ ...formData, password: event.target.value })
                  }
                />
                <button
                  type="button"
                  className="cs-field-action"
                  onClick={() => setShowPassword((value) => !value)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="cs-auth-submit"
              disabled={isLoggingIn}
            >
              {isLoggingIn ? (
                <>
                  <Loader2 size={18} className="animate-spin" />
                  Signing in…
                </>
              ) : (
                "Sign in"
              )}
            </button>
          </form>

          <div className="cs-auth-footer">
            Don&apos;t have an account?{" "}
            <Link to="/signup">Create account</Link>
          </div>
        </div>
      </section>

      <AuthImagePattern
        title="Stay connected without the clutter."
        subtitle="A focused messaging experience for catching up, sharing moments, and keeping important conversations close."
      />
    </main>
  );
};

export default LoginPage;
