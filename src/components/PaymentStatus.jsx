// /payment-status — where SSLCommerz sends the user back after a demo payment.
// Reads ?status=success|failed|cancelled&plan=...&activated=true|false&tran_id=...
// and shows a plain message. Nothing here trusts the URL alone: the server
// already validated the payment with SSLCommerz before redirecting here.
import { Link, useSearchParams } from "react-router-dom";
import { CircleCheck, CircleX } from "lucide-react";

const PLAN_LABELS = {
  pro: "Pro",
  "humanize-49": "Humanize (10 days)",
  "humanize-99": "Humanize (1 month)",
};

const REASON_TEXT = {
  "validation-failed": "SSLCommerz could not confirm the payment.",
  "payment-failed": "The payment did not go through.",
  "not-configured": "The demo server is not set up yet.",
  "no-user": "The payment could not be linked to your account.",
  "server-error": "Something went wrong on the server.",
  "missing-details": "The payment page did not send back its details.",
};

export default function PaymentStatus() {
  const [params] = useSearchParams();
  const status = params.get("status") || "";
  const plan = params.get("plan") || "";
  const activated = params.get("activated") === "true";
  const tranId = params.get("tran_id") || "";
  const reason = params.get("reason") || "";
  const label = PLAN_LABELS[plan] || plan || "your plan";
  const isHumanize = plan.startsWith("humanize-");

  return (
    <div className="container section">
      <div className="card" style={{ maxWidth: "640px", margin: "0 auto", textAlign: "center" }}>
        {status === "success" && activated && (
          <>
            <CircleCheck size={44} color="var(--accent)" />
            <h1>Payment successful</h1>
            <p>
              Your demo payment went through and <strong>{label}</strong> is now
              active on your account. This was a test payment — no real money moved.
            </p>
            {tranId && <p style={{ color: "var(--muted)" }}>Transaction ID: {tranId}</p>}
            <Link className="btn" to="/dashboard">Go to My Dashboard</Link>
            {" "}
            <Link className="btn ghost" to="/builder">Open the Builder</Link>
          </>
        )}
        {status === "success" && !activated && (
          <>
            <CircleCheck size={44} color="var(--accent)" />
            <h1>Payment verified</h1>
            <p>
              Your demo payment was confirmed by SSLCommerz, but automatic
              activation is not set up on the server yet, so <strong>{label}</strong>{" "}
              is not active yet. Please keep your transaction ID
              {tranId ? <> (<strong>{tranId}</strong>)</> : ""} and tell Maisha — she
              will activate it for you. You can also pay with bKash instead.
            </p>
            <Link className="btn" to={isHumanize ? "/humanize" : "/pro"}>
              Back to {isHumanize ? "Humanize" : "Pro"}
            </Link>
          </>
        )}
        {status === "failed" && (
          <>
            <CircleX size={44} color="#b91c1c" />
            <h1>Payment did not go through</h1>
            <p>
              {REASON_TEXT[reason] || "The payment was not completed."} No money
              was taken — this is a demo, so no real money moves. You can try
              again, or pay with bKash instead.
            </p>
            <Link className="btn" to={isHumanize ? "/humanize" : "/pro"}>
              Try again — {isHumanize ? "Humanize" : "Pro"}
            </Link>
          </>
        )}
        {status === "cancelled" && (
          <>
            <CircleX size={44} color="var(--muted)" />
            <h1>Payment cancelled</h1>
            <p>
              You cancelled the payment. Nothing was charged — this is a demo,
              so no real money moves. You can pay with bKash instead, or try
              the demo again later.
            </p>
            <Link className="btn" to={isHumanize ? "/humanize" : "/pro"}>
              Back to {isHumanize ? "Humanize" : "Pro"}
            </Link>
          </>
        )}
        {!["success", "failed", "cancelled"].includes(status) && (
          <>
            <h1>Payment status</h1>
            <p style={{ color: "var(--muted)" }}>
              This page shows the result of a demo payment. If you just paid,
              please go back to the payment page.
            </p>
            <Link className="btn" to="/">Back to Home</Link>
          </>
        )}
      </div>
    </div>
  );
}
