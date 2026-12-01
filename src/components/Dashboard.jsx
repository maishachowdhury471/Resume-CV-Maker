import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Sparkles, ArrowRight } from "lucide-react";
import {
  collection, query, where, orderBy, getDocs, deleteDoc, doc,
  setDoc, updateDoc, serverTimestamp, Timestamp, getCountFromServer,
} from "firebase/firestore";
import { db, SUPERADMIN_EMAIL } from "../firebase";
import { TEMPLATES } from "../data";
import { useProStatus, formatProUntil } from "../pro";
import { humanizePlanById } from "../humanize";

function fmtTime(ts) {
  if (!ts) return "—";
  try {
    return ts.toDate().toLocaleString();
  } catch {
    return "—";
  }
}

export default function Dashboard({ user }) {
  const navigate = useNavigate();
  const [docs, setDocs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [myPayments, setMyPayments] = useState([]);
  const { profile, isPro } = useProStatus(user);

  const isSuperadmin = user?.email === SUPERADMIN_EMAIL;

  useEffect(() => {
    if (!user) { setMyPayments([]); return; }
    (async () => {
      try {
        const snap = await getDocs(query(
          collection(db, "payments"),
          where("userId", "==", user.uid),
          orderBy("createdAt", "desc")
        ));
        setMyPayments(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
      } catch (e) {
        // The payments index may still be building — the plan card still works.
        console.warn("Could not load my payments:", e.message);
      }
    })();
  }, [user]);

  useEffect(() => {
    if (!user) { setLoading(false); return; }
    (async () => {
      try {
        const q = query(
          collection(db, "cvs"),
          where("ownerUid", "==", user.uid),
          orderBy("updatedAt", "desc")
        );
        const snap = await getDocs(q);
        setDocs(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
      } catch (e) {
        setError("Could not load your documents. " + e.message);
      } finally {
        setLoading(false);
      }
    })();
  }, [user]);

  const duplicate = async (d) => {
    try {
      const { id: _oldId, ...rest } = d;
      const ref = doc(db, "cvs", `${user.uid}_${Date.now()}`);
      await setDoc(ref, {
        ...rest,
        title: (d.title || "Untitled") + " (copy)",
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setDocs((prev) => [{ ...d, id: ref.id, title: (d.title || "Untitled") + " (copy)" }, ...prev]);
    } catch (e) {
      setError("Could not duplicate. " + e.message);
    }
  };

  const remove = async (id) => {
    try {
      await deleteDoc(doc(db, "cvs", id));
      setDocs((prev) => prev.filter((d) => d.id !== id));
      setConfirmDelete(null);
    } catch (e) {
      setError("Could not delete. " + e.message);
    }
  };

  if (!user) {
    return (
      <div className="container section" style={{ textAlign: "center" }}>
        <h2>Your dashboard</h2>
        <p style={{ color: "var(--muted)" }}>Sign in with Google to see your saved CVs and resumes.</p>
        <Link className="btn" to="/login">Sign in with Google</Link>
        <p style={{ marginTop: "1rem" }}>
          <Link to="/builder?sample=1">Or try the builder without signing in <ArrowRight size={16} className="icon-inline" /></Link>
        </p>
      </div>
    );
  }

  return (
    <div className="container section">
      <h2 style={{ textAlign: "left" }}>My CVs &amp; Resumes</h2>
      <p className="sub" style={{ textAlign: "left", margin: "0 0 1.5rem" }}>
        Signed in as {profile?.displayName || user.displayName || user.email}
        {profile?.username ? ` (@${profile.username})` : ""}. Only you can see these documents.
      </p>
      <div className={`card plan-card ${isPro ? "pro" : ""}`} style={{ marginBottom: "1.5rem" }}>
        {isPro ? (
          <>
            <h3 style={{ margin: 0 }}><Sparkles size={18} className="icon-inline" /> Pro — active until {formatProUntil(profile)}</h3>
            <p style={{ margin: "0.4rem 0 0" }}>You can use all 20 templates and all 20 colours.</p>
          </>
        ) : (
          <>
            <h3 style={{ margin: 0 }}>Free plan — 4 templates</h3>
            <p style={{ margin: "0.4rem 0 0.8rem" }}>Upgrade to Pro (৳199/month) to unlock all 20 templates.</p>
            <button className="btn small bkash-btn" onClick={() => navigate("/pro")}>Upgrade to Pro — ৳199/month</button>
          </>
        )}
      </div>
      {error && <div className="error-box">{error}</div>}
      <div style={{ marginBottom: "1.5rem", display: "flex", gap: "0.6rem", flexWrap: "wrap" }}>
        <button className="btn" onClick={() => navigate("/builder")}>+ Create new CV</button>
        <button className="btn ghost" onClick={() => navigate("/builder?type=Resume")}>+ Create new Resume</button>
        <button className="btn ghost" onClick={() => navigate("/profile")}>Profile Settings</button>
        {isSuperadmin && (
          <button className="btn ghost" onClick={() => navigate("/superadmin")}>Superadmin view</button>
        )}
      </div>
      {loading ? (
        <p>Loading your documents…</p>
      ) : docs.length === 0 ? (
        <div className="card" style={{ textAlign: "center" }}>
          <h3>No documents yet</h3>
          <p>Create your first CV — it takes only a few minutes.</p>
          <button className="btn" onClick={() => navigate("/builder?sample=1")}>Start with a sample</button>
        </div>
      ) : (
        <div className="doc-grid">
          {docs.map((d) => (
            <div className="doc-card" key={d.id}>
              <h3>{d.title || "Untitled"}</h3>
              <div className="meta">
                {d.docType || "CV"} • {TEMPLATES.find((t) => t.id === d.templateId)?.name || d.templateId || "—"}
                <br />Last updated: {fmtTime(d.updatedAt)}
              </div>
              <div className="doc-actions">
                <button className="btn small" onClick={() => navigate(`/builder?id=${d.id}`)}>Edit</button>
                <button className="btn ghost small" onClick={() => duplicate(d)}>Duplicate</button>
                {confirmDelete === d.id ? (
                  <>
                    <button className="btn danger small" onClick={() => remove(d.id)}>Yes, delete</button>
                    <button className="btn ghost small" onClick={() => setConfirmDelete(null)}>Cancel</button>
                  </>
                ) : (
                  <button className="btn danger small" onClick={() => setConfirmDelete(d.id)}>Delete</button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
      {myPayments.length > 0 && (
        <div className="card" style={{ marginTop: "1.5rem", overflowX: "auto" }}>
          <h3>My payment requests</h3>
          <table className="tbl">
            <thead><tr><th>Date</th><th>Plan</th><th>Amount</th><th>TrxID</th><th>Status</th></tr></thead>
            <tbody>
              {myPayments.map((p) => (
                <tr key={p.id}>
                  <td>{fmtTime(p.createdAt)}</td>
                  <td>{p.package || p.plan || "Pro"}</td>
                  <td>৳{p.amount}</td>
                  <td>{p.trxId}</td>
                  <td><span className={`status-chip ${p.status}`}>{p.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
          <p style={{ color: "var(--muted)", fontSize: "0.9rem" }}>
            A pending request becomes Pro or Humanize once it is approved.
          </p>
        </div>
      )}
    </div>
  );
}

export function Superadmin({ user }) {
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [recent, setRecent] = useState([]);
  const [payments, setPayments] = useState([]);
  const [payMsg, setPayMsg] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const loadPayments = async () => {
    const pSnap = await getDocs(query(collection(db, "payments"), orderBy("createdAt", "desc")));
    setPayments(pSnap.docs.map((d) => ({ id: d.id, ...d.data() })));
  };

  // Approve: Pro for 30 days from now — or Humanize for the plan's
  // days (10 days for the ৳49 plan, 30 days for the ৳99 plan).
  // Payment docs without a plan are the old Pro requests.
  const approvePayment = async (p) => {
    setPayMsg("");
    try {
      const plan = humanizePlanById(p.plan);
      if (plan) {
        const until = Timestamp.fromDate(new Date(Date.now() + plan.days * 24 * 60 * 60 * 1000));
        await updateDoc(doc(db, "users", p.userId), { humanizeUntil: until, humanizePlan: plan.id });
        await updateDoc(doc(db, "payments", p.id), { status: "approved", decidedAt: serverTimestamp() });
        setPayMsg(`Approved — ${p.userName || p.userEmail} has Humanize (${plan.label}) until ${until.toDate().toLocaleDateString()}.`);
      } else {
        const until = Timestamp.fromDate(new Date(Date.now() + 30 * 24 * 60 * 60 * 1000));
        await updateDoc(doc(db, "users", p.userId), { proUntil: until, isPro: true });
        await updateDoc(doc(db, "payments", p.id), { status: "approved", decidedAt: serverTimestamp() });
        setPayMsg(`Approved — ${p.userName || p.userEmail} is Pro until ${until.toDate().toLocaleDateString()}.`);
      }
      await loadPayments();
    } catch (e) {
      setPayMsg("Could not approve. " + e.message);
    }
  };

  const rejectPayment = async (p) => {
    setPayMsg("");
    try {
      await updateDoc(doc(db, "payments", p.id), { status: "rejected", decidedAt: serverTimestamp() });
      setPayMsg(`Rejected — ${p.userName || p.userEmail}'s request.`);
      await loadPayments();
    } catch (e) {
      setPayMsg("Could not reject. " + e.message);
    }
  };

  useEffect(() => {
    if (!user || user.email !== SUPERADMIN_EMAIL) { setLoading(false); return; }
    (async () => {
      try {
        const [uCount, cCount] = await Promise.all([
          getCountFromServer(collection(db, "users")),
          getCountFromServer(collection(db, "cvs")),
        ]);
        const uSnap = await getDocs(query(collection(db, "users"), orderBy("lastSeen", "desc")));
        const userList = uSnap.docs.map((d) => ({ id: d.id, ...d.data() }));
        const cSnap = await getDocs(query(collection(db, "cvs"), orderBy("updatedAt", "desc")));
        const cvList = cSnap.docs.map((d) => ({ id: d.id, ...d.data() }));
        const perTemplate = {};
        cvList.forEach((c) => {
          perTemplate[c.templateId || "unknown"] = (perTemplate[c.templateId || "unknown"] || 0) + 1;
        });
        setStats({ users: uCount.data().count, cvs: cCount.data().count, perTemplate });
        setUsers(userList);
        setRecent(cvList.slice(0, 20));
        await loadPayments();
      } catch (e) {
        setError("Could not load superadmin data. " + e.message);
      } finally {
        setLoading(false);
      }
    })();
  }, [user]);

  if (!user || user.email !== SUPERADMIN_EMAIL) {
    return (
      <div className="container section">
        <h2>Superadmin</h2>
        <p style={{ color: "var(--muted)" }}>Only the superadmin account can see this page.</p>
        <Link className="btn ghost" to="/dashboard">Back to my dashboard</Link>
      </div>
    );
  }

  if (loading) return <div className="container section"><p>Loading superadmin data…</p></div>;

  return (
    <div className="container section">
      <h2 style={{ textAlign: "left" }}>Superadmin</h2>
      {error && <div className="error-box">{error}</div>}
      {stats && (
        <>
          <div className="stat-grid">
            <div className="stat"><div className="v">{stats.users}</div><div className="l">Total users</div></div>
            <div className="stat"><div className="v">{stats.cvs}</div><div className="l">Total CVs / Resumes</div></div>
            <div className="stat"><div className="v">{TEMPLATES.length}</div><div className="l">Templates</div></div>
            <div className="stat"><div className="v">{Object.keys(stats.perTemplate).length}</div><div className="l">Templates in use</div></div>
            <div className="stat"><div className="v">{payments.filter((p) => p.status === "pending").length}</div><div className="l">Pending payments</div></div>
            <div className="stat"><div className="v">{users.filter((u) => u.proUntil && u.proUntil.toDate && u.proUntil.toDate() > new Date()).length}</div><div className="l">Pro users now</div></div>
            <div className="stat"><div className="v">{users.filter((u) => u.humanizeUntil && u.humanizeUntil.toDate && u.humanizeUntil.toDate() > new Date()).length}</div><div className="l">Humanize users now</div></div>
          </div>
          <div className="card" style={{ marginBottom: "1.5rem" }}>
            <h3>CVs per template</h3>
            {Object.entries(stats.perTemplate).map(([tpl, n]) => (
              <p key={tpl} style={{ margin: "0.4rem 0" }}>
                {TEMPLATES.find((t) => t.id === tpl)?.name || tpl}: <strong>{n}</strong>
              </p>
            ))}
          </div>
        </>
      )}
      {(() => {
        const proPayments = payments.filter((p) => !String(p.plan || "").startsWith("humanize-"));
        const humanizePayments = payments.filter((p) => String(p.plan || "").startsWith("humanize-"));
        const paymentsTable = (list) => (
          <table className="tbl">
            <thead><tr><th>Date</th><th>User</th><th>Plan</th><th>Amount</th><th>Method</th><th>TrxID</th><th>Sent from</th><th>Status</th><th>Action</th></tr></thead>
            <tbody>
              {list.map((p) => (
                <tr key={p.id}>
                  <td>{fmtTime(p.createdAt)}</td>
                  <td>{p.userName || "—"}<br /><span style={{ color: "var(--muted)" }}>{p.userEmail}</span></td>
                  <td>{p.package || p.plan || "Pro"}</td>
                  <td>৳{p.amount}</td>
                  <td>{p.provider === "sslcommerz-sandbox" ? "SSLCommerz demo" : "bKash"}</td>
                  <td>{p.trxId || p.tran_id || "—"}</td>
                  <td>{p.senderNumber || "—"}</td>
                  <td><span className={`status-chip ${p.status}`}>{p.status}</span></td>
                  <td>
                    {p.status === "pending" ? (
                      <span style={{ display: "flex", gap: "0.4rem", flexWrap: "wrap" }}>
                        <button className="btn small" onClick={() => approvePayment(p)}>Approve</button>
                        <button className="btn ghost small" onClick={() => rejectPayment(p)}>Reject</button>
                      </span>
                    ) : "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        );
        return (
          <>
            {payMsg && <div className="notice">{payMsg}</div>}
            <div className="card" style={{ marginBottom: "1.5rem", overflowX: "auto" }}>
              <h3>Payment requests — Pro ({proPayments.length})</h3>
              <p style={{ color: "var(--muted)" }}>
                bKash: check the TrxID in your bKash app first. SSLCommerz demo payments
                are already verified and auto-activated — they need no approval.
                Approve gives the user Pro for 30 days from now.
              </p>
              {proPayments.length === 0 ? (
                <p>No Pro payment requests yet.</p>
              ) : paymentsTable(proPayments)}
            </div>
            <div className="card" style={{ marginBottom: "1.5rem", overflowX: "auto" }}>
              <h3>Payment requests — Humanize ({humanizePayments.length})</h3>
              <p style={{ color: "var(--muted)" }}>
                bKash: check the TrxID in your bKash app first. SSLCommerz demo payments
                are already verified and auto-activated — they need no approval.
                Approve gives the user Humanize for the plan&apos;s days from now — 10 days for ৳49, 1 month for ৳99.
              </p>
              {humanizePayments.length === 0 ? (
                <p>No Humanize payment requests yet.</p>
              ) : paymentsTable(humanizePayments)}
            </div>
          </>
        );
      })()}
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
    </div>
  );
}
