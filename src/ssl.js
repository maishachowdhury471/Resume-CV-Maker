// SSLCommerz (sandbox) demo payments — client side.
// The site never holds the store password: it only calls the demo server,
// which creates the SSLCommerz session and returns the hosted payment page.
// The server URL comes from the build-time env var VITE_SSL_SERVER_URL.
// While the server is not deployed yet, SSL_DEMO_ENABLED is false and the
// payment pages show an honest "not connected yet" note instead of a button.

export const SSL_SERVER_URL = (import.meta.env.VITE_SSL_SERVER_URL || "").replace(/\/$/, "");
export const SSL_DEMO_ENABLED = SSL_SERVER_URL.length > 0;

export const SSL_PLANS = {
  pro: { amount: 199, label: "Pro 1 month" },
  "humanize-49": { amount: 49, label: "Humanize — 10 days" },
  "humanize-99": { amount: 99, label: "Humanize — 1 month" },
};

export async function checkSslHealth() {
  if (!SSL_DEMO_ENABLED) return null;
  try {
    const res = await fetch(`${SSL_SERVER_URL}/.netlify/functions/ssl-health`);
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

// Start a demo payment: ask the server for a payment page, then go there.
// Throws an Error with a plain message the UI can show.
export async function startSslPayment(planId, user, phone) {
  if (!SSL_DEMO_ENABLED) throw new Error("Demo payment is not connected yet.");
  const plan = SSL_PLANS[planId];
  if (!plan) throw new Error("Unknown plan.");
  if (!user) throw new Error("Please sign in with Google first.");
  const res = await fetch(`${SSL_SERVER_URL}/.netlify/functions/ssl-init`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      plan: planId,
      uid: user.uid,
      name: user.displayName || "",
      email: user.email || "",
      phone: (phone || "").trim(),
    }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    if (data.error === "not-configured") {
      throw new Error("Demo payment is not connected yet — please pay with bKash for now.");
    }
    throw new Error(data.message || data.error || "Could not start the demo payment.");
  }
  if (!data.url) throw new Error("Demo payment did not return a payment page.");
  window.location.href = data.url;
}
