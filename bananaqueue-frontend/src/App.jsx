import { useState, useEffect } from "react";
import "./index.css";
import { apiFetch, getSocket, disconnectSocket } from "./helpers.jsx";
import { PublicDisplay }  from "./PublicDisplay.jsx";
import LoginPage          from "./LoginPage.jsx";
import SignUpPage         from "./SignUpPage.jsx";
import User               from "./User.jsx";
import Admin              from "./Admin.jsx";
import Coordinator        from "./Coordinator.jsx";

export default function App() {
  const isDisplay = window.location.pathname === "/display";

  const [token,    setToken]    = useState(localStorage.getItem("bq_token") || "");
  const [user,     setUser]     = useState(null);
  const [page,     setPage]     = useState("dashboard");
  const [authView, setAuthView] = useState("login");

  useEffect(() => {
    if (!token || isDisplay) return;
    apiFetch("/auth/me", "GET", null, token).then(data => {
      if (data._id) {
        setUser(data);
        if (data.role === "staff") setPage("queue");
      } else {
        setToken("");
        localStorage.removeItem("bq_token");
      }
    });
  }, [token, isDisplay]);

  useEffect(() => {
    if (!token || !user) return;
    getSocket(token);
    return () => {};
  }, [token, user]);

  const handleLogin = (t, u) => {
    localStorage.setItem("bq_token", t);
    setToken(t);
    setUser(u);
    setPage(u.role === "staff" ? "queue" : "dashboard");
  };

  const handleLogout = () => {
    disconnectSocket();
    setToken(""); setUser(null); setPage("dashboard");
    localStorage.removeItem("bq_token");
  };

  if (isDisplay) return <PublicDisplay />;

  if (!token || !user) {
    if (authView === "signup") {
      return (
        <SignUpPage
          onSwitch={() => setAuthView("login")}
          onLogin={handleLogin}
        />
      );
    }
    return (
      <LoginPage
        onSwitch={() => setAuthView("signup")}
        onLogin={handleLogin}
      />
    );
  }

  const shellProps = { token, user, page, setPage, onLogout: handleLogout };

  if (user.role === "customer") return <User        {...shellProps} />;
  if (user.role === "staff")    return <Coordinator {...shellProps} />;
  if (user.role === "admin")    return <Admin       {...shellProps} />;

  return (
    <div style={{ padding: 40, color: "#fff" }}>
      <p>Unknown role: {user.role}. Please contact support.</p>
    </div>
  );
}