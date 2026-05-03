import { useState } from "react";

export default function SignUpPage({ onSwitch, onLogin }) {
  const [form, setForm]       = useState({ name: "", email: "", password: "", confirm: "" });
  const [error, setError]     = useState("");
  const [loading, setLoading] = useState(false);

  const set = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (form.password !== form.confirm) return setError("Passwords do not match");
    setLoading(true);

    try {
      const res = await fetch("http://localhost:5000/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name,
          email: form.email,
          password: form.password
        }),
      });

      const contentType = res.headers.get("content-type");
      if (!contentType || !contentType.includes("application/json")) {
        throw new Error("Server did not return JSON. Is the backend running?");
      }

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Registration failed");
      onLogin(data.token, data.user);
    } catch (err) {
      setError(err.message === "Unexpected end of JSON input"
        ? "Server error: No response from backend."
        : err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-brand">
          <h1 className="auth-logo">BananaQue</h1>
          <p className="auth-tagline">Create your account</p>
        </div>

        <form className="auth-form" onSubmit={handleSubmit}>
          {error && <div className="auth-error">{error}</div>}

          <div className="field-group">
            <label className="field-label">Full Name</label>
            <input
              className="field-input"
              type="text"
              value={form.name}
              onChange={set("name")}
              placeholder="Your full name"
              required
            />
          </div>

          <div className="field-group">
            <label className="field-label">Email</label>
            <input
              className="field-input"
              type="email"
              value={form.email}
              onChange={set("email")}
              placeholder="you@example.com"
              required
            />
          </div>

          <div className="field-group">
            <label className="field-label">Password</label>
            <input
              className="field-input"
              type="password"
              value={form.password}
              onChange={set("password")}
              placeholder="Min. 6 characters"
              required
            />
          </div>

          <div className="field-group">
            <label className="field-label">Confirm Password</label>
            <input
              className="field-input"
              type="password"
              value={form.confirm}
              onChange={set("confirm")}
              placeholder="Re-enter your password"
              required
            />
          </div>

          <button className="btn-primary" type="submit" disabled={loading}>
            {loading ? "Creating account…" : "Create Account"}
          </button>
        </form>

        <p className="auth-switch">
          Already have an account?{" "}
          <button className="link-btn" onClick={onSwitch}>Sign In</button>
        </p>
      </div>
    </div>
  );
}