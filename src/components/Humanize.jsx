// Humanize page (/humanize) — paid, login-gated, online payment only
// (SSLCommerz demo). Two plans: ৳49 for 10 days, ৳99 for 1 month.
// The user pays on the SSLCommerz demo payment page and Humanize
// activates automatically for the plan's days from payment. Demo /
// test mode: no real money moves. There is no manual payment and no
// approval wait.
//
// Honest copy: Humanize rewrites your CV text to sound natural and
// human-written, on your own device — nothing is uploaded. It changes
// style only, never names, dates, numbers or job titles. It does NOT
// promise a "100% human" result and does NOT guarantee passing any AI
// detector. No fake scores anywhere.

import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Sparkles, Check } from "lucide-react";
import {
  collection, query, where, orderBy, getDocs,
} from "firebase/firestore";
import { db } from "../firebase";
import { HUMANIZE_PLANS, useHumanizeStatus, formatHumanizeUntil } from "../humanize";
import SslDemoPay from "./SslDemoPay";
import WalletPay from "./WalletPay";
import { TableSkeleton, LoadError } from "./LoadingState";

function fmtTime(ts) {
  if (!ts) return "—";
  try { return ts.toDate().toLocaleString(); } catch { return "—"; }
}

export default function Humanize({ user }) {
  const { profile, isHumanize } = useHumanizeStatus(user);
  const [planId, setPlanId] = useState(HUMANIZE_PLANS[0].id);
  const [myPayments, setMyPayments] = useState([]);
  const [paymentsLoading, setPaymentsLoading] = useState(false);
  const [paymentsError, setPaymentsError] = useState("");
  const [paymentsKey, setPaymentsKey] = useState(0);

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
        setMyPayments(snap.docs.map((d) => ({ id: d.id, ...d.data() })).filter((p) => (p.plan || "").startsWith("humanize-")));
      } catch (e) {
        setPaymentsError("Could not load your payments. " + e.message);
      } finally {
        setPaymentsLoading(false);
      }
    })();
  }, [user, paymentsKey]);

  return (
    <div className="container section">
      <div className="bkash-hero fade-up">
        <p className="bkash-eyebrow">Resume CV Maker • Humanize</p>
        <h1>Humanize — make your CV sound human</h1>
        <p>Rewrite your CV text so it reads naturally, like a person wrote
        it — not like a machine. The rewriting happens on your own device:
        your text is never uploaded anywhere. Pay online on the secure
        SSLCommerz demo page, or pay from your wallet balance — Humanize
        activates automatically right after a successful payment. Demo /
        test mode: no real money moves.</p>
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

        <div>
          <SslDemoPay planId={planId} user={user} />
          <div style={{ marginTop: "1.5rem" }}>
            <WalletPay planId={planId} user={user} onPaid={() => setPaymentsKey((k) => k + 1)} />
          </div>
        </div>
      </div>

      {user && (paymentsLoading || paymentsError || myPayments.length > 0) && (
        <div className="card" style={{ marginTop: "1.5rem", overflowX: "auto" }}>
          <h3>My Humanize payments</h3>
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
                    <td>{p.package || p.plan || "—"}</td>
                    <td>৳{p.amount}</td>
                    <td>{p.trxId || p.tran_id || "—"}</td>
                    <td><span className={`status-chip ${p.status}`}>{p.status}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}
    </div>
  );
}
