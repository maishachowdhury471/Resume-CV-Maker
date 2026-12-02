import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Sparkles, ArrowRight, Megaphone, Trash2, Power, LoaderCircle } from "lucide-react";
import {
  collection, query, where, orderBy, getDocs, deleteDoc, doc,
  setDoc, addDoc, updateDoc, serverTimestamp, Timestamp,
} from "firebase/firestore";
import { db, SUPERADMIN_EMAIL } from "../firebase";
import { TEMPLATES } from "../data";
import { useProStatus, formatProUntil } from "../pro";
import AdSlot from "./AdSlot";
import Affiliate from "./Affiliate";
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
      {/* Affiliate + Wallet (Maisha, 2026-12-02): the user's own
          affiliate link, wallet balance and transaction history. */}
      <Affiliate user={user} profile={profile} />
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

// Ads manager (Maisha, 2026-12-01; image/GIF-only since 2026-12-02):
// the superadmin creates ads — an image or GIF — from this card. Each
// ad has a click link, a placement (Home top / Home below templates /
// Dashboard / Builder) and a
// duration (10 days / 30 days / 3 months). The duration counts from
// creation; when it ends the ad stops showing by itself. No files are
// uploaded here: the image must already be hosted somewhere (for
// example deployed with the site under public/ads/) and its direct
// link is pasted in the form. Ad records live in the Firestore "ads"
// collection. Only the superadmin can see or use this card.
const AD_PLACEMENTS = [
  { value: "home-top", label: "Home (top)" },
  { value: "home", label: "Home (below templates)" },
  { value: "dashboard", label: "Dashboard" },
  { value: "builder", label: "Builder" },
];
const AD_DURATIONS = [
  { days: 10, label: "10 days" },
  { days: 30, label: "30 days" },
  { days: 90, label: "3 months" },
];
const AD_MEDIA_EXT = /\.(gif|jpe?g|png|webp)(\?.*)?$/i;
function isAdMediaUrl(value) {
  let url;
  try { url = new URL(value.trim()); } catch { return false; }
  return url.protocol === "https:" && AD_MEDIA_EXT.test(url.pathname + url.search);
}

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

export function AdsManager({ user }) {
  const [ads, setAds] = useState([]);
  const [adsLoading, setAdsLoading] = useState(true);
  const [adsError, setAdsError] = useState("");
  const [reloadAds, setReloadAds] = useState(0);
  const [title, setTitle] = useState("");
  const [linkUrl, setLinkUrl] = useState("");
  const [placement, setPlacement] = useState("home");
  const [durationDays, setDurationDays] = useState(10);
  const [mediaUrl, setMediaUrl] = useState("");
  const [mediaOk, setMediaOk] = useState(false);
  const [formError, setFormError] = useState("");
  const [creating, setCreating] = useState(false);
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

  const createAd = async () => {
    setFormError("");
    setFormMsg("");
    if (!title.trim()) { setFormError("Please enter a title for this ad."); return; }
    if (!isAdMediaUrl(mediaUrl)) {
      setFormError("Please paste a direct image link starting with https:// and ending with .gif, .jpg, .jpeg, .png or .webp.");
      return;
    }
    let url;
    try { url = new URL(linkUrl.trim()); } catch {
      setFormError("Please enter a valid link starting with http:// or https://.");
      return;
    }
    if (url.protocol !== "http:" && url.protocol !== "https:") {
      setFormError("Please enter a valid link starting with http:// or https://.");
      return;
    }
    const mediaType = /\.gif$/i.test(new URL(mediaUrl.trim()).pathname) ? "gif" : "image";
    setCreating(true);
    try {
      const now = Date.now();
      await addDoc(collection(db, "ads"), {
        title: title.trim(),
        mediaType,
        mediaUrl: mediaUrl.trim(),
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
      setMediaUrl("");
      setMediaOk(false);
      setPlacement("home");
      setDurationDays(10);
      setFormMsg("Ad created — it is live now.");
      setReloadAds((k) => k + 1);
    } catch (e) {
      setFormError("Could not create the ad. " + e.message);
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
      setAds((prev) => prev.filter((a) => a.id !== ad.id));
    } catch (e) {
      setAdsError("Could not delete the ad. " + e.message);
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="card" style={{ marginBottom: "1.5rem" }}>
      <h3><Megaphone size={18} className="icon-inline" /> Ads</h3>
      <p style={{ color: "var(--muted)" }}>
        Show an image or GIF as an ad on the site.
        Pick where it shows and for how long — it stops by itself when the time ends.
      </p>
      {adsError && <LoadError message={adsError} onRetry={() => setReloadAds((k) => k + 1)} />}
      <label>
        Ad title
        <span className="hint">A name only you see, to tell your ads apart.</span>
        <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Book Fair 2026" />
      </label>
      <label>
        Ad image — direct link
        <span className="hint">Paste the direct link of an image that is already hosted online — for example an image deployed with this site under /ads/. The image itself is not uploaded here.</span>
        <input
          value={mediaUrl}
          onChange={(e) => { setMediaUrl(e.target.value); setMediaOk(false); setFormError(""); }}
          placeholder="https://resume-cv-maker-bd.web.app/ads/my-ad.gif"
          inputMode="url"
        />
      </label>
      {isAdMediaUrl(mediaUrl) && (
        <div style={{ marginTop: "0.6rem" }}>
          <img
            src={mediaUrl.trim()}
            alt="Ad preview"
            className="ad-thumb"
            style={{ width: 200, height: 112 }}
            onLoad={() => setMediaOk(true)}
            onError={() => { setMediaOk(false); setFormError("Couldn't load that image — check the link"); }}
          />
          {mediaOk && (
            <p style={{ color: "var(--muted)", fontSize: "0.85rem" }}>Preview looks good.</p>
          )}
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
      {formError && <div className="error-box">{formError}</div>}
      {formMsg && <p style={{ color: "var(--success)" }}>{formMsg}</p>}
      <button className="btn" style={{ marginTop: "0.8rem" }} onClick={createAd} disabled={creating}>
        {creating ? (
          <>
            <LoaderCircle size={16} className="icon-inline spin-icon" />{" "}
            Creating…
          </>
        ) : (
          <>
            <Megaphone size={16} className="icon-inline" /> Create ad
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
                <img src={ad.mediaUrl} alt={ad.title} className="ad-thumb" />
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
