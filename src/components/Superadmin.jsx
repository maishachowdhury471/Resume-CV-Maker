// Superadmin pages (Maisha, 2026-12-02): the old single long
// /superadmin page is split into four pages — Overview (stats only),
// Users (users table), Payments (Pro + Humanize tables) and CVs (CVs
// per template + Recent CVs). Every page has the same superadmin gate
// and the same tab row at the top. Each page loads only the data it
// shows. The Maintenance card and the Ads manager stay on the
// Overview page — they are superadmin tools, and removing them would
// leave no way to turn maintenance on or to manage ads.
// CRITICAL (bug fix 2026-12-02, commit 5ce6e10f): the Users query
// MUST order by createdAt desc, NEVER by lastSeen desc — Firestore
// orderBy drops documents that lack the field entirely, which is
// exactly why the affiliate-referred user was missing from the list
// while the count said 4.
import { useEffect, useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { Sparkles } from "lucide-react";
import {
  collection, query, orderBy, getDocs, doc, setDoc,
  serverTimestamp, Timestamp, getCountFromServer, onSnapshot,
} from "firebase/firestore";
import { db, SUPERADMIN_EMAIL } from "../firebase";
import { TEMPLATES } from "../data";
import { formatMaintenanceUntil } from "./Maintenance";
import { PageLoader, LoadError } from "./LoadingState";
import { AdsManager } from "./Dashboard";

function fmtTime(ts) {
  if (!ts) return "—";
  try {
    return ts.toDate().toLocaleString();
  } catch {
    return "—";
  }
}

const TABS = [
  { to: "/superadmin", label: "Overview", end: true },
  { to: "/superadmin/users", label: "Users" },
  { to: "/superadmin/payments", label: "Payments" },
  { to: "/superadmin/cvs", label: "CVs" },
];

function SuperadminTabs() {
  return (
    <nav className="superadmin-tabs" aria-label="Superadmin">
      {TABS.map((t) => (
        <NavLink
          key={t.to}
          to={t.to}
          end={t.end}
          className={({ isActive }) => "btn ghost small" + (isActive ? " tab-active" : "")}
        >
          {t.label}
        </NavLink>
      ))}
    </nav>
  );
}

function SuperadminGate() {
  return (
    <div className="container section">
      <h2>Superadmin</h2>
      <p style={{ color: "var(--muted)" }}>Only the superadmin account can see this page.</p>
      <Link className="btn ghost" to="/dashboard">Back to my dashboard</Link>
    </div>
  );
}

function SuperadminShell({ user, children }) {
  if (!user || user.email !== SUPERADMIN_EMAIL) return <SuperadminGate />;
  return (
    <div className="container section">
      <h2 style={{ textAlign: "left" }}>Superadmin</h2>
      <SuperadminTabs />
      {children}
    </div>
  );
}

export function SuperadminOverview({ user }) {
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [reloadKey, setReloadKey] = useState(0);
  const [maint, setMaint] = useState(null);
  const [maintNow, setMaintNow] = useState(Date.now());
  const [maintMsg, setMaintMsg] = useState("");
  const [maintBusy, setMaintBusy] = useState(false);

  // Maintenance mode state, live from Firestore (config/maintenance).
  // The clock re-checks every 30 seconds, so "Expired" shows on time
  // even though the document itself does not change when time runs out.
  useEffect(() => {
    if (!user || user.email !== SUPERADMIN_EMAIL) return undefined;
    const unsub = onSnapshot(
      doc(db, "config", "maintenance"),
      (snap) => setMaint(snap.exists() ? snap.data() : null),
      () => setMaint(null)
    );
    const timer = window.setInterval(() => setMaintNow(Date.now()), 30000);
    return () => { unsub(); window.clearInterval(timer); };
  }, [user]);

  const maintUntil = maint?.until
    ? (typeof maint.until.toDate === "function" ? maint.until.toDate() : new Date(maint.until))
    : null;
  const maintActive = Boolean(maint?.enabled) && (!maintUntil || maintUntil.getTime() > maintNow);
  const maintExpired = Boolean(maint?.enabled) && maintUntil && maintUntil.getTime() <= maintNow;

  const turnMaintenanceOn = async (minutes) => {
    setMaintMsg("");
    setMaintBusy(true);
    try {
      await setDoc(doc(db, "config", "maintenance"), {
        enabled: true,
        until: Timestamp.fromDate(new Date(Date.now() + minutes * 60 * 1000)),
        updatedAt: serverTimestamp(),
        updatedBy: user.email,
      });
      setMaintMsg("Maintenance mode is ON.");
    } catch (e) {
      setMaintMsg("Could not turn on maintenance. " + e.message);
    } finally {
      setMaintBusy(false);
    }
  };

  const turnMaintenanceOff = async () => {
    setMaintMsg("");
    setMaintBusy(true);
    try {
      await setDoc(doc(db, "config", "maintenance"), {
        enabled: false,
        until: null,
        updatedAt: serverTimestamp(),
        updatedBy: user.email,
      });
      setMaintMsg("Maintenance mode is OFF.");
    } catch (e) {
      setMaintMsg("Could not turn off maintenance. " + e.message);
    } finally {
      setMaintBusy(false);
    }
  };

  useEffect(() => {
    if (!user || user.email !== SUPERADMIN_EMAIL) { setLoading(false); return; }
    setLoading(true);
    setError("");
    (async () => {
      try {
        const [uCount, cCount] = await Promise.all([
          getCountFromServer(collection(db, "users")),
          getCountFromServer(collection(db, "cvs")),
        ]);
        const uSnap = await getDocs(query(collection(db, "users"), orderBy("createdAt", "desc")));
        const userList = uSnap.docs.map((d) => ({ id: d.id, ...d.data() }));
        const cSnap = await getDocs(query(collection(db, "cvs"), orderBy("updatedAt", "desc")));
        const cvList = cSnap.docs.map((d) => ({ id: d.id, ...d.data() }));
        const perTemplate = {};
        cvList.forEach((c) => {
          perTemplate[c.templateId || "unknown"] = (perTemplate[c.templateId || "unknown"] || 0) + 1;
        });
        setStats({ users: uCount.data().count, cvs: cCount.data().count, perTemplate });
        setUsers(userList);
      } catch (e) {
        setError("Could not load superadmin data. " + e.message);
      } finally {
        setLoading(false);
      }
    })();
  }, [user, reloadKey]);

  return (
    <SuperadminShell user={user}>
      {error && <LoadError message={error} onRetry={() => setReloadKey((k) => k + 1)} />}
      {loading ? (
        <PageLoader label="Loading superadmin data…" />
      ) : stats && (
        <>
          <div className="stat-grid">
            <div className="stat"><div className="v">{stats.users}</div><div className="l">Total users</div></div>
            <div className="stat"><div className="v">{stats.cvs}</div><div className="l">Total CVs / Resumes</div></div>
            <div className="stat"><div className="v">{TEMPLATES.length}</div><div className="l">Templates</div></div>
            <div className="stat"><div className="v">{Object.keys(stats.perTemplate).length}</div><div className="l">Templates in use</div></div>
            <div className="stat"><div className="v">{users.filter((u) => u.proUntil && u.proUntil.toDate && u.proUntil.toDate() > new Date()).length}</div><div className="l">Pro users now</div></div>
            <div className="stat"><div className="v">{users.filter((u) => u.humanizeUntil && u.humanizeUntil.toDate && u.humanizeUntil.toDate() > new Date()).length}</div><div className="l">Humanize users now</div></div>
          </div>
          <div className="card" style={{ marginBottom: "1.5rem" }}>
            <h3>Maintenance mode</h3>
            <p>
              Status:{" "}
              <strong>
                {maintActive
                  ? `On${maintUntil ? ` until ${formatMaintenanceUntil(maintUntil)}` : ""}`
                  : maintExpired
                    ? "Expired — the time ran out, so the site is open again"
                    : "Off"}
              </strong>
            </p>
            <p style={{ color: "var(--muted)" }}>
              While maintenance is on, everyone except you sees the
              maintenance page. You can still use the whole site. It
              turns off by itself when the time ends, or turn it off
              now.
            </p>
            <div style={{ display: "flex", gap: "0.6rem", flexWrap: "wrap" }}>
              {[
                { label: "30 minutes", minutes: 30 },
                { label: "1 hour", minutes: 60 },
                { label: "2 hours", minutes: 120 },
                { label: "3 hours", minutes: 180 },
                { label: "1 day", minutes: 1440 },
                { label: "3 days", minutes: 4320 },
                { label: "7 days", minutes: 10080 },
              ].map((d) => (
                <button
                  key={d.label}
                  type="button"
                  className="btn small"
                  disabled={maintBusy}
                  onClick={() => turnMaintenanceOn(d.minutes)}
                >
                  {d.label}
                </button>
              ))}
              <button
                type="button"
                className="btn ghost small"
                disabled={maintBusy || (!maint?.enabled && !maintExpired)}
                onClick={turnMaintenanceOff}
              >
                Turn off maintenance
              </button>
            </div>
            {maintMsg && <p style={{ marginTop: "0.8rem" }}>{maintMsg}</p>}
          </div>
          <AdsManager user={user} />
        </>
      )}
    </SuperadminShell>
  );
}

export function SuperadminUsers({ user }) {
  const [users, setUsers] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    if (!user || user.email !== SUPERADMIN_EMAIL) { setLoading(false); return; }
    setLoading(true);
    setError("");
    (async () => {
      try {
        // NEVER order by lastSeen here: Firestore orderBy drops
        // documents that lack the field entirely (bug 2026-12-02).
        const uSnap = await getDocs(query(collection(db, "users"), orderBy("createdAt", "desc")));
        setUsers(uSnap.docs.map((d) => ({ id: d.id, ...d.data() })));
      } catch (e) {
        setError("Could not load users. " + e.message);
      } finally {
        setLoading(false);
      }
    })();
  }, [user, reloadKey]);

  return (
    <SuperadminShell user={user}>
      {error && <LoadError message={error} onRetry={() => setReloadKey((k) => k + 1)} />}
      {loading ? (
        <PageLoader label="Loading users…" />
      ) : (
        <div className="card" style={{ marginBottom: "1.5rem", overflowX: "auto" }}>
          <h3>Users ({users.length})</h3>
          <table className="tbl">
            <thead><tr><th>Name</th><th>Email</th><th>Plan</th><th>Joined</th><th>Last seen</th></tr></thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id}>
                  <td>{u.displayName || "—"}</td>
                  <td>{u.email || "—"}</td>
                  <td>
                    {u.proUntil && u.proUntil.toDate && u.proUntil.toDate() > new Date()
                      ? (<><Sparkles size={14} className="icon-inline" /> Pro until {u.proUntil.toDate().toLocaleDateString()}</>)
                      : "Free"}
                    {u.humanizeUntil && u.humanizeUntil.toDate && u.humanizeUntil.toDate() > new Date() && (
                      <><br />Humanize until {u.humanizeUntil.toDate().toLocaleDateString()}</>
                    )}
                  </td>
                  <td>{fmtTime(u.createdAt)}</td>
                  <td>{fmtTime(u.lastSeen)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </SuperadminShell>
  );
}

export function SuperadminPayments({ user }) {
  const [payments, setPayments] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    if (!user || user.email !== SUPERADMIN_EMAIL) { setLoading(false); return; }
    setLoading(true);
    setError("");
    (async () => {
      try {
        const pSnap = await getDocs(query(collection(db, "payments"), orderBy("createdAt", "desc")));
        setPayments(pSnap.docs.map((d) => ({ id: d.id, ...d.data() })));
      } catch (e) {
        setError("Could not load payments. " + e.message);
      } finally {
        setLoading(false);
      }
    })();
  }, [user, reloadKey]);

  const proPayments = payments.filter((p) => !String(p.plan || "").startsWith("humanize-"));
  const humanizePayments = payments.filter((p) => String(p.plan || "").startsWith("humanize-"));
  const paymentsTable = (list) => (
    <table className="tbl">
      <thead><tr><th>Date</th><th>User</th><th>Plan</th><th>Amount</th><th>Method</th><th>TrxID</th><th>Status</th></tr></thead>
      <tbody>
        {list.map((p) => (
          <tr key={p.id}>
            <td>{fmtTime(p.createdAt)}</td>
            <td>{p.userName || "—"}<br /><span style={{ color: "var(--muted)" }}>{p.userEmail}</span></td>
            <td>{p.package || p.plan || "Pro"}</td>
            <td>৳{p.amount}</td>
            <td>{p.provider === "sslcommerz-sandbox" ? "SSLCommerz demo" : p.provider === "wallet" ? "Wallet" : "—"}</td>
            <td>{p.trxId || p.tran_id || "—"}</td>
            <td><span className={`status-chip ${p.status}`}>{p.status}</span></td>
          </tr>
        ))}
      </tbody>
    </table>
  );

  return (
    <SuperadminShell user={user}>
      {error && <LoadError message={error} onRetry={() => setReloadKey((k) => k + 1)} />}
      {loading ? (
        <PageLoader label="Loading payments…" />
      ) : (
        <>
          <div className="card" style={{ marginBottom: "1.5rem", overflowX: "auto" }}>
            <h3>Payments — Pro ({proPayments.length})</h3>
            <p style={{ color: "var(--muted)" }}>
              SSLCommerz demo payments are verified and auto-activated —
              they need no approval. This table is the payment history.
            </p>
            {proPayments.length === 0 ? (
              <p>No Pro payments yet.</p>
            ) : paymentsTable(proPayments)}
          </div>
          <div className="card" style={{ marginBottom: "1.5rem", overflowX: "auto" }}>
            <h3>Payments — Humanize ({humanizePayments.length})</h3>
            <p style={{ color: "var(--muted)" }}>
              SSLCommerz demo payments are verified and auto-activated —
              they need no approval. This table is the payment history.
            </p>
            {humanizePayments.length === 0 ? (
              <p>No Humanize payments yet.</p>
            ) : paymentsTable(humanizePayments)}
          </div>
        </>
      )}
    </SuperadminShell>
  );
}

