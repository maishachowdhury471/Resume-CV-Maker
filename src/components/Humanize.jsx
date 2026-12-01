// Humanize page (/humanize) — paid, login-gated, manual bKash.
// Two plans: ৳49 for 10 days, ৳99 for 1 month. The user sends the
// money with bKash Send Money to Maisha's bKash number, then enters
// the TrxID + the number they sent from. Maisha approves it in the
// Superadmin page and Humanize is active for the plan's days from
// approval. This page is bKash-STYLE (pink) — it is NOT bKash's own
// page, and it says so clearly. No bKash PIN or password is ever
// asked for here: the money is sent inside the user's own bKash app.
//
// Honest copy: Humanize rewrites your CV text to sound natural and
// human-written, on your own device — nothing is uploaded. It changes
// style only, never names, dates, numbers or job titles. It does NOT
// promise a "100% human" result and does NOT guarantee passing any AI
// detector. No fake scores anywhere.

import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Sparkles, Check, CircleCheck, ArrowRight } from "lucide-react";
import {
  collection, query, where, orderBy, getDocs, addDoc, serverTimestamp,
} from "firebase/firestore";
import { db } from "../firebase";
import { BKASH_NUMBER, HUMANIZE_PLANS, useHumanizeStatus, formatHumanizeUntil } from "../humanize";
import SslDemoPay from "./SslDemoPay";

function fmtTime(ts) {
  if (!ts) return "—";
  try { return ts.toDate().toLocaleString(); } catch { return "—"; }
}

