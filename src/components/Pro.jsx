// Pro package page (/pro) — manual bKash payment.
// The user sends 199 BDT with bKash Send Money to Maisha's bKash number,
// then enters the TrxID + the number they sent from. Maisha approves it
// in the Superadmin page and the account becomes Pro for 30 days.
// This page is bKash-STYLE (pink) — it is NOT bKash's own page, and it
// says so clearly. No bKash PIN or password is ever asked for here:
// the money is sent inside the user's own bKash app.

import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Sparkles, Check, CircleCheck, ArrowRight } from "lucide-react";
import {
  collection, query, where, orderBy, getDocs, addDoc, serverTimestamp,
} from "firebase/firestore";
import { db } from "../firebase";
import { BKASH_NUMBER, PRO_PRICE_BDT, PRO_DAYS, useProStatus, formatProUntil } from "../pro";
import SslDemoPay from "./SslDemoPay";

function fmtTime(ts) {
  if (!ts) return "—";
  try { return ts.toDate().toLocaleString(); } catch { return "—"; }
}

export default function Pro({ user }) {
  const { profile, isPro } = useProStatus(user);
  const [trxId, setTrxId] = useState("");
  const [senderNumber, setSenderNumber] = useState("");
  const [copied, setCopied] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");
  const [myPayments, setMyPayments] = useState([]);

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
        amount: PRO_PRICE_BDT,
        currency: "BDT",
        package: "Pro 1 month",
        plan: "pro",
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
        <p className="bkash-eyebrow">Resume CV Maker • Pay with bKash (Send Money)</p>
        <h1>Go Pro — ৳{PRO_PRICE_BDT} / month</h1>
        <p>Unlock all 20 templates for 1 month. This is the payment page of
        Resume CV Maker — the money is sent with bKash Send Money, inside
        your own bKash app. We never ask for your bKash PIN or password.</p>
        {user && isPro && (
          <p className="pro-active"><Sparkles size={18} className="icon-inline" /> You are Pro until {formatProUntil(profile)}.</p>
        )}
      </div>

      <div className="grid-2" style={{ marginTop: "1.5rem", alignItems: "start" }}>
        <div className="card">
          <h3>What Pro gives you</h3>
          <ul style={{ lineHeight: 2, paddingLeft: "1.2rem" }}>
            <li>All 20 templates — 10 CV + 10 Resume</li>
            <li>All 20 template colours</li>
            <li>Save unlimited CVs in your dashboard</li>
            <li>CV: 2 to 4 pages • Resume: exactly 1 page</li>
            <li>Pro for 30 days from approval</li>
          </ul>
          <p style={{ color: "var(--muted)" }}>
            Free plan: 4 templates (Classic Green, Modern Blue, Resume Modern, Resume Classic).
            No auto-renew — Pro simply ends after 30 days unless you pay again.
          </p>
        </div>

        <div className="card bkash-card">
          <h3>Pay with bKash — 3 easy steps</h3>
          <ol className="bkash-steps">
            <li>
              <strong>Step 1 — Send ৳{PRO_PRICE_BDT}</strong><br />
              Open your bKash app <ArrowRight size={14} className="icon-inline" /> Send Money <ArrowRight size={14} className="icon-inline" /> send ৳{PRO_PRICE_BDT} to this number:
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
              We check your payment and approve it. Your account then becomes
              Pro for {PRO_DAYS} days.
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
              You will see Pro on your dashboard once it is approved.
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
                Amount: <strong>৳{PRO_PRICE_BDT}</strong> • Package: <strong>Pro 1 month</strong> • Signed in as {user.email}
              </p>
              {error && <div className="error-box">{error}</div>}
              <button className="btn bkash-btn" type="submit" disabled={submitting}>
                {submitting ? "Sending…" : "I have sent ৳199 — Submit TrxID"}
              </button>
            </form>
          )}
        </div>
      </div>

      <SslDemoPay planId="pro" user={user} />

      <div className="card" style={{ marginTop: "1.5rem" }}>
        <h3><Sparkles size={18} className="icon-inline" /> Need Humanize?</h3>
        <p>
          Humanize rewrites your CV text so it reads naturally, like a
          person wrote it — on your own device, nothing uploaded. ৳49 for
          10 days, or ৳99 for 1 month.
        </p>
        <Link className="btn" to="/humanize">See Humanize — from ৳49 <ArrowRight size={16} className="icon-inline" /></Link>
      </div>

      {user && myPayments.length > 0 && (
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