export function SuperadminCvs({ user }) {
  const [perTemplate, setPerTemplate] = useState({});
  const [recent, setRecent] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    if (!user || user.email !== SUPERADMIN_EMAIL) { setLoading(false); return; }
    setLoading(true);
    setError("");
    (async () => {
      try {
        const cSnap = await getDocs(query(collection(db, "cvs"), orderBy("updatedAt", "desc")));
        const cvList = cSnap.docs.map((d) => ({ id: d.id, ...d.data() }));
        const perTpl = {};
        cvList.forEach((c) => {
          perTpl[c.templateId || "unknown"] = (perTpl[c.templateId || "unknown"] || 0) + 1;
        });
        setPerTemplate(perTpl);
        setRecent(cvList.slice(0, 20));
      } catch (e) {
        setError("Could not load CVs. " + e.message);
      } finally {
        setLoading(false);
      }
    })();
  }, [user, reloadKey]);

  return (
    <SuperadminShell user={user}>
      {error && <LoadError message={error} onRetry={() => setReloadKey((k) => k + 1)} />}
      {loading ? (
        <PageLoader label="Loading CVs…" />
      ) : (
        <>
          <div className="card" style={{ marginBottom: "1.5rem" }}>
            <h3>CVs per template</h3>
            {Object.entries(perTemplate).map(([tpl, n]) => (
              <p key={tpl} style={{ margin: "0.4rem 0" }}>
                {TEMPLATES.find((t) => t.id === tpl)?.name || tpl}: <strong>{n}</strong>
              </p>
            ))}
          </div>
          <div className="card" style={{ overflowX: "auto" }}>
            <h3>Recent CVs across all users ({recent.length} shown)</h3>
            <table className="tbl">
              <thead><tr><th>Title</th><th>Type</th><th>Owner</th><th>Template</th><th>Updated</th></tr></thead>
              <tbody>
                {recent.map((c) => (
                  <tr key={c.id}>
                    <td>{c.title || "Untitled"}</td>
                    <td>{c.docType || "CV"}</td>
                    <td>{c.ownerEmail || "—"}</td>
                    <td>{TEMPLATES.find((t) => t.id === c.templateId)?.name || c.templateId || "—"}</td>
                    <td>{fmtTime(c.updatedAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </SuperadminShell>
  );
}
