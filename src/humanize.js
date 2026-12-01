// Humanize — paid, login-gated, CLIENT-SIDE smart rewriter.
// Runs entirely in the user's own browser: no server, no API key in
// the bundle, no text ever leaves the device. It rewrites CV text to
// sound natural and human-written. It NEVER claims to be "100%
// guaranteed", never shows a fake "human score" or "AI detection
// score", and never claims it guarantees passing AI detectors —
// the UI copy says only that it rewrites text to sound natural.
// Style only: it never adds facts and never changes names, dates,
// numbers or job titles — the meaning stays identical.
//
// What it does:
//   (a) replaces AI-cliché words and phrases with plain ones
//   (b) uses natural contractions where they read well
//   (c) splits very long sentences (>25 words) at conjunctions
//   (d) removes filler phrases
// Every change is counted and shown to the user (e.g. "12 words
// replaced, 3 long sentences split") — never a fake percentage.

import { useEffect, useState } from "react";
import { doc, onSnapshot } from "firebase/firestore";
import { db } from "./firebase";
import { BKASH_NUMBER } from "./pro";

export { BKASH_NUMBER };

// Humanize plans — same manual bKash system as Pro: the user sends
// the money with bKash Send Money to BKASH_NUMBER, enters the TrxID
// + sender number on /humanize, Maisha approves in Superadmin, and
// Humanize is active for the plan's days from approval. No auto-renew.
export const HUMANIZE_PLANS = [
  { id: "humanize-49", price: 49, days: 10, label: "Humanize — 10 days", short: "৳49 / 10 days" },
  { id: "humanize-99", price: 99, days: 30, label: "Humanize — 1 month", short: "৳99 / 1 month" },
];

export function humanizePlanById(planId) {
  return HUMANIZE_PLANS.find((p) => p.id === planId) || null;
}

export function isHumanizeActive(profile) {
  if (!profile || !profile.humanizePlan) return false;
  const until = profile.humanizeUntil;
  if (!until) return false;
  const date = typeof until.toDate === "function" ? until.toDate() : new Date(until);
  return date.getTime() > Date.now();
}

// Reads the signed-in user's profile (users/{uid}) and reports whether
// their Humanize plan is active right now. Guests and non-payers get
// isHumanize=false.
export function useHumanizeStatus(user) {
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
  return { profile, isHumanize: isHumanizeActive(profile), loaded };
}

export function formatHumanizeUntil(profile) {
  const until = profile?.humanizeUntil;
  if (!until) return "";
  const date = typeof until.toDate === "function" ? until.toDate() : new Date(until);
  return date.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
}

export function humanizeDaysLeft(profile) {
  const until = profile?.humanizeUntil;
  if (!until) return 0;
  const date = typeof until.toDate === "function" ? until.toDate() : new Date(until);
  return Math.max(0, Math.ceil((date.getTime() - Date.now()) / (24 * 60 * 60 * 1000)));
}

