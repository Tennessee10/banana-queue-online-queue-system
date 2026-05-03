import { useState, useEffect, useCallback, useRef } from "react";
import { apiFetch, getSocket } from "./helpers.jsx";

// DESIGN TOKENS 
const F = {
  sidebar:              "#1a1a3e",
  sidebarSub:           "#a0a0c0",
  activeBg:             "#2d2d6b",
  topbar:               "#12122e",
  mainBg:               "#0e0e27",
  cardBg:               "#1e1e4a",
  cardBorder:           "#2e2e6a",
  accentGold:           "#c9a227",
  accentYellow:         "#f5c518",
  subtitlePurple:       "#7b7bcc",
  activeQueueBg:        "#2a2a6a",
  activeQueueBorder:    "#3a3a8a",
  servingBadge:         "#c9a227",
  cancelBtn:            "#cc3333",
  historyCardBg:        "#1e1e4a",
  historyBorder:        "#2e2e6a",
  inputBg:              "#2a2a5a",
  inputBorder:          "#3a3a7a",
  modalBg:              "#1a1a45",
  modalBorder:          "#2e2e70",
  cancelQueueBtnBg:     "#2a2a6a",
  cancelQueueBtnBorder: "#4a4a9a",
  dropdownBg:           "#1e1e4a",
  dropdownBorder:       "#3a3a7a",
  dropdownHover:        "#2a2a6a",
};

// ICONS

function CashierIcon() {
  return (
    <svg width="36" height="36" viewBox="0 0 36 36" fill="none">
      <circle cx="18" cy="10" r="5" fill={F.accentGold} />
      <circle cx="10" cy="14" r="4" fill={F.accentGold} opacity="0.7" />
      <circle cx="26" cy="14" r="4" fill={F.accentGold} opacity="0.7" />
      <path d="M4 28c0-5 6-8 14-8s14 3 14 8"
        stroke={F.accentGold} strokeWidth="2.5" fill="none" strokeLinecap="round" />
    </svg>
  );
}

function FolderIcon({ color = "#fff" }) {
  return (
    <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
      <path d="M3 8a2 2 0 012-2h8l3 3h11a2 2 0 012 2v12a2 2 0 01-2 2H5a2 2 0 01-2-2V8z"
        stroke={color} strokeWidth="2" fill="none" />
    </svg>
  );
}

