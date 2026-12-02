// Affiliate + Wallet section on the Dashboard (Maisha, 2026-12-02).
// Every user has their own affiliate link — including users who joined
// through someone else's link. When a friend signs up with the link,
// both get ৳5 in their wallets. The same pair earns at most once per
// 90 days. The wallet balance can pay for Pro and Humanize in full.
// All money moves on the server; this component only reads the
// balance and the transaction history, and asks the server for the
// user's own referral code.
import { useEffect, useState } from "react";
import { Link2, Copy, Check, Wallet } from "lucide-react";
import {
  collection, query, where, orderBy, getDocs, limit,
} from "firebase/firestore";
import { db } from "../firebase";
import {
  WALLET_ENABLED,
  REFERRAL_REWARD_BDT,
  REFERRAL_COOLDOWN_DAYS,
  buildAffiliateLink,
  ensureReferralCode,
} from "../affiliate";
import { TableSkeleton, LoadError } from "./LoadingState";

function fmtTime(ts) {
  if (!ts) return "—";
  try { return ts.toDate().toLocaleString(); } catch { return "—"; }
}

function reasonLabel(reason) {
  if (reason === "referral") return "Referral reward";
  if (reason === "revisit") return `Referral reward (again after ${REFERRAL_COOLDOWN_DAYS} days)`;
  if (reason === "pro-purchase") return "Pro purchase";
  if (reason === "humanize-purchase") return "Humanize purchase";
  return reason || "—";
}

export default function Affiliate({ user, profile }) {
  const [code, setCode] = useState(profile?.referralCode || "");
  const [codeLoading, setCodeLoading] = useState(false);
  const [codeError, setCodeError] = useState("");
  const [codeKey, setCodeKey] = useState(0);
  const [copied, setCopied] = useState(false);
  const [txns, setTxns] = useState([]);
  const [txnsLoading, setTxnsLoading] = useState(false);
  const [txnsError, setTxnsError] = useState("");
  const [txnsKey, setTxnsKey] = useState(0);

  const balance = Number(profile?.walletBalance || 0);

  // The saved referral code arrives with the profile; otherwise ask
  // the server to create it once (the code never changes afterwards).
  useEffect(() => {
    if (profile?.referralCode) setCode(profile.referralCode);
  }, [profile?.referralCode]);

  useEffect(() => {
    if (!user || !WALLET_ENABLED || profile?.referralCode || code || codeLoading) return;
    setCodeLoading(true);
    setCodeError("");
    ensureReferralCode()
      .then((d) => setCode(d.code || ""))
      .catch((e) => setCodeError("Could not load your affiliate link. " + e.message))
      .finally(() => setCodeLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, profile?.referralCode, codeKey]);

  useEffect(() => {
    if (!user) { setTxns([]); setTxnsLoading(false); return; }
    setTxnsLoading(true);
    setTxnsError("");
    (async () => {
      try {
        const snap = await getDocs(query(
          collection(db, "walletTxns"),
          where("userId", "==", user.uid),
          orderBy("createdAt", "desc"),
          limit(20)
        ));
        setTxns(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
      } catch (e) {
        setTxnsError("Could not load your wallet history. " + e.message);
      } finally {
        setTxnsLoading(false);
      }
    })();
  }, [user, txnsKey]);

  const copyLink = async () => {
    if (!code) return;
    const link = buildAffiliateLink(code);
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = link;
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand("copy");
        setCopied(true);
        window.setTimeout(() => setCopied(false), 2000);
      } catch {
        // Copy did not work — the link is still shown above.
      }
      document.body.removeChild(ta);
    }
  };

  return (
    <div className="card" style={{ marginBottom: "1.5rem" }}>
      <h3><Wallet size={18} className="icon-inline" /> Affiliate &amp; Wallet</h3>
      <p style={{ color: "var(--muted)" }}>
        Share your link — when a friend signs up with it, you both get
        ৳{REFERRAL_REWARD_BDT}. The same two people earn at most once per
        {` ${REFERRAL_COOLDOWN_DAYS} days`}. Use your balance to buy Pro or
        Humanize.
      </p>
      <p style={{ fontSize: "1.15rem" }}>
        Your wallet balance: <strong>৳{balance}</strong>
      </p>
      {!WALLET_ENABLED ? (
        <p className="notice">Affiliate and wallet are not connected yet. Please try again later.</p>
      ) : codeLoading ? (
        <p style={{ color: "var(--muted)" }}>Loading your affiliate link…</p>
      ) : codeError ? (
        <LoadError message={codeError} onRetry={() => { setCode(""); setCodeKey((k) => k + 1); }} />
      ) : code ? (
        <>
          <label>
            <Link2 size={16} className="icon-inline" /> Your affiliate link
            <span className="hint">Share this link anywhere — WhatsApp, Facebook, or a message to a friend.</span>
            <input value={buildAffiliateLink(code)} readOnly onFocus={(e) => e.target.select()} />
          </label>
          <button className="btn small" type="button" onClick={copyLink} style={{ marginTop: "0.6rem" }}>
            {copied ? (
              <><Check size={16} className="icon-inline" /> Copied!</>
            ) : (
              <><Copy size={16} className="icon-inline" /> Copy link</>
            )}
          </button>
        </>
      ) : (
        <p style={{ color: "var(--muted)" }}>Your affiliate link will appear here.</p>
      )}
      <h3 style={{ marginTop: "1.5rem" }}>Wallet history</h3>
      {txnsLoading ? (
        <TableSkeleton rows={3} cols={3} />
      ) : txnsError ? (
        <LoadError message={txnsError} onRetry={() => setTxnsKey((k) => k + 1)} />
      ) : txns.length === 0 ? (
        <p style={{ color: "var(--muted)" }}>
          No wallet activity yet. Share your link — your first ৳{REFERRAL_REWARD_BDT} arrives
          when a friend signs up with it.
        </p>
      ) : (
        <div style={{ overflowX: "auto" }}>
          <table className="tbl">
            <thead><tr><th>Date</th><th>Details</th><th>Amount</th></tr></thead>
            <tbody>
              {txns.map((t) => (
                <tr key={t.id}>
                  <td>{fmtTime(t.createdAt)}</td>
                  <td>
                    {reasonLabel(t.reason)}
                    {t.counterpartyName ? ` — with ${t.counterpartyName}` : ""}
                  </td>
                  <td style={{ color: t.type === "credit" ? "var(--success)" : "inherit", fontWeight: 700 }}>
                    {t.type === "credit" ? "+" : "−"}৳{t.amount}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
