// Affiliate + Wallet — client side.
// The browser NEVER moves money: it only calls the wallet server
// endpoints with the signed-in user's Firebase ID token. The server
// verifies the token, enforces every rule (own link, one referrer,
// 90-day cooldown, balance) and moves the taka in one transaction.
// This file only captures the ?ref= link, calls the endpoints and
// builds the share link.
import { auth } from "./firebase";
import { SSL_SERVER_URL } from "./ssl";

// The wallet endpoints live on the same demo server as the
// SSLCommerz demo. When the server URL is not configured, the
// affiliate and wallet features stay off with an honest note.
export const WALLET_ENABLED = SSL_SERVER_URL.length > 0;

export const REFERRAL_REWARD_BDT = 5;
export const REFERRAL_COOLDOWN_DAYS = 90;
export const SITE_URL = "https://resume-cv-maker-bd.web.app";

const PENDING_REF_KEY = "cvm_pending_ref";

export function buildAffiliateLink(code) {
  return `${SITE_URL}/?ref=${code}`;
}

// A visitor opened a referral link (?ref=CODE on any route): remember
// it so the reward can be claimed when they sign in. Last click wins.
export function captureReferralCode() {
  try {
    const code = new URLSearchParams(window.location.search).get("ref") || "";
    if (code.trim()) localStorage.setItem(PENDING_REF_KEY, code.trim());
  } catch {
    // Private mode or no storage — the link simply does not reward.
  }
}

export function getPendingReferralCode() {
  try {
    return localStorage.getItem(PENDING_REF_KEY) || "";
  } catch {
    return "";
  }
}

export function clearPendingReferralCode() {
  try {
    localStorage.removeItem(PENDING_REF_KEY);
  } catch {
    // Nothing to clear.
  }
  // Take ?ref= out of the address bar so a plain refresh cannot
  // re-claim the same click later.
  try {
    const url = new URL(window.location.href);
    if (url.searchParams.has("ref")) {
      url.searchParams.delete("ref");
      window.history.replaceState(null, "", url.pathname + url.search + url.hash);
    }
  } catch {
    // Address bar stays as it is.
  }
}

async function callWalletEndpoint(path, { method, body }) {
  if (!WALLET_ENABLED) throw new Error("Affiliate and wallet are not connected yet.");
  const user = auth.currentUser;
  if (!user) throw new Error("Please sign in with Google first.");
  const token = await user.getIdToken();
  const res = await fetch(`${SSL_SERVER_URL}/.netlify/functions/${path}`, {
    method,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.message || data.error || "Request failed. Please try again.");
  }
  return data;
}

// Get (or create, once) the caller's own referral code.
export async function ensureReferralCode() {
  return callWalletEndpoint("wallet-referral?action=ensure-code", { method: "GET" });
}

// Claim the ৳5 + ৳5 reward for a referral link. Returns the server's
// decision: { rewarded, reason, referrerName, newBalance }.
export async function claimReferral(code) {
  return callWalletEndpoint("wallet-referral", { method: "POST", body: { code } });
}

// Pay for a plan in full from the wallet. Returns the server's
// decision: { ok, reason, newBalance, until }.
export async function payWithWallet(planId) {
  return callWalletEndpoint("wallet-purchase", { method: "POST", body: { plan: planId } });
}