function ClockIcon({ color = "#fff" }) {
  return (
    <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
      <circle cx="16" cy="16" r="11" stroke={color} strokeWidth="2" fill="none" />
      <path d="M16 9v7l4 4" stroke={color} strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

// QUEUE TILES 

const TILES = [
  { key: "cashier",  label: "Cashier Queue",  icon: <CashierIcon />, deptName: "Cashier"  },
  { key: "auditing", label: "Auditing Queue",  icon: <FolderIcon />,  deptName: "Auditing" },
  { key: "clinic",   label: "Clinic Queue",    icon: <FolderIcon />,  deptName: "Clinic"   },
  { key: "history",  label: "View History",    icon: <ClockIcon />,   deptName: null       },
];

// USER DROPDOWN 

function UserDropdown({ user, onLogout }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const handler = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const displayName = user?.name || user?.username || "Username";

  return (
    <div ref={ref} style={{ position: "relative" }}>
      <button
        onClick={() => setOpen(o => !o)}
        style={{
          display: "flex", alignItems: "center", gap: 8,
          background: "transparent", border: "none", cursor: "pointer",
          padding: "6px 10px", borderRadius: 8,
          transition: "background 0.15s", fontFamily: "inherit",
        }}
        onMouseEnter={e => e.currentTarget.style.background = "rgba(255,255,255,0.07)"}
        onMouseLeave={e => e.currentTarget.style.background = "transparent"}
      >
        <div style={{
          width: 30, height: 30, borderRadius: "50%",
          border: "2px solid rgba(255,255,255,0.6)",
          display: "flex", alignItems: "center", justifyContent: "center",
          fontSize: 14, color: "#fff", flexShrink: 0,
        }}>👤</div>
        <span style={{ color: "#fff", fontSize: 14, fontWeight: 500 }}>{displayName}</span>
        <span style={{
          color: F.subtitlePurple, fontSize: 9, marginLeft: 2,
          transform: open ? "rotate(180deg)" : "rotate(0deg)",
          transition: "transform 0.2s", display: "inline-block",
        }}>▼</span>
      </button>

      {open && (
        <div style={{
          position: "absolute", top: "calc(100% + 6px)", right: 0,
          background: F.dropdownBg, border: `1px solid ${F.dropdownBorder}`,
          borderRadius: 10, minWidth: 210,
          boxShadow: "0 8px 32px rgba(0,0,0,0.6)", zIndex: 200, overflow: "hidden",
        }}>
          <div style={{ padding: "14px 16px", borderBottom: `1px solid ${F.dropdownBorder}` }}>
            <div style={{ color: "#fff", fontWeight: 700, fontSize: 14 }}>{displayName}</div>
            {user?.email && (
              <div style={{ color: F.subtitlePurple, fontSize: 11, marginTop: 2 }}>{user.email}</div>
            )}
            <div style={{
              display: "inline-block", marginTop: 8,
              background: "rgba(201,162,39,0.18)", color: F.accentGold,
              fontSize: 10, fontWeight: 700, padding: "2px 8px",
              borderRadius: 4, textTransform: "capitalize",
            }}>
              {user?.role || "customer"}
            </div>
          </div>
          <button
            onClick={() => { setOpen(false); onLogout(); }}
            style={{
              display: "flex", alignItems: "center", gap: 10,
              width: "100%", padding: "12px 16px",
              background: "transparent", border: "none",
              color: "#ff6b6b", fontSize: 13, fontWeight: 600,
              cursor: "pointer", textAlign: "left", fontFamily: "inherit",
              transition: "background 0.15s",
            }}
            onMouseEnter={e => e.currentTarget.style.background = F.dropdownHover}
            onMouseLeave={e => e.currentTarget.style.background = "transparent"}
          >
            <span style={{ fontSize: 15 }}>↪</span> Sign Out
          </button>
        </div>
      )}
    </div>
  );
}

// SIDEBAR 

function Sidebar({ page, setPage }) {
  return (
    <div style={{
      width: 148, minHeight: "100vh", background: F.sidebar,
      display: "flex", flexDirection: "column", flexShrink: 0,
    }}>
      <div style={{
        padding: "18px 20px 24px", fontWeight: 800, fontSize: 18,
        color: "#fff", letterSpacing: 0.3,
        borderBottom: "1px solid rgba(255,255,255,0.07)",
      }}>
        BananaQue
      </div>
      <nav style={{ padding: "16px 0", flex: 1 }}>
        {[
          { key: "dashboard", label: "Dashboard" },
          { key: "history",   label: "History"   },
        ].map(({ key, label }) => (
          <button key={key} onClick={() => setPage(key)} style={{
            display: "block", width: "100%", textAlign: "left",
            padding: "10px 20px",
            background: page === key ? F.activeBg : "transparent",
            color: page === key ? "#fff" : F.sidebarSub,
            fontWeight: page === key ? 700 : 400,
            fontSize: 14, border: "none", cursor: "pointer",
            fontFamily: "inherit", transition: "background 0.15s",
          }}>
            {label}
          </button>
        ))}
      </nav>
    </div>
  );
}

// TOPBAR 

function Topbar({ user, onLogout }) {
  return (
    <div style={{
      height: 52, background: F.topbar,
      display: "flex", alignItems: "center", justifyContent: "flex-end",
      padding: "0 20px", borderBottom: "1px solid rgba(255,255,255,0.05)", flexShrink: 0,
    }}>
      <UserDropdown user={user} onLogout={onLogout} />
    </div>
  );
}

// JOIN QUEUE MODAL 

function JoinQueueModal({ deptName, user, token, onClose, onJoined }) {
  const [name,     setName]     = useState(user?.name || user?.username || "");
  const [purpose,  setPurpose]  = useState("");
  const [purposes, setPurposes] = useState([]);
  const [queueId,  setQueueId]  = useState(null);
  const [loading,  setLoading]  = useState(false);
  const [fetching, setFetching] = useState(true);
  const [error,    setError]    = useState("");

  // Load queue metadata to get the real _id for this department
  useEffect(() => {
    setFetching(true);
    apiFetch("/queues", "GET", null, token)
      .then(queues => {
        if (!Array.isArray(queues)) {
          setError("Could not load queue data.");
          return;
        }
        const match = queues.find(q =>
          (q.department?.name || "").toLowerCase() === deptName.toLowerCase()
        );
        if (!match) {
          setError(`No queue found for "${deptName}".`);
          return;
        }
        if (!match.isActive) {
          setError(`The ${deptName} queue is currently disabled.`);
          return;
        }
        setQueueId(match._id);
        setPurposes(
          Array.isArray(match.purposes) && match.purposes.length > 0
            ? match.purposes
            : ["Inquiry", "Payment", "Consultation", "Other"]
        );
      })
      .catch(() => setError("Failed to load queue. Is the backend running?"))
      .finally(() => setFetching(false));
  }, [deptName, token]);

  const handleJoin = async () => {
    if (!name.trim()) return setError("Please enter your name.");
    if (!purpose)     return setError("Please select a purpose.");
    if (!queueId)     return setError("Queue unavailable. Please try again.");

    setLoading(true);
    setError("");

    try {
      // CORRECT ROUTE: POST /entries/join
      const res = await apiFetch("/entries/join", "POST", {
        queueId,
        name: name.trim(),
        purpose,
      }, token);

      // Success: backend returns the new entry document
      if (res._id || res.queueNumber !== undefined) {
        onJoined();
        onClose();
      } else {
        setError(res.message || "Failed to join queue. Please try again.");
      }
    } catch {
      setError("Network error. Is the backend running?");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        position: "fixed", inset: 0, background: "rgba(0,0,0,0.45)",
        display: "flex", alignItems: "center", justifyContent: "center", zIndex: 100,
      }}
      onClick={e => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div style={{
        background: F.modalBg, border: `1px solid ${F.modalBorder}`,
        borderRadius: 10, padding: "28px 32px", width: 340, maxWidth: "90vw",
      }}>
        <h3 style={{ color: "#fff", fontSize: 16, fontWeight: 700, marginBottom: 4 }}>
          Join {deptName} Queue
        </h3>
        <p style={{ color: F.subtitlePurple, fontSize: 12, marginBottom: 16 }}>
          Fill in the details below before joining the queue.
        </p>

        {error && (
          <div style={{
            color: "#ff6b6b", fontSize: 12, marginBottom: 12,
            padding: "8px 12px", background: "rgba(255,107,107,0.1)",
            borderRadius: 6, border: "1px solid rgba(255,107,107,0.2)",
          }}>
            {error}
          </div>
        )}

        <label style={{ color: "#fff", fontSize: 12, display: "block", marginBottom: 6 }}>
          Name
        </label>
        <input
          value={name}
          onChange={e => setName(e.target.value)}
          placeholder="Enter your name"
          disabled={fetching}
          style={{
            width: "100%", background: F.inputBg, border: `1px solid ${F.inputBorder}`,
            borderRadius: 6, padding: "9px 12px", color: "#fff", fontSize: 13,
            marginBottom: 16, outline: "none", boxSizing: "border-box", fontFamily: "inherit",
          }}
        />

        <label style={{ color: "#fff", fontSize: 12, display: "block", marginBottom: 6 }}>
          Purpose
        </label>
        <div style={{ position: "relative", marginBottom: 24 }}>
          <select
            value={purpose}
            onChange={e => setPurpose(e.target.value)}
            disabled={fetching || purposes.length === 0}
            style={{
              width: "100%", background: F.inputBg, border: `1px solid ${F.inputBorder}`,
              borderRadius: 6, padding: "9px 32px 9px 12px",
              color: purpose ? "#fff" : F.subtitlePurple,
              fontSize: 13, outline: "none", appearance: "none",
              cursor: "pointer", boxSizing: "border-box", fontFamily: "inherit",
            }}
          >
            <option value="" disabled>
              {fetching ? "Loading…" : "Select a purpose"}
            </option>
            {purposes.map(p => (
              <option key={p} value={p} style={{ background: F.modalBg }}>{p}</option>
            ))}
          </select>
          <span style={{
            position: "absolute", right: 12, top: "50%",
            transform: "translateY(-50%)", color: "#fff", fontSize: 10, pointerEvents: "none",
          }}>▼</span>
        </div>

        <div style={{ display: "flex", gap: 10 }}>
          <button
            onClick={handleJoin}
            disabled={loading || fetching}
            style={{
              flex: 1, background: F.accentYellow, color: "#1a1a2e",
              border: "none", borderRadius: 6, padding: "10px 0",
              fontWeight: 700, fontSize: 13,
              cursor: (loading || fetching) ? "not-allowed" : "pointer",
              opacity: (loading || fetching) ? 0.7 : 1, fontFamily: "inherit",
            }}
          >
            {loading ? "Joining…" : "Join Queue"}
          </button>
          <button
            onClick={onClose}
            style={{
              flex: 1, background: F.cancelQueueBtnBg, color: "#fff",
              border: `1px solid ${F.cancelQueueBtnBorder}`,
              borderRadius: 6, padding: "10px 0",
              fontWeight: 600, fontSize: 13, cursor: "pointer", fontFamily: "inherit",
            }}
          >
            Cancel Queue
          </button>
        </div>
      </div>
    </div>
  );
}

// ACTIVE QUEUE CARD 

function ActiveQueueCard({ entry, token, onCancelled }) {
  const [loading, setLoading] = useState(false);

  const cancel = async () => {
    if (!window.confirm("Cancel your queue position?")) return;
    setLoading(true);
    try {
      // CORRECT ROUTE: DELETE /entries/cancel
      await apiFetch("/entries/cancel", "DELETE", null, token);
      onCancelled();
    } catch { /* socket will refresh */ }
    setLoading(false);
  };

  const num    = String(entry.queueNumber ?? entry.number ?? 1).padStart(3, "0");
  const dept   = entry.department?.name || entry.deptName || "Queue";
  const status = entry.status || "serving";

  return (
    <div style={{
      background: F.activeQueueBg, border: `1px solid ${F.activeQueueBorder}`,
      borderRadius: 8, padding: "14px 16px", width: 230,
    }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 4 }}>
        <span style={{ color: "#fff", fontWeight: 700, fontSize: 16 }}>#{num}</span>
        <span style={{
          background: F.servingBadge, color: "#1a1a2e",
          fontSize: 10, fontWeight: 700, padding: "2px 8px",
          borderRadius: 4, textTransform: "capitalize",
        }}>
          {status.charAt(0).toUpperCase() + status.slice(1)}
        </span>
      </div>
      <div style={{ color: F.subtitlePurple, fontSize: 11, marginBottom: 12 }}>
        Service: {dept}
      </div>
      <button
        onClick={cancel} disabled={loading}
        style={{
          width: "100%", background: F.cancelBtn, color: "#fff",
          border: "none", borderRadius: 5, padding: "7px 0",
          fontSize: 12, fontWeight: 600,
          cursor: loading ? "not-allowed" : "pointer",
          opacity: loading ? 0.7 : 1, fontFamily: "inherit",
        }}
      >
        {loading ? "Cancelling…" : "Cancel Queue"}
      </button>
    </div>
  );
}

// CUSTOMER DASHBOARD 

export function CustomerDashboard({ token, user, setPage }) {
  const [activeEntries, setActiveEntries] = useState([]);
  const [joinTarget,    setJoinTarget]    = useState(null);

  const loadActive = useCallback(async () => {
    // CORRECT ROUTE: GET /entries/my
    const data = await apiFetch("/entries/my", "GET", null, token);
    if (Array.isArray(data)) {
      setActiveEntries(data.filter(e => e.status !== "done" && e.status !== "cancelled"));
    } else if (data && !Array.isArray(data) && data._id) {
      // Some backends return a single object instead of array
      const status = data.status;
      if (status !== "done" && status !== "cancelled") {
        setActiveEntries([data]);
      } else {
        setActiveEntries([]);
      }
    } else {
      setActiveEntries([]);
    }
  }, [token]);

  useEffect(() => { loadActive(); }, [loadActive]);

  useEffect(() => {
    const socket = getSocket(token);
    socket.on("queueUpdated", loadActive);
    socket.on("entryUpdated", loadActive);
    return () => {
      socket.off("queueUpdated", loadActive);
      socket.off("entryUpdated", loadActive);
    };
  }, [loadActive, token]);

  return (
    <div style={{ flex: 1, background: F.mainBg, minHeight: "100vh", padding: "28px 32px" }}>
      <h2 style={{ color: "#fff", fontSize: 22, fontWeight: 800, marginBottom: 4 }}>Dashboard</h2>
      <p style={{ color: F.subtitlePurple, fontSize: 13, marginBottom: 24 }}>
        Select a queue to join or view your active queues.
      </p>

      {/* Queue tiles */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12, marginBottom: 32 }}>
        {TILES.map(tile => (
          <button
            key={tile.key}
            onClick={() => {
              if (tile.key === "history") setPage("history");
              else setJoinTarget(tile.deptName);
            }}
            style={{
              background: F.cardBg, border: `1px solid ${F.cardBorder}`,
              borderRadius: 8, padding: "20px 12px 16px",
              display: "flex", flexDirection: "column", alignItems: "center", gap: 10,
              cursor: "pointer", transition: "border-color 0.15s, background 0.15s",
            }}
            onMouseEnter={e => {
              e.currentTarget.style.borderColor = F.accentYellow;
              e.currentTarget.style.background  = "#252560";
            }}
            onMouseLeave={e => {
              e.currentTarget.style.borderColor = F.cardBorder;
              e.currentTarget.style.background  = F.cardBg;
            }}
          >
            {tile.icon}
            <span style={{ color: "#fff", fontSize: 12, fontWeight: 500, textAlign: "center" }}>
              {tile.label}
            </span>
          </button>
        ))}
      </div>

      {/* Active queues */}
      <h3 style={{ color: "#fff", fontSize: 16, fontWeight: 700, marginBottom: 6 }}>
        Your Active Queues
      </h3>
      {activeEntries.length === 0 ? (
        <p style={{ color: F.subtitlePurple, fontSize: 13 }}>
          No active queues. Select one above to join
        </p>
      ) : (
        <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
          {activeEntries.map(entry => (
            <ActiveQueueCard key={entry._id} entry={entry} token={token} onCancelled={loadActive} />
          ))}
        </div>
      )}

      {joinTarget && (
        <JoinQueueModal
          deptName={joinTarget}
          user={user}
          token={token}
          onClose={() => setJoinTarget(null)}
          onJoined={loadActive}
        />
      )}
    </div>
  );
}

