// "Pay online (SSLCommerz demo)" card — shared by /pro and /humanize.
// Demo / test mode: no real money moves. If the demo server is not
// connected yet, it says so honestly and no payment can be started.
import { useState } from "react";
import { Link } from "react-router-dom";
import { CreditCard, LoaderCircle } from "lucide-react";
import { SSL_DEMO_ENABLED, SSL_PLANS, startSslPayment } from "../ssl";

export default function SslDemoPay({ planId, user }) {
  const plan = SSL_PLANS[planId];
  const [phone, setPhone] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  if (!plan) return null;

  const pay = async () => {
    setError("");
    if (!user) {
      setError("Please sign in with Google first.");
      return;
    }
    if (!/^01[3-9]\d{8}$/.test(phone.trim())) {
      setError("Please enter your 11-digit mobile number (01XXXXXXXXX) — SSLCommerz needs it for the payment receipt.");
      return;
    }
    setBusy(true);
    try {
      await startSslPayment(planId, user, phone.trim());
    } catch (e) {
      setError(e.message || "Could not start the demo payment.");
      setBusy(false);
    }
  };

  return (
    <div className="card">
      <h3><CreditCard size={18} className="icon-inline" /> Pay online — SSLCommerz demo</h3>
      <p>
        <strong>Demo / test mode — no real money moves.</strong> Pay with a card,
        bKash, Nagad or Rocket on the SSLCommerz page, and {plan.label} activates
        automatically after payment. No TrxID, no waiting for approval.
      </p>
      {!SSL_DEMO_ENABLED ? (
        <p className="notice">
          Demo payment is not connected yet. Please try again later.
        </p>
      ) : !user ? (
        <p className="notice">
          Please sign in with Google first, then you can pay online (demo).
          <br />
          <Link className="btn" style={{ marginTop: "0.8rem" }} to="/login">Sign in with Google</Link>
        </p>
      ) : (
        <>
          <label>
            Your mobile number (for the payment receipt)
            <input
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="01XXXXXXXXX"
              inputMode="tel"
              maxLength={11}
            />
          </label>
          {error && <div className="error-box">{error}</div>}
          <button className="btn" type="button" onClick={pay} disabled={busy}>
            {busy ? (
              <>
                <LoaderCircle className="icon-inline spin-icon" size={16} /> Opening the payment page…
              </>
            ) : (
              `Pay ৳${plan.amount} online (demo)`
            )}
          </button>
          <p style={{ color: "var(--muted)", fontSize: "0.9rem" }}>
            Demo only: on the test payment page use the sandbox test card
            4111 1111 1111 1111 (any future date, CVV 111, OTP 111111) — no real
            money moves.
          </p>
        </>
      )}
    </div>
  );
}
