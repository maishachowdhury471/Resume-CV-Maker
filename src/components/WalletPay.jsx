// "Pay with wallet" card — shared by /pro and /humanize.
// Pays for the plan IN FULL from the wallet balance: only the price
// is deducted, the rest stays. When the balance is below the price,
// the card shows exactly: "Your wallet balance is less than the
// package price." — and the online (SSLCommerz demo) payment stays
// available next to it. The server decides: it checks the balance
// again and refuses an insufficient payment, so the balance shown
// here is only ever a preview.
import { useState } from "react";
import { Wallet, LoaderCircle } from "lucide-react";
import { SSL_PLANS } from "../ssl";
import { WALLET_ENABLED, payWithWallet } from "../affiliate";
import { useProStatus } from "../pro";

export const INSUFFICIENT_BALANCE_MESSAGE =
  "Your wallet balance is less than the package price.";

export default function WalletPay({ planId, user, onPaid }) {
  const plan = SSL_PLANS[planId];
  const { profile } = useProStatus(user);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  if (!plan) return null;

  const balance = Number(profile?.walletBalance || 0);
  const enough = balance >= plan.amount;

  const pay = async () => {
    setError("");
    setSuccess("");
    if (!user) {
      setError("Please sign in with Google first.");
      return;
    }
    if (!enough) {
      setError(INSUFFICIENT_BALANCE_MESSAGE);
      return;
    }
    if (
      !window.confirm(
        `Pay ৳${plan.amount} from your wallet for ${plan.label}? Your new balance will be ৳${balance - plan.amount}.`
      )
    ) {
      return;
    }
    setBusy(true);
    try {
      const res = await payWithWallet(planId);
      if (!res.ok) {
        if (res.reason === "insufficient-balance") {
          setError(INSUFFICIENT_BALANCE_MESSAGE);
        } else {
          setError(res.message || res.error || "Could not pay from your wallet.");
        }
        return;
      }
      setSuccess(
        `Paid ৳${plan.amount} from your wallet — ${plan.label} is now active. Your new balance is ৳${res.newBalance}.`
      );
      if (onPaid) onPaid();
    } catch (e) {
      setError(e.message || "Could not pay from your wallet.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="card">
      <h3><Wallet size={18} className="icon-inline" /> Pay with wallet</h3>
      <p>
        Use the balance you earned from referrals. No card, no OTP — the
        package price is taken from your wallet, and the rest stays.
      </p>
      {!WALLET_ENABLED ? (
        <p className="notice">Wallet payment is not connected yet. Please try again later.</p>
      ) : !user ? (
        <p className="notice">Please sign in with Google first to use your wallet.</p>
      ) : (
        <>
          <p>
            Your wallet balance: <strong>৳{balance}</strong>
          </p>
          {error && <div className="error-box">{error}</div>}
          {success && <p style={{ color: "var(--success)" }}>{success}</p>}
          {!enough && !success && (
            <div className="error-box">{INSUFFICIENT_BALANCE_MESSAGE}</div>
          )}
          <button className="btn" type="button" onClick={pay} disabled={busy || !enough || !!success}>
            {busy ? (
              <>
                <LoaderCircle className="icon-inline spin-icon" size={16} /> Paying…
              </>
            ) : (
              `Pay ৳${plan.amount} from wallet`
            )}
          </button>
          <p style={{ color: "var(--muted)", fontSize: "0.9rem" }}>
            Earn ৳5 for every friend who signs up with your affiliate link — you both get ৳5.
          </p>
        </>
      )}
    </div>
  );
}
