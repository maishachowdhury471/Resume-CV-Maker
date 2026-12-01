// Shared loading states — one beautiful loader + skeletons used
// everywhere data comes from the backend, so no page ever shows a
// bare "Loading..." line again. English only. No emoji — the spinner
// is the Lucide LoaderCircle, and the mark is the site's own logo.
import { LoaderCircle, RotateCcw } from "lucide-react";

// Full-page loader: fills the viewport area (min-height) so the
// footer can never sit right under a one-line "Loading..." — used
// for app-level gates (auth / maintenance) and full-page loads.
export function PageLoader({ label = "Loading..." }) {
  return (
    <div className="loading-page" role="status" aria-live="polite">
      <div className="loading-page-inner fade-up">
        <img src="/favicon.svg" alt="" className="loading-logo" />
        <LoaderCircle className="loading-spin" size={40} aria-hidden="true" />
        <p className="loading-label">{label}</p>
      </div>
    </div>
  );
}

// Smaller centred spinner for one section — never blocks the page.
export function SectionLoader({ label = "Loading..." }) {
  return (
    <div className="loading-section" role="status" aria-live="polite">
      <LoaderCircle className="loading-spin" size={28} aria-hidden="true" />
      <p className="loading-label">{label}</p>
    </div>
  );
}

// Skeleton doc cards matching the dashboard's .doc-card layout, so
// nothing jumps when the real CVs arrive.
export function DocGridSkeleton({ count = 3 }) {
  return (
    <div className="doc-grid" aria-hidden="true">
      {Array.from({ length: count }).map((_, i) => (
        <div className="skeleton-card" key={i}>
          <div className="skeleton skeleton-title" />
          <div className="skeleton skeleton-line" style={{ width: "80%" }} />
          <div className="skeleton skeleton-line" style={{ width: "60%" }} />
          <div style={{ display: "flex", gap: "0.5rem", marginTop: "0.4rem" }}>
            <div className="skeleton skeleton-btn" />
            <div className="skeleton skeleton-btn" />
          </div>
        </div>
      ))}
    </div>
  );
}

// Skeleton rows shaped like the payments tables.
export function TableSkeleton({ rows = 3, cols = 5 }) {
  return (
    <div aria-hidden="true">
      {Array.from({ length: rows }).map((_, r) => (
        <div
          key={r}
          style={{
            display: "flex",
            gap: "0.8rem",
            padding: "0.7rem 0",
            borderBottom: "1px solid var(--border)",
          }}
        >
          {Array.from({ length: cols }).map((_, c) => (
            <div key={c} className="skeleton skeleton-line" style={{ flex: 1 }} />
          ))}
        </div>
      ))}
    </div>
  );
}

// Skeleton form fields shaped like the Profile Settings card.
export function FormSkeleton() {
  return (
    <div className="card" style={{ maxWidth: "560px", margin: "0 auto" }} aria-hidden="true">
      <div className="skeleton skeleton-title" style={{ marginBottom: "1.2rem" }} />
      {[0, 1, 2].map((i) => (
        <div key={i} style={{ marginBottom: "1rem" }}>
          <div className="skeleton skeleton-line" style={{ width: "30%", marginBottom: "0.5rem" }} />
          <div className="skeleton" style={{ height: "42px", borderRadius: "10px" }} />
        </div>
      ))}
      <div style={{ display: "flex", gap: "0.6rem", marginTop: "1.4rem" }}>
        <div className="skeleton skeleton-btn" style={{ width: "110px" }} />
        <div className="skeleton skeleton-btn" style={{ width: "150px" }} />
      </div>
    </div>
  );
}

// Error state with a retry action — shown instead of loading forever.
export function LoadError({ message, onRetry }) {
  return (
    <div className="error-box" role="alert">
      <p style={{ margin: "0 0 0.8rem" }}>{message || "Could not load this. Please try again."}</p>
      {onRetry && (
        <button type="button" className="btn small" onClick={onRetry}>
          <RotateCcw size={15} className="icon-inline" /> Try again
        </button>
      )}
    </div>
  );
}
