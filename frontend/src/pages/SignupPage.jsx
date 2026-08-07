import { useState } from "react";
import { useAuthStore } from "../store/useAuthStore";
import {
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  MessageCircleMore,
  User,
} from "lucide-react";
import { Link } from "react-router-dom";
import AuthImagePattern from "../components/authImagePattern";
import toast from "react-hot-toast";

const SignupPage = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    password: "",
  });

  const { signup, isSigningUp } = useAuthStore();

  const validateForm = () => {
    if (!formData.fullName.trim()) return toast.error("FullName is required");
    if (!formData.email.trim()) return toast.error("Email is Required");
    if (!/\S+@\S+\.\S+/.test(formData.email))
      return toast.error("Invalid email format");
    if (!formData.password) return toast.error("Password is required");
    if (formData.password.length < 6)
      return toast.error("Password must be six characters long");

    return true;
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const success = validateForm();

    if (success === true) signup(formData);
  };

  return (
    <main className="cs-auth-page">
      <section className="cs-auth-form-side">
        <div className="cs-auth-card">
          <span className="cs-auth-icon">
            <MessageCircleMore size={23} />
          </span>

          <h1>Create your account.</h1>
          <p>Join ChatSphere and start messaging in seconds.</p>

          <form onSubmit={handleSubmit} className="cs-auth-form">
            <div className="cs-field">
              <label htmlFor="signup-name">Full name</label>
              <div className="cs-field-wrap">
                <User size={18} />
                <input
                  id="signup-name"
                  type="text"
                  className="cs-field-input"
                  placeholder="John Doe"
                  value={formData.fullName}
                  onChange={(event) =>
                    setFormData({ ...formData, fullName: event.target.value })
                  }
                />
              </div>
            </div>

            <div className="cs-field">
              <label htmlFor="signup-email">Email address</label>
              <div className="cs-field-wrap">
                <Mail size={18} />
                <input
                  id="signup-email"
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
              <label htmlFor="signup-password">Password</label>
              <div className="cs-field-wrap">
                <Lock size={18} />
                <input
                  id="signup-password"
                  type={showPassword ? "text" : "password"}
                  className="cs-field-input"
                  placeholder="Minimum 6 characters"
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
              disabled={isSigningUp}
            >
              {isSigningUp ? (
                <>
                  <Loader2 size={18} className="animate-spin" />
                  Creating account…
                </>
              ) : (
                "Create account"
              )}
            </button>
          </form>

          <div className="cs-auth-footer">
            Already have an account? <Link to="/login">Sign in</Link>
          </div>
        </div>
      </section>

      <AuthImagePattern
        title="A cleaner way to stay in touch."
        subtitle="Connect with the people who matter, send photos, and see who is online in a calm, modern messaging space."
      />
    </main>
  );
};

export default SignupPage;