//CUSTOMER HISTORY 

export function CustomerHistory({ token }) {
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // CORRECT ROUTE: GET /entries/my/history
    apiFetch("/entries/my/history", "GET", null, token).then(data => {
      if (Array.isArray(data)) setEntries(data);
      setLoading(false);
    });
  }, [token]);

  const formatDate = (iso) => {
    if (!iso) return "";
    const d = new Date(iso);
    return `${d.getMonth() + 1}/${d.getDate()}/${String(d.getFullYear()).slice(2)}`;
  };

  return (
    <div style={{ flex: 1, background: F.mainBg, minHeight: "100vh", padding: "28px 32px" }}>
      <h2 style={{ color: "#fff", fontSize: 22, fontWeight: 800, marginBottom: 4 }}>History</h2>
      <p style={{ color: F.subtitlePurple, fontSize: 13, marginBottom: 24 }}>
        Your past queue entries.
      </p>

      {loading && <p style={{ color: F.subtitlePurple, fontSize: 13 }}>Loading…</p>}
      {!loading && entries.length === 0 && (
        <p style={{ color: F.subtitlePurple, fontSize: 13 }}>No history yet.</p>
      )}

      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        {entries.map(entry => {
          const dept   = entry.department?.name || entry.deptName || "Queue";
          const num    = String(entry.queueNumber ?? entry.number ?? 1).padStart(3, "0");
          const status = entry.status || "serving";
          return (
            <div key={entry._id} style={{
              background: F.historyCardBg, border: `1px solid ${F.historyBorder}`,
              borderRadius: 7, padding: "12px 16px",
              display: "flex", alignItems: "center", justifyContent: "space-between",
            }}>
              <div>
                <div style={{ color: "#fff", fontSize: 14, fontWeight: 600, marginBottom: 3 }}>
                  {dept} - #{num}
                </div>
                <div style={{ color: F.subtitlePurple, fontSize: 11 }}>
                  {formatDate(entry.createdAt)}
                </div>
              </div>
              <span style={{
                background: F.servingBadge, color: "#1a1a2e",
                fontSize: 10, fontWeight: 700, padding: "3px 10px",
                borderRadius: 4, whiteSpace: "nowrap",
              }}>
                {status.charAt(0).toUpperCase() + status.slice(1)}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// FULL CUSTOMER SHELL 
export default function CustomerShell({ token, user, page, setPage, onLogout }) {
  return (
    <div style={{ display: "flex", height: "100vh", background: F.mainBg }}>
      <Sidebar page={page} setPage={setPage} />
      <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}>
        <Topbar user={user} onLogout={onLogout} />
        <div style={{ flex: 1, overflowY: "auto" }}>
          {page === "history"
            ? <CustomerHistory token={token} />
            : <CustomerDashboard token={token} user={user} setPage={setPage} />
          }
        </div>
      </div>
    </div>
  );
}
