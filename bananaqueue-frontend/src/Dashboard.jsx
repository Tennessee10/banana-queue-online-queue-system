import { CustomerDashboard, CustomerHistory } from "./CustomerViews.jsx";

export { CustomerDashboard, CustomerHistory } from "./CustomerViews.jsx";
export default function Dashboard({ token, user, page, setPage }) {
  if (page === "history") return <CustomerHistory token={token} />;
  return <CustomerDashboard token={token} user={user} setPage={setPage} />;
}