// ---- The rewriter -------------------------------------------------
// [phrase, plain replacement] — longest phrases first, so "delve
// into" is replaced before "delve". A replacement of "" removes the
// filler phrase. Word boundaries keep "use" from touching "useful".
const CLICHE = [
  ["due to the fact that", "because"],
  ["it is important to note that", ""],
  ["it's important to note that", ""],
  ["it is worth noting that", ""],
  ["in today's fast-paced world", ""],
  ["in the process of", ""],
  ["a testament to", "shows"],
  ["at the end of the day", ""],
  ["in order to", "to"],
  ["with regard to", "about"],
  ["with respect to", "about"],
  ["when it comes to", "for"],
  ["on a daily basis", "daily"],
  ["in the event that", "if"],
  ["a wide range of", "many"],
  ["as a matter of fact", ""],
  ["needless to say", ""],
  ["in a nutshell", ""],
  ["a number of", "several"],
  ["in addition", "also"],
  ["state-of-the-art", "modern"],
  ["cutting-edge", "modern"],
  ["passionate about", "keen on"],
  ["subsequent to", "after"],
  ["consequently", "so"],
  ["subsequently", "then"],
  ["groundbreaking", "new"],
  ["revolutionary", "new"],
  ["comprehensive", "complete"],
  ["furthermore", "also"],
  ["nevertheless", "still"],
  ["spearheaded", "led"],
  ["streamline", "simplify"],
  ["facilitate", "help"],
  ["meticulous", "careful"],
  ["innovative", "new"],
  ["delve into", "look into"],
  ["moreover", "also"],
  ["leverage", "use"],
  ["utilize", "use"],
  ["utilise", "use"],
  ["implement", "build"],
  ["harness", "use"],
  ["showcase", "show"],
  ["underscore", "show"],
  ["endeavour", "try"],
  ["endeavor", "try"],
  ["commence", "start"],
  ["terminate", "end"],
  ["acquire", "get"],
  ["numerous", "many"],
  ["seamless", "smooth"],
  ["paramount", "important"],
  ["pivotal", "key"],
  ["crucial", "important"],
  ["robust", "strong"],
  ["dynamic", "active"],
  ["empower", "help"],
  ["foster", "build"],
  ["delve", "look into"],
  ["various", "different"],
  ["as a result", "so"],
  ["prior to", "before"],
  ["a lot of", "many"],
  ["vital", "important"],
];

const CONTRACTIONS = [
  ["cannot", "can't"],
  ["will not", "won't"],
  ["should not", "shouldn't"],
  ["would not", "wouldn't"],
  ["could not", "couldn't"],
  ["does not", "doesn't"],
  ["did not", "didn't"],
  ["have not", "haven't"],
  ["has not", "hasn't"],
  ["were not", "weren't"],
  ["was not", "wasn't"],
  ["are not", "aren't"],
  ["is not", "isn't"],
  ["do not", "don't"],
  ["that is", "that's"],
  ["there is", "there's"],
  ["we have", "we've"],
  ["they are", "they're"],
  ["you are", "you're"],
  ["we are", "we're"],
  ["it has", "it's"],
  ["it is", "it's"],
  ["i have", "I've"],
  ["i will", "I'll"],
  ["i would", "I'd"],
  ["i am", "I'm"],
  ["he is", "he's"],
  ["she is", "she's"],
];

// Conjunctions a long sentence can be split at (nearest the middle).
const SPLIT_POINTS = [
  ", and ", " and ", ", but ", " but ", ", so ", " so ",
  ", while ", " while ", ", which ", "; ", ", where ", " where ",
];

