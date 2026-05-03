import { Sidebar }          from "./Sidebar.jsx";
import { NotificationBell } from "./NotificationBell.jsx";
import { QueuePage }        from "./QueuePage.jsx";

export default function Coordinator({ token, user, page, setPage, onLogout }) {
  return (
    <div className="app-layout">
      <Sidebar user={user} page={page} setPage={setPage} onLogout={onLogout} />
      <div className="main-content">
        <div className="topbar">
          <span className="topbar-brand">BananaQue</span>
          <NotificationBell token={token} user={user} />
        </div>
        <CoordinatorContent token={token} user={user} />
      </div>
    </div>
  );
}

function CoordinatorContent({ token, user }) {
  if (user.department?.name) {
    return <QueuePage token={token} user={user} deptName={user.department.name} />;
  }
  return (
    <div className="no-dept">
      <p>No department assigned. Contact admin.</p>
    </div>
  );
}