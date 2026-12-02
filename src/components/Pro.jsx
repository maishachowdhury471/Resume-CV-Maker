// Pro package page (/pro) — online payment only (SSLCommerz demo).
// The user pays ৳199 on the SSLCommerz demo payment page and Pro
// activates automatically for 30 days from payment. Demo / test mode:
// no real money moves. There is no manual payment and no approval wait.

import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Sparkles, ArrowRight } from "lucide-react";
import {
  collection, query, where, orderBy, getDocs,
} from "firebase/firestore";
import { db } from "../firebase";
import { PRO_PRICE_BDT, PRO_DAYS, useProStatus, formatProUntil } from "../pro";
import SslDemoPay from "./SslDemoPay";
import WalletPay from "./WalletPay";
import { TableSkeleton, LoadError } from "./LoadingState";

function fmtTime(ts) {
  if (!ts) return "—";
  try { return ts.toDate().toLocaleString(); } catch { return "—"; }
}

export default function Pro({ user }) {
  const { profile, isPro } = useProStatus(user);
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
        setMyPayments(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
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
        <p className="bkash-eyebrow">Resume CV Maker • Pro</p>
        <h1>Go Pro — ৳{PRO_PRICE_BDT} / month</h1>
        <p>Unlock all 20 templates for 1 month. Pay online on the secure
        SSLCommerz demo page, or pay from your wallet balance — Pro
        activates automatically right after a successful payment. Demo /
        test mode: no real money moves.</p>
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
            <li>Pro for {PRO_DAYS} days from payment</li>
          </ul>
          <p style={{ color: "var(--muted)" }}>
            Free plan: 4 templates (Classic Green, Modern Blue, Resume Modern, Resume Classic).
            No auto-renew — Pro simply ends after 30 days unless you pay again.
          </p>
        </div>

        <div>
          <SslDemoPay planId="pro" user={user} />
          <div style={{ marginTop: "1.5rem" }}>
            <WalletPay planId="pro" user={user} onPaid={() => setPaymentsKey((k) => k + 1)} />
          </div>
        </div>
      </div>

      <div className="card" style={{ marginTop: "1.5rem" }}>
        <h3><Sparkles size={18} className="icon-inline" /> Need Humanize?</h3>
        <p>
          Humanize rewrites your CV text so it reads naturally, like a
          person wrote it — on your own device, nothing uploaded. ৳49 for
          10 days, or ৳99 for 1 month.
        </p>
        <Link className="btn" to="/humanize">See Humanize — from ৳49 <ArrowRight size={16} className="icon-inline" /></Link>
      </div>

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
        </div>
      )}
    </div>
  );
}
