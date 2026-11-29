// Pro package (manual bKash) — shared constants and helpers.
// Pro = 199 BDT per month. Pro users can use all 20 templates.
// Free users can use only these 4 templates (2 CV + 2 Resume).
// Payment is manual: the user sends 199 BDT with bKash Send Money to
// BKASH_NUMBER, enters the TrxID on the /pro page, and Maisha (superadmin)
// approves it. Pro then runs for 30 days from approval. No PIN or
// password is ever asked for, and no auto-renew or auto-charge exists.

import { useEffect, useState } from "react";
import { doc, onSnapshot } from "firebase/firestore";
import { db } from "./firebase";

export const BKASH_NUMBER = "01727687830";
export const PRO_PRICE_BDT = 199;
export const PRO_DAYS = 30;

export const FREE_TEMPLATE_IDS = [
  "cv-classic-green",
  "cv-modern-blue",
  "res-modern-blue",
  "res-classic-navy",
];

export function isFreeTemplate(templateId) {
  return FREE_TEMPLATE_IDS.includes(templateId);
}

export function isProActive(profile) {
  if (!profile || profile.isPro === false) return false;
  const until = profile.proUntil;
  if (!until) return false;
  const date = typeof until.toDate === "function" ? until.toDate() : new Date(until);
  return date.getTime() > Date.now();
}

// Reads the signed-in user's profile (users/{uid}) and reports whether
// their Pro is active right now. Guests and free users get isPro=false.
export function useProStatus(user) {
  const [profile, setProfile] = useState(null);
  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    if (!user) { setProfile(null); setLoaded(true); return undefined; }
    setLoaded(false);
    const unsub = onSnapshot(
      doc(db, "users", user.uid),
      (snap) => { setProfile(snap.exists() ? snap.data() : null); setLoaded(true); },
      () => { setProfile(null); setLoaded(true); }
    );
    return unsub;
  }, [user]);
  return { profile, isPro: isProActive(profile), loaded };
}

export function formatProUntil(profile) {
  const until = profile?.proUntil;
  if (!until) return "";
  const date = typeof until.toDate === "function" ? until.toDate() : new Date(until);
  return date.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
}
