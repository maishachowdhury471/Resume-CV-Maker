import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Sparkles, ArrowRight, Megaphone, Upload, Trash2, Power, LoaderCircle } from "lucide-react";
import {
  collection, query, where, orderBy, getDocs, deleteDoc, doc,
  setDoc, addDoc, updateDoc, serverTimestamp, Timestamp, getCountFromServer, onSnapshot,
} from "firebase/firestore";
import { ref as storageRef, uploadBytesResumable, getDownloadURL, deleteObject } from "firebase/storage";
import { db, SUPERADMIN_EMAIL, storage } from "../firebase";
import { TEMPLATES } from "../data";
import { useProStatus, formatProUntil } from "../pro";
import { formatMaintenanceUntil } from "./Maintenance";
import AdSlot from "./AdSlot";
import { PageLoader, DocGridSkeleton, TableSkeleton, LoadError } from "./LoadingState";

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
  const [paymentsLoading, setPaymentsLoading] = useState(false);
  const [paymentsError, setPaymentsError] = useState("");
  const [paymentsKey, setPaymentsKey] = useState(0);
  const [reloadKey, setReloadKey] = useState(0);
  const { profile, isPro } = useProStatus(user);

  const isSuperadmin = user?.email === SUPERADMIN_EMAIL;

  useEffect(() => {
    if (!user) { setMyPayments([]); setPaymentsLoading(false); return; }
    setPaymentsLoading(true);
    setPaymentsError("");
    (async () => {
      try {
        const snap = await getDocs(query(
          collection(db, "payments"),
          where("userId", "==", user.uid),
          orderBy("createdAt", "desc")
        ));
        setMyPayments(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
      } catch (e) {
        setPaymentsError("Could not load your payments. " + e.message);
      } finally {
        setPaymentsLoading(false);
      }
    })();
  }, [user, paymentsKey]);

  useEffect(() => {
    if (!user) { setLoading(false); return; }
    setLoading(true);
    setError("");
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
  }, [user, reloadKey]);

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
      {error && <LoadError message={error} onRetry={() => setReloadKey((k) => k + 1)} />}
      <div style={{ marginBottom: "1.5rem", display: "flex", gap: "0.6rem", flexWrap: "wrap" }}>
        <button className="btn" onClick={() => navigate("/builder")}>+ Create new CV</button>
        <button className="btn ghost" onClick={() => navigate("/builder?type=Resume")}>+ Create new Resume</button>
        <button className="btn ghost" onClick={() => navigate("/profile")}>Profile Settings</button>
        {isSuperadmin && (
          <button className="btn ghost" onClick={() => navigate("/superadmin")}>Superadmin view</button>
        )}
      </div>
      {loading ? (
        <DocGridSkeleton />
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
      {/* Ads (Maisha, 2026-12-01): one superadmin ad below the My CVs
          list — the only ad on the dashboard. It renders nothing at
          all while no ad is active for this slot. */}
      <AdSlot placement="dashboard" />
      {user && (paymentsLoading || paymentsError || myPayments.length > 0) && (
        <div className="card" style={{ marginTop: "1.5rem", overflowX: "auto" }}>
          <h3>My payments</h3>
          {paymentsLoading ? (
            <TableSkeleton rows={3} cols={5} />
          ) : paymentsError ? (
            <LoadError message={paymentsError} onRetry={() => setPaymentsKey((k) => k + 1)} />
          ) : (
            <table className="tbl">
              <thead><tr><th>Date</th><th>Plan</th><th>Amount</th><th>TrxID</th><th>Status</th></tr></thead>
              <tbody>
                {myPayments.map((p) => (
                  <tr key={p.id}>
                    <td>{fmtTime(p.createdAt)}</td>
                    <td>{p.package || p.plan || "Pro"}</td>
                    <td>৳{p.amount}</td>
                    <td>{p.trxId || p.tran_id || "—"}</td>
                    <td><span className={`status-chip ${p.status}`}>{p.status}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
          {!paymentsLoading && (
            <p style={{ color: "var(--muted)", fontSize: "0.9rem" }}>
              Demo payments activate Pro or Humanize automatically after a successful payment.
            </p>
          )}
        </div>
      )}
    </div>
  );
}

// Ads manager (Maisha, 2026-12-01): the superadmin creates ads — a
// GIF or a video up to 10 seconds — from this card. Each ad has a
// click link, a placement (Home / Dashboard / Builder) and a duration
// (10 days / 30 days / 3 months). The duration counts from creation;
// when it ends the ad stops showing by itself. Files go to Firebase
// Storage under ads/, ad records live in the Firestore "ads"
// collection. Only the superadmin can see or use this card.
const AD_PLACEMENTS = [
  { value: "home", label: "Home page" },
  { value: "dashboard", label: "Dashboard" },
  { value: "builder", label: "Builder" },
];
const AD_DURATIONS = [
  { days: 10, label: "10 days" },
  { days: 30, label: "30 days" },
  { days: 90, label: "3 months" },
];
const MAX_AD_FILE_MB = 10;
const MAX_AD_VIDEO_SECONDS = 10;

function remainingDays(ad) {
  const ends = ad.endsAt && typeof ad.endsAt.toDate === "function" ? ad.endsAt.toDate() : null;
  if (!ends) return null;
  return Math.ceil((ends.getTime() - Date.now()) / 86400000);
}
function adStatus(ad) {
  const days = remainingDays(ad);
  if (days === null || days <= 0) return "Expired";
  return ad.active ? "Active" : "Off";
}

function AdsManager({ user }) {
  const [ads, setAds] = useState([]);
  const [adsLoading, setAdsLoading] = useState(true);
  const [adsError, setAdsError] = useState("");
  const [reloadAds, setReloadAds] = useState(0);
  const [title, setTitle] = useState("");
  const [linkUrl, setLinkUrl] = useState("");
  const [placement, setPlacement] = useState("home");
  const [durationDays, setDurationDays] = useState(10);
  const [file, setFile] = useState(null);
  const [filePreview, setFilePreview] = useState("");
  const [fileError, setFileError] = useState("");
  const [creating, setCreating] = useState(false);
  const [uploadPct, setUploadPct] = useState(0);
  const [formMsg, setFormMsg] = useState("");
  const [busyId, setBusyId] = useState(null);

  useEffect(() => {
    if (!user || user.email !== SUPERADMIN_EMAIL) { setAdsLoading(false); return; }
    setAdsLoading(true);
    setAdsError("");
    (async () => {
      try {
        const snap = await getDocs(query(collection(db, "ads"), orderBy("createdAt", "desc")));
        setAds(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
      } catch (e) {
        setAdsError("Could not load ads. " + e.message);
      } finally {
        setAdsLoading(false);
      }
    })();
  }, [user, reloadAds]);

  // The preview is a temporary browser URL — free it when it changes.
  useEffect(() => () => { if (filePreview) URL.revokeObjectURL(filePreview); }, [filePreview]);

  const pickFile = (f) => {
    setFileError("");
    setFormMsg("");
    if (!f) { setFile(null); setFilePreview(""); return; }
    const ext = (f.name.split(".").pop() || "").toLowerCase();
    const isGif = f.type === "image/gif" || ext === "gif";
    const isVideo = f.type === "video/mp4" || f.type === "video/webm" || ext === "mp4" || ext === "webm";
    if (!isGif && !isVideo) {
      setFileError("Only a GIF image or an MP4 / WebM video is allowed.");
      setFile(null);
      setFilePreview("");
      return;
    }
    if (f.size > MAX_AD_FILE_MB * 1024 * 1024) {
      setFileError(`The file is too big — maximum ${MAX_AD_FILE_MB} MB.`);
      setFile(null);
      setFilePreview("");
      return;
    }
    if (isVideo) {
      // Check the video length before accepting it — the ad must be
      // 10 seconds or less (half a second of tolerance for rounding).
      const probeUrl = URL.createObjectURL(f);
      const v = document.createElement("video");
      v.preload = "metadata";
      v.onloadedmetadata = () => {
        URL.revokeObjectURL(probeUrl);
        if (v.duration > MAX_AD_VIDEO_SECONDS + 0.5) {
          setFileError("The video is too long — maximum 10 seconds.");
          setFile(null);
          setFilePreview("");
        } else {
          setFile(f);
          setFilePreview(URL.createObjectURL(f));
        }
      };
      v.onerror = () => {
        URL.revokeObjectURL(probeUrl);
        setFileError("Could not read this video file. Please try another file.");
        setFile(null);
        setFilePreview("");
      };
      v.src = probeUrl;
    } else {
      setFile(f);
      setFilePreview(URL.createObjectURL(f));
    }
  };

  const createAd = async () => {
    setFileError("");
    setFormMsg("");
    if (!title.trim()) { setFileError("Please enter a title for this ad."); return; }
    if (!file) { setFileError("Please choose a GIF or video file first."); return; }
    let url;
    try { url = new URL(linkUrl.trim()); } catch {
      setFileError("Please enter a valid link starting with http:// or https://.");
      return;
    }
    if (url.protocol !== "http:" && url.protocol !== "https:") {
      setFileError("Please enter a valid link starting with http:// or https://.");
      return;
    }
    const mediaType = file.type.startsWith("video/") || /\.(mp4|webm)$/i.test(file.name) ? "video" : "gif";
    setCreating(true);
    setUploadPct(0);
    try {
      const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
      const sref = storageRef(storage, `ads/${Date.now()}_${safeName}`);
      const task = uploadBytesResumable(sref, file);
      const mediaUrl = await new Promise((resolve, reject) => {
        task.on(
          "state_changed",
          (snap) => setUploadPct(Math.round((snap.bytesTransferred / snap.totalBytes) * 100)),
          (err) => reject(err),
          async () => resolve(await getDownloadURL(task.snapshot.ref))
        );
      });
      const now = Date.now();
      await addDoc(collection(db, "ads"), {
        title: title.trim(),
        mediaType,
        mediaUrl,
        linkUrl: url.toString(),
        placement,
        durationDays,
        startsAt: Timestamp.fromDate(new Date(now)),
        endsAt: Timestamp.fromDate(new Date(now + durationDays * 86400000)),
        active: true,
        createdBy: user.email,
        createdAt: serverTimestamp(),
      });
      setTitle("");
      setLinkUrl("");
      setPlacement("home");
      setDurationDays(10);
      setFile(null);
      setFilePreview("");
      setUploadPct(0);
      setFormMsg("Ad created — it is live now.");
      setReloadAds((k) => k + 1);
    } catch (e) {
      setFileError("Could not create the ad. " + e.message);
    } finally {
      setCreating(false);
    }
  };

  const toggleAd = async (ad) => {
    setBusyId(ad.id);
    try {
      await updateDoc(doc(db, "ads", ad.id), { active: !ad.active });
      setAds((prev) => prev.map((a) => (a.id === ad.id ? { ...a, active: !a.active } : a)));
    } catch (e) {
      setAdsError("Could not update the ad. " + e.message);
    } finally {
      setBusyId(null);
    }
  };

  const deleteAd = async (ad) => {
    if (!window.confirm(`Delete the ad "${ad.title}"? This cannot be undone.`)) return;
    setBusyId(ad.id);
    try {
      await deleteDoc(doc(db, "ads", ad.id));
      // Best effort — the file may already be gone; the ad record is deleted either way.
      try { await deleteObject(storageRef(storage, ad.mediaUrl)); } catch { /* ignore */ }
      setAds((prev) => prev.filter((a) => a.id !== ad.id));
    } catch (e) {
      setAdsError("Could not delete the ad. " + e.message);
    } finally {
      setBusyId(null);
    }
  };

  const isVideoFile = file && (file.type.startsWith("video/") || /\.(mp4|webm)$/i.test(file.name));

  return (
    <div className="card" style={{ marginBottom: "1.5rem" }}>
      <h3><Megaphone size={18} className="icon-inline" /> Ads</h3>
      <p style={{ color: "var(--muted)" }}>
        Show a GIF or a short video (10 seconds or less) as an ad on the site.
        Pick where it shows and for how long — it stops by itself when the time ends.
      </p>
      {adsError && <LoadError message={adsError} onRetry={() => setReloadAds((k) => k + 1)} />}
      <label>
        Ad title
        <span className="hint">A name only you see, to tell your ads apart.</span>
        <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Book Fair 2026" />
      </label>
      <label>
        Ad file — GIF or video (10 seconds or less, max 10 MB)
        <span className="hint">Choose a .gif image or an .mp4 / .webm video from your device.</span>
        <input
          type="file"
          accept=".gif,.mp4,.webm"
          onChange={(e) => { pickFile(e.target.files?.[0]); e.target.value = ""; }}
        />
      </label>
      {filePreview && (
        <div style={{ marginTop: "0.6rem" }}>
          {isVideoFile ? (
            <video src={filePreview} className="ad-thumb" style={{ width: 200, height: 112 }} muted playsInline controls />
          ) : (
            <img src={filePreview} alt="Ad preview" className="ad-thumb" style={{ width: 200, height: 112 }} />
          )}
          <p style={{ color: "var(--muted)", fontSize: "0.85rem" }}>
            {file?.name} ({file ? (file.size / 1024 / 1024).toFixed(2) : "0"} MB)
          </p>
        </div>
      )}
      <label>
        Click link
        <span className="hint">Where the ad goes when someone clicks it. Must start with http:// or https://.</span>
        <input value={linkUrl} onChange={(e) => setLinkUrl(e.target.value)} placeholder="https://example.com" inputMode="url" />
      </label>
      <div style={{ display: "flex", gap: "0.6rem", flexWrap: "wrap" }}>
        <label style={{ flex: 1, minWidth: 160 }}>
          Where it shows
          <select value={placement} onChange={(e) => setPlacement(e.target.value)}>
            {AD_PLACEMENTS.map((p) => (
              <option key={p.value} value={p.value}>{p.label}</option>
            ))}
          </select>
        </label>
        <label style={{ flex: 1, minWidth: 160 }}>
          For how long
          <select value={durationDays} onChange={(e) => setDurationDays(Number(e.target.value))}>
            {AD_DURATIONS.map((d) => (
              <option key={d.days} value={d.days}>{d.label}</option>
            ))}
          </select>
        </label>
      </div>
      {fileError && <div className="error-box">{fileError}</div>}
      {formMsg && <p style={{ color: "var(--success)" }}>{formMsg}</p>}
      <button className="btn" style={{ marginTop: "0.8rem" }} onClick={createAd} disabled={creating}>
        {creating ? (
          <>
            <LoaderCircle size={16} className="icon-inline spin-icon" />{" "}
            {uploadPct > 0 && uploadPct < 100 ? `Uploading… ${uploadPct}%` : "Creating…"}
          </>
        ) : (
          <>
            <Upload size={16} className="icon-inline" /> Create ad
          </>
        )}
      </button>
      <h3 style={{ marginTop: "1.5rem" }}>All ads ({ads.length})</h3>
      {adsLoading ? (
        <TableSkeleton rows={2} cols={4} />
      ) : ads.length === 0 ? (
        <p>No ads yet. Create your first ad above.</p>
      ) : (
        <div>
          {ads.map((ad) => {
            const days = remainingDays(ad);
            const status = adStatus(ad);
            const expired = days === null || days <= 0;
            return (
              <div className="ad-row" key={ad.id}>
                {ad.mediaType === "video" ? (
                  <video src={ad.mediaUrl} className="ad-thumb" muted playsInline preload="metadata" />
                ) : (
                  <img src={ad.mediaUrl} alt={ad.title} className="ad-thumb" />
                )}
                <div style={{ flex: 1, minWidth: 200 }}>
                  <strong>{ad.title}</strong>
                  <p style={{ color: "var(--muted)", fontSize: "0.9rem", margin: "0.2rem 0" }}>
                    {AD_PLACEMENTS.find((p) => p.value === ad.placement)?.label || ad.placement}
                    {" • "}
                    {ad.durationDays === 90 ? "3 months" : `${ad.durationDays} days`}
                    {" • "}
                    {expired ? "Expired" : `${days} day${days === 1 ? "" : "s"} left`}
                  </p>
                  <p style={{ color: "var(--muted)", fontSize: "0.85rem", margin: "0.2rem 0", wordBreak: "break-all" }}>{ad.linkUrl}</p>
                  <span className={`status-chip ${status === "Active" ? "approved" : status === "Expired" ? "rejected" : "pending"}`}>{status}</span>
                </div>
                <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
                  {!expired && (
                    <button className="btn ghost small" disabled={busyId === ad.id} onClick={() => toggleAd(ad)}>
                      <Power size={14} className="icon-inline" /> {ad.active ? "Turn off" : "Turn on"}
                    </button>
                  )}
                  <button className="btn danger small" disabled={busyId === ad.id} onClick={() => deleteAd(ad)}>
                    <Trash2 size={14} className="icon-inline" /> Delete
                  </button>
                </div>
              </div>
            );
          })}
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
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [reloadKey, setReloadKey] = useState(0);
  const [maint, setMaint] = useState(null);
  const [maintNow, setMaintNow] = useState(Date.now());
  const [maintMsg, setMaintMsg] = useState("");
  const [maintBusy, setMaintBusy] = useState(false);

  const loadPayments = async () => {
    const pSnap = await getDocs(query(collection(db, "payments"), orderBy("createdAt", "desc")));
    setPayments(pSnap.docs.map((d) => ({ id: d.id, ...d.data() })));
  };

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
  }, [user, reloadKey]);

  if (!user || user.email !== SUPERADMIN_EMAIL) {
    return (
      <div className="container section">
        <h2>Superadmin</h2>
        <p style={{ color: "var(--muted)" }}>Only the superadmin account can see this page.</p>
        <Link className="btn ghost" to="/dashboard">Back to my dashboard</Link>
      </div>
    );
  }

  if (loading) return <PageLoader label="Loading superadmin data…" />;

  return (
    <div className="container section">
      <h2 style={{ textAlign: "left" }}>Superadmin</h2>
      {error && <LoadError message={error} onRetry={() => setReloadKey((k) => k + 1)} />}
      {stats && (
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
            <thead><tr><th>Date</th><th>User</th><th>Plan</th><th>Amount</th><th>Method</th><th>TrxID</th><th>Status</th></tr></thead>
            <tbody>
              {list.map((p) => (
                <tr key={p.id}>
                  <td>{fmtTime(p.createdAt)}</td>
                  <td>{p.userName || "—"}<br /><span style={{ color: "var(--muted)" }}>{p.userEmail}</span></td>
                  <td>{p.package || p.plan || "Pro"}</td>
                  <td>৳{p.amount}</td>
                  <td>{p.provider === "sslcommerz-sandbox" ? "SSLCommerz demo" : "—"}</td>
                  <td>{p.trxId || p.tran_id || "—"}</td>
                  <td><span className={`status-chip ${p.status}`}>{p.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        );
        return (
          <>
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