export default function Humanize({ user }) {
  const { profile, isHumanize } = useHumanizeStatus(user);
  const [planId, setPlanId] = useState(HUMANIZE_PLANS[0].id);
  const [trxId, setTrxId] = useState("");
  const [senderNumber, setSenderNumber] = useState("");
  const [copied, setCopied] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");
  const [myPayments, setMyPayments] = useState([]);

  const plan = HUMANIZE_PLANS.find((p) => p.id === planId) || HUMANIZE_PLANS[0];

  useEffect(() => {
    if (!user) { setMyPayments([]); return; }
    (async () => {
      try {
        const snap = await getDocs(query(
          collection(db, "payments"),
          where("userId", "==", user.uid),
          orderBy("createdAt", "desc")
        ));
        setMyPayments(snap.docs.map((d) => ({ id: d.id, ...d.data() })).filter((p) => (p.plan || "").startsWith("humanize-")));
      } catch (e) {
        // The payments index may still be building — the form still works.
        console.warn("Could not load my payments:", e.message);
      }
    })();
  }, [user, done]);

  const copyNumber = async () => {
    try {
      await navigator.clipboard.writeText(BKASH_NUMBER);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setError("Could not copy — please type the number: " + BKASH_NUMBER);
    }
  };

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    if (!user) { setError("Please sign in with Google first, then send your payment."); return; }
    const cleanTrx = trxId.trim().toUpperCase();
    const cleanSender = senderNumber.trim();
    if (cleanTrx.length < 6) { setError("Please enter your full bKash TrxID (transaction ID)."); return; }
    if (!/^01[3-9]\d{8}$/.test(cleanSender)) { setError("Please enter the 11-digit bKash number you sent the money from (e.g. 01XXXXXXXXX)."); return; }
    setSubmitting(true);
    try {
      await addDoc(collection(db, "payments"), {
        userId: user.uid,
        userEmail: user.email || "",
        userName: user.displayName || "",
        amount: plan.price,
        currency: "BDT",
        package: plan.label,
        plan: plan.id,
        trxId: cleanTrx,
        senderNumber: cleanSender,
        status: "pending",
        createdAt: serverTimestamp(),
        decidedAt: null,
      });
      setDone(true);
      setTrxId("");
      setSenderNumber("");
    } catch (err) {
      setError("Could not send your request. " + err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container section">
      <div className="bkash-hero fade-up">
        <p className="bkash-eyebrow">Resume CV Maker • Humanize • Pay with bKash (Send Money)</p>
        <h1>Humanize — make your CV sound human</h1>
        <p>Rewrite your CV text so it reads naturally, like a person wrote
        it — not like a machine. The rewriting happens on your own device:
        your text is never uploaded anywhere. This is the payment page of
        Resume CV Maker — the money is sent with bKash Send Money, inside
        your own bKash app. We never ask for your bKash PIN or password.</p>
        {user && isHumanize && (
          <p className="pro-active"><Sparkles size={18} className="icon-inline" /> Humanize is active until {formatHumanizeUntil(profile)}.</p>
        )}
      </div>

      <div className="grid-2" style={{ marginTop: "1.5rem", alignItems: "start" }}>
        <div className="card">
          <h3>What Humanize does</h3>
          <ul style={{ lineHeight: 2, paddingLeft: "1.2rem" }}>
            <li>Replaces stiff, AI-sounding words with plain, natural ones</li>
            <li>Uses natural contractions and splits very long sentences</li>
            <li>Removes filler phrases that add nothing</li>
            <li>Shows you every change — before and after, side by side</li>
            <li>You accept or reject each change, and can undo everything</li>
          </ul>
          <p style={{ color: "var(--muted)" }}>
            Humanize changes style only. It never adds facts and never
            changes your name, dates, numbers or job titles — the meaning
            stays exactly the same. It does not promise a &ldquo;100%
            human&rdquo; result, and it does not guarantee passing any AI
            detector. What it does is make your words read naturally.
          </p>
          <h3 style={{ marginTop: "1.2rem" }}>Choose your plan</h3>
          <div style={{ display: "flex", flexDirection: "column", gap: "0.6rem" }}>
            {HUMANIZE_PLANS.map((p) => (
              <button
                key={p.id}
                type="button"
                className={`plan-pick ${planId === p.id ? "selected" : ""}`}
                onClick={() => setPlanId(p.id)}
                aria-pressed={planId === p.id}
              >
                <span style={{ fontWeight: 800, fontSize: "1.15rem" }}>৳{p.price}</span>
                <span style={{ marginLeft: "0.6rem" }}>{p.days === 10 ? "for 10 days" : "for 1 month"}</span>
                {planId === p.id && <Check size={18} className="icon-inline" style={{ marginLeft: "auto" }} />}
              </button>
            ))}
          </div>
          <p style={{ color: "var(--muted)", marginTop: "0.8rem" }}>
            No auto-renew — Humanize simply ends when the days run out
            unless you pay again. You can also <Link to="/pro">Go Pro — ৳199/month</Link> to
            unlock all 20 templates.
          </p>
        </div>

        <div className="card bkash-card">
          <h3>Pay with bKash — 3 easy steps</h3>
          <ol className="bkash-steps">
            <li>
              <strong>Step 1 — Send ৳{plan.price}</strong><br />
              Open your bKash app <ArrowRight size={14} className="icon-inline" /> Send Money <ArrowRight size={14} className="icon-inline" /> send ৳{plan.price} to this number:
              <div className="bkash-number">
                {BKASH_NUMBER}
                <button type="button" className="btn small" onClick={copyNumber}>
                  {copied ? (<><Check size={14} className="icon-inline" /> Copied</>) : "Copy"}
                </button>
              </div>
            </li>
            <li>
              <strong>Step 2 — Enter your TrxID below</strong><br />
              After sending, bKash gives you a TrxID (transaction ID). Type it here
              with the number you sent from.
            </li>
            <li>
              <strong>Step 3 — Approval</strong><br />
              We check your payment and approve it. Your account then gets
              Humanize for {plan.days} days.
            </li>
          </ol>

          {!user ? (
            <div className="notice">
              Please sign in with Google first, then come back here to send your TrxID.
              <br />
              <Link className="btn" style={{ marginTop: "0.8rem" }} to="/login">Sign in with Google</Link>
            </div>
          ) : done ? (
            <div className="notice">
              <CircleCheck size={18} color="var(--accent)" className="icon-inline" /> Request sent! We will check your payment and approve it.
              You will see Humanize in the builder once it is approved.
              <br />
              <button className="btn ghost small" style={{ marginTop: "0.8rem" }} onClick={() => setDone(false)}>
                Send another request
              </button>
            </div>
          ) : (
            <form onSubmit={submit}>
              <label>
                bKash TrxID (transaction ID)
                <span className="hint">The TrxID from your bKash Send Money message, e.g. 9HX7K2M4P1</span>
                <input
                  value={trxId}
                  onChange={(e) => setTrxId(e.target.value)}
                  placeholder="e.g. 9HX7K2M4P1"
                  maxLength={20}
                  autoCapitalize="characters"
                />
              </label>
              <label>
                Your bKash number (the one you sent from)
                <span className="hint">11 digits, starts with 01 — e.g. 01712345678</span>
                <input
                  value={senderNumber}
                  onChange={(e) => setSenderNumber(e.target.value)}
                  placeholder="01XXXXXXXXX"
                  inputMode="tel"
                  maxLength={11}
                />
              </label>
              <p style={{ color: "var(--muted)", fontSize: "0.9rem" }}>
                Amount: <strong>৳{plan.price}</strong> • Package: <strong>{plan.label}</strong> • Signed in as {user.email}
              </p>
              {error && <div className="error-box">{error}</div>}
              <button className="btn bkash-btn" type="submit" disabled={submitting}>
                {submitting ? "Sending…" : `I have sent ৳${plan.price} — Submit TrxID`}
              </button>
            </form>
          )}
        </div>
      </div>

      <SslDemoPay planId={planId} user={user} />

      {user && myPayments.length > 0 && (
        <div className="card" style={{ marginTop: "1.5rem", overflowX: "auto" }}>
          <h3>My Humanize payment requests</h3>
          <table className="tbl">
            <thead><tr><th>Date</th><th>Plan</th><th>Amount</th><th>TrxID</th><th>Status</th></tr></thead>
            <tbody>
              {myPayments.map((p) => (
                <tr key={p.id}>
                  <td>{fmtTime(p.createdAt)}</td>
                  <td>{p.package || p.plan || "—"}</td>
                  <td>৳{p.amount}</td>
                  <td>{p.trxId || p.tran_id || "—"}</td>
                  <td><span className={`status-chip ${p.status}`}>{p.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