function escapeRegExp(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

// Replace one phrase, keeping a capital first letter when the matched
// text started with one. Returns [newText, hitCount].
function replacePhrase(text, from, to) {
  const re = new RegExp("\\b" + escapeRegExp(from) + "\\b", "gi");
  let hits = 0;
  const out = text.replace(re, (m) => {
    hits += 1;
    if (!to) return "";
    if (/^[A-Z]/.test(m) && /^[a-z]/.test(to)) return to.charAt(0).toUpperCase() + to.slice(1);
    return to;
  });
  return [out, hits];
}

// A verb-like word, used to check that the second half of a split
// is a real clause ("The owner tracks stock…") and not a noun phrase
// ("…and a user-friendly dashboard that handles…"). Without this
// check a split can leave a fragment behind.
const VERB_RE =
  /\b(is|are|was|were|has|have|had|will|can|could|should|would|may|might|lets|handles|tracks|sends|shows|gives|makes|takes|helps|works|builds|uses|runs|covers|includes|supports|provides|allows|creates|manages|offers|leads|teaches|writes|designs|develops|maintains|checks|keeps|prepares|[a-z]+(ed|ing))\b/i;

// Split sentences longer than 25 words at the conjunction nearest the
// middle. Returns [newText, splitCount]. Never touches numbers,
// dates or names — only where the sentence is cut.
function splitLongSentences(text) {
  let splits = 0;
  const parts = text.split(/(?<=[.!?])\s+/);
  const out = parts.map((sentence) => {
    const words = sentence.trim().split(/\s+/).filter(Boolean);
    if (words.length <= 25) return sentence;
    // Find the split point nearest the middle of the sentence whose
    // second half starts as a real clause (a verb within its first
    // four words) — otherwise the cut leaves a fragment behind.
    const candidates = [];
    for (const sep of SPLIT_POINTS) {
      let from = 0;
      let idx;
      while ((idx = sentence.toLowerCase().indexOf(sep, from)) !== -1) {
        candidates.push({ idx, sepLen: sep.length });
        from = idx + 1;
      }
    }
    candidates.sort((a, b) => Math.abs(a.idx - sentence.length / 2) - Math.abs(b.idx - sentence.length / 2));
    for (const { idx, sepLen } of candidates) {
      let rest = sentence.slice(idx + sepLen).trim();
      rest = rest.replace(/^(and|but|so|while|which|where)\s+/i, "");
      if (!rest) continue;
      const head = rest.split(/\s+/).slice(0, 4).join(" ");
      if (!VERB_RE.test(head)) continue; // not a clause — try the next point
      const first = sentence.slice(0, idx).replace(/[,;]\s*$/, "").trim();
      rest = rest.charAt(0).toUpperCase() + rest.slice(1);
      splits += 1;
      return first + ". " + rest;
    }
    return sentence;
  });
  return [out.join(" "), splits];
}

function cleanSpacing(text) {
  return text
    .replace(/[ \t]+/g, " ")
    .replace(/\s+([.,;:!?])/g, "$1")
    .replace(/([.,!?])([A-Za-z])/g, "$1 $2")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function capitaliseSentenceStarts(text) {
  return text.replace(/(^|[.!?]\s+)([a-z])/g, (m, pre, ch) => pre + ch.toUpperCase());
}

// Rewrite one block of text. Returns the rewritten text plus real
// counts of what changed — never a fake score or percentage.
export function humanizeText(input) {
  const counts = { replaced: 0, contractions: 0, split: 0, removed: 0 };
  if (!input || !input.trim()) return { text: input || "", counts, changed: 0 };
  let text = input;
  // (a) AI-cliché words and phrases -> plain words.
  for (const [from, to] of CLICHE) {
    const [next, hits] = replacePhrase(text, from, to);
    text = next;
    if (hits > 0) {
      if (to) counts.replaced += hits;
      else counts.removed += hits;
    }
  }
  // (b) Natural contractions.
  for (const [from, to] of CONTRACTIONS) {
    const [next, hits] = replacePhrase(text, from, to);
    text = next;
    counts.contractions += hits;
  }
  // (c) Split very long sentences.
  const [splitText, splits] = splitLongSentences(text);
  text = splitText;
  counts.split = splits;
  // Tidy up: spacing, then sentence-start capitals (fillers removed
  // at a sentence start can leave a lowercase word there).
  text = cleanSpacing(text);
  text = capitaliseSentenceStarts(text);
  const changed = counts.replaced + counts.contractions + counts.split + counts.removed;
  return { text, counts, changed };
}

export function describeCounts(counts) {
  const bits = [];
  if (counts.replaced > 0) bits.push(`${counts.replaced} word${counts.replaced > 1 ? "s" : ""} replaced`);
  if (counts.contractions > 0) bits.push(`${counts.contractions} contraction${counts.contractions > 1 ? "s" : ""} used`);
  if (counts.split > 0) bits.push(`${counts.split} long sentence${counts.split > 1 ? "s" : ""} split`);
  if (counts.removed > 0) bits.push(`${counts.removed} filler phrase${counts.removed > 1 ? "s" : ""} removed`);
  return bits.length ? bits.join(", ") : "No changes needed — this text already reads naturally.";
}
