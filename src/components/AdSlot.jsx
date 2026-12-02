import { useEffect, useState } from "react";
import { collection, getDocs, limit, query } from "firebase/firestore";
import { db } from "../firebase";

// Ad slot (Maisha, 2026-12-01; image/GIF-only since 2026-12-02): shows
// ONE superadmin ad for a given placement ("home" | "dashboard" |
// "builder"). Ads are few — a handful of superadmin-created documents
// — so the whole collection is fetched (max 50) and filtered
// client-side, which needs no composite index. An ad is eligible only
// while it is active and its end time is still ahead, and only image
// or GIF ads are ever shown (video ads are not supported). When
// several are eligible for the same slot, one is picked at random on
// each page load. The slot renders NOTHING (no space, no placeholder)
// while loading or when no ad is eligible, so it can never break a
// page or leave a gap. The whole ad is one link: clicking it opens the
// advertiser's page in a new tab. A small "Ad" label marks it as an
// advertisement.
function isEligible(ad, now) {
  if (!ad || ad.active !== true) return false;
  const ends = ad.endsAt && typeof ad.endsAt.toDate === "function" ? ad.endsAt.toDate() : null;
  return ends ? ends.getTime() > now : false;
}

export default function AdSlot({ placement }) {
  const [ad, setAd] = useState(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const snap = await getDocs(query(collection(db, "ads"), limit(50)));
        if (cancelled) return;
        const now = Date.now();
        const eligible = snap.docs
          .map((d) => ({ id: d.id, ...d.data() }))
          .filter((a) => a.placement === placement && isEligible(a, now) && (a.mediaType === "image" || a.mediaType === "gif"));
        if (eligible.length > 0) {
          setAd(eligible[Math.floor(Math.random() * eligible.length)]);
        }
      } catch (e) {
        // Ads must never break the page — a failed load just hides the slot.
        console.warn("Could not load ads:", e.message);
      }
    })();
    return () => { cancelled = true; };
  }, [placement]);

  if (!ad) return null;

  const media = (
    <img src={ad.mediaUrl} alt={ad.title || "Advertisement"} loading="lazy" />
  );

  return (
    <div className="ad-slot">
      <a href={ad.linkUrl} target="_blank" rel="noopener noreferrer" aria-label={ad.title || "Advertisement"}>
        {media}
      </a>
      <span className="ad-label">Ad</span>
    </div>
  );
}
