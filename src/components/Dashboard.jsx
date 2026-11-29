import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  collection, query, where, orderBy, getDocs, deleteDoc, doc,
  setDoc, serverTimestamp, getCountFromServer,
} from "firebase/firestore";
import { db, SUPERADMIN_EMAIL } from "../firebase";
import { TEMPLATES } from "../data";

function fmtTime(ts) {
  if (!ts) return "—";
  try {
    return ts.toDate().toLocaleString();
  } catch {
    return "—";
  }
}

export default function Dashboard({ user, signIn }) {
  const navigate = useNavigate();
  const [docs, setDocs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [confirmDelete, setConfirmDelete] = useState(null);

  const isSuperadmin = user?.email === SUPERADMIN_EMAIL;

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
      setDocs((prev) => [{ id: ref.id, ...d, title: (d.title || "Untitled") + " (copy)" }, ...prev]);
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
        <button className="btn" onClick={signIn}>Sign in with Google</button>
        <p style={{ marginTop: "1rem" }}>
          <Link to="/builder?sample=1">Or try the builder without signing in →</Link>
        </p>
      </div>
    );
  }

  return (
    <div className="container section">
      <h2 style={{ textAlign: "left" }}>My CVs &amp; Resumes</h2>
      <p className="sub" style={{ textAlign: "left", margin: "0 0 1.5rem" }}>
        Signed in as {user.displayName || user.email}. Only you can see these documents.
      </p>
      {error && <div className="error-box">{error}</div>}
      <div style={{ marginBottom: "1.5rem", display: "flex", gap: "0.6rem", flexWrap: "wrap" }}>
        <button className="btn" onClick={() => navigate("/builder")}>+ Create new CV</button>
        <button className="btn ghost" onClick={() => navigate("/builder?type=Resume")}>+ Create new Resume</button>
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
                <button className="btn ghost small" onClick={() => navigate(`/builder?id=${d.id}`)}>Download PDF</button>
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
    </div>
  );
}

export function Superadmin({ user }) {
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [recent, setRecent] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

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
      <div className="card" style={{ marginBottom: "1.5rem", overflowX: "auto" }}>
        <h3>Users ({users.length})</h3>
        <table className="tbl">
          <thead><tr><th>Name</th><th>Email</th><th>Joined</th><th>Last seen</th></tr></thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id}>
                <td>{u.displayName || "—"}</td>
                <td>{u.email || "—"}</td>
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
