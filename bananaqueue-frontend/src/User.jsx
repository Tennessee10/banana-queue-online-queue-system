import CustomerShell from "./CustomerViews.jsx";

export default function User({ token, user, page, setPage, onLogout }) {
  return <CustomerShell token={token} user={user} page={page} setPage={setPage} onLogout={onLogout} />;
}