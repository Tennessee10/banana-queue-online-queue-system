import { useState } from "react";

export function UserMenu({ user, onLogout }) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="user-profile-container">
      <button className="user-trigger" onClick={() => setIsOpen(!isOpen)}>
        <span role="img" aria-label="user">👤</span>
        {user.username || "User"}
        <span style={{ fontSize: '0.7em' }}>▼</span>
      </button>

      {isOpen && (
        <div className="profile-dropdown">
          <div className="dropdown-header">
            <span className="dropdown-name">{user.username}</span>
            <span className="dropdown-email">{user.email}</span>
          </div>
          <button className="signout-btn" onClick={onLogout}>
            <span>↪</span> Sign Out
          </button>
        </div>
      )}
    </div>
  );
}