// Maintenance page — shown to everyone except the superadmin while
// the site is in maintenance mode (the config/maintenance document in
// Firestore). English only, in the site's own deep-green + cream
// theme, and it works in light and dark mode. No emoji — the icon is
// the Lucide Wrench.
import { Link } from "react-router-dom";
import { Wrench } from "lucide-react";

// One formatter shared by this page and the Superadmin card, so the
// "expected back" time always reads the same way (Dhaka time).
export function formatMaintenanceUntil(until) {
  if (!until) return "";
  const date = typeof until.toDate === "function" ? until.toDate() : new Date(until);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    timeZone: "Asia/Dhaka",
  });
}

export default function Maintenance({ until, signedIn }) {
  return (
    <div className="container section" style={{ textAlign: "center", paddingTop: "4rem" }}>
      <Wrench size={44} color="var(--accent)" />
      <h1>This website is under maintenance</h1>
      <p style={{ color: "var(--muted)", fontSize: "1.1rem" }}>
        We&apos;re working on something better. Please check back soon.
      </p>
      {until && (
        <p>
          Expected back: <strong>{formatMaintenanceUntil(until)} (Dhaka time)</strong>
        </p>
      )}
      {!signedIn && (
        <p style={{ marginTop: "2rem" }}>
          <Link to="/login">Superadmin sign in</Link>
        </p>
      )}
    </div>
  );
}
