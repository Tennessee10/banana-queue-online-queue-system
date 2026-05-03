import { Sidebar }          from "./Sidebar.jsx";
import { NotificationBell } from "./NotificationBell.jsx";
import { QueuePage }        from "./QueuePage.jsx";
import {
  AdminDashboard, ManageService, ManageUsers,
}                           from "./AdminViews.jsx";

export default function Admin({ token, user, page, setPage, onLogout }) {
  return (
    <div className="app-layout">
      <Sidebar user={user} page={page} setPage={setPage} onLogout={onLogout} />
      <div className="main-content">
        <div className="topbar">
          <span className="topbar-brand">BananaQue</span>
          <NotificationBell token={token} user={user} />
        </div>
        <AdminContent token={token} user={user} page={page} setPage={setPage} />
      </div>
    </div>
  );
}

function AdminContent({ token, user, page, setPage }) {
  if (page === "cashier")  return <QueuePage token={token} user={user} deptName="Cashier"  />;
  if (page === "clinic")   return <QueuePage token={token} user={user} deptName="Clinic"   />;
  if (page === "auditing") return <QueuePage token={token} user={user} deptName="Auditing" />;
  if (page === "service")  return <ManageService token={token} />;
  if (page === "users")    return <ManageUsers    token={token} />;
  return <AdminDashboard token={token} setPage={setPage} />;
}