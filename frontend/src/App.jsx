import React, { useEffect } from "react";
import Navbar from "./components/Navbar";
import { Navigate, Route, Routes } from "react-router-dom";
import { useAuthStore } from "./store/useAuthStore";
import { LoaderCircle } from "lucide-react";
import { Toaster } from "react-hot-toast";
import { useThemeStore } from "./store/useThemeStore";
import HomePage from "./pages/HomePage";
import SignupPage from "./pages/SignupPage";
import LoginPage from "./pages/LoginPage";
import SettingsPage from "./pages/SettingsPage";
import ProfilePage from "./pages/ProfilePage";

const DARK_THEMES = new Set([
  "dark",
  "night",
  "black",
  "business",
  "dim",
  "dracula",
  "coffee",
  "luxury",
  "forest",
  "sunset",
]);

const App = () => {
  const { authUser, checkAuth, isCheckingAuth } = useAuthStore();
  const { theme } = useThemeStore();

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  useEffect(() => {
    const html = document.documentElement;
    const body = document.body;
    const themeColor = document.querySelector('meta[name="theme-color"]');

    html.setAttribute("data-theme", theme);
    body.setAttribute("data-theme", theme);

    if (themeColor) {
      themeColor.setAttribute(
        "content",
        DARK_THEMES.has(theme) ? "#0a0f16" : "#eef2f6",
      );
    }
  }, [theme]);

  if (isCheckingAuth && !authUser) {
    return (
      <div
        data-theme={theme}
        className="cs-app-root min-h-screen grid place-items-center"
        style={{ background: "var(--cs-page)", color: "var(--cs-ink)" }}
      >
        <div className="text-center">
          <LoaderCircle className="size-9 animate-spin mx-auto text-emerald-500" />
          <p className="mt-3 text-sm opacity-60">Opening ChatSphere…</p>
        </div>
      </div>
    );
  }

  return (
    <div data-theme={theme} className="cs-app-root">
      <Navbar />

      <Routes>
        <Route
          path="/"
          element={authUser ? <HomePage /> : <Navigate to="/login" />}
        />
        <Route
          path="/signup"
          element={!authUser ? <SignupPage /> : <Navigate to="/" />}
        />
        <Route
          path="/login"
          element={!authUser ? <LoginPage /> : <Navigate to="/" />}
        />
        <Route path="/settings" element={<SettingsPage />} />
        <Route
          path="/profile"
          element={authUser ? <ProfilePage /> : <Navigate to="/login" />}
        />
      </Routes>

      <Toaster
        position="top-right"
        toastOptions={{
          duration: 3500,
          style: {
            borderRadius: "14px",
            background: "var(--cs-panel)",
            color: "var(--cs-ink)",
            border: "1px solid var(--cs-border)",
            boxShadow: "var(--cs-shadow-soft)",
            fontSize: "13px",
          },
        }}
      />
    </div>
  );
};

export default App;
