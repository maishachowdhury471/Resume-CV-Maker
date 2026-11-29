// Miniature template preview — each template draws its own tiny layout
// (banner band, sidebar rail, centred header, heading style, skills
// shape), so the cards on the home page and in the builder picker no
// longer all look like the same grey skeleton. The lock overlay shows
// when a Pro template is locked for the viewer.
export default function TemplateMini({ t, locked }) {
  const accent = t.accent;
  const isSidebar = t.layout === "sidebar";
  const isBanner = t.header === "banner";
  const isCenter = t.header === "center";

  const line = (w, key) => (
    <i key={key} style={{ display: "block", height: 7, borderRadius: 4, background: "#d1d5db", marginBottom: 7, width: w }} />
  );
  const whiteLine = (w, key) => (
    <i key={key} style={{ display: "block", height: 6, borderRadius: 4, background: "rgba(255,255,255,0.92)", marginBottom: 4, width: w }} />
  );

  const headingMark = (key) => {
    if (t.heading === "side")
      return (
        <div key={key} style={{ display: "flex", gap: 6, marginBottom: 6 }}>
          <span style={{ width: 4, flex: "none", background: accent, borderRadius: 2 }} />
          <span style={{ flex: 1 }}>{line("60%", "h")}</span>
        </div>
      );
    if (t.heading === "boxed")
      return <div key={key} style={{ width: 52, height: 10, background: accent, borderRadius: 3, marginBottom: 7 }} />;
    if (t.heading === "caps")
      return (
        <div key={key} style={{ display: "flex", gap: 4, marginBottom: 7 }}>
          {[0, 1, 2].map((i) => (
            <span key={i} style={{ width: 14, height: 7, background: accent, borderRadius: 2, opacity: 0.75 }} />
          ))}
        </div>
      );
    if (t.heading === "center")
      return (
        <div key={key} style={{ display: "flex", justifyContent: "center", marginBottom: 7 }}>
          <span style={{ width: 26, height: 3, background: accent, borderRadius: 2 }} />
        </div>
      );
    return <div key={key} style={{ height: 2, background: accent, borderRadius: 2, marginBottom: 8, opacity: 0.85 }} />;
  };

  const skillsHint = () => {
    if (t.skillsStyle === "dots")
      return <div className="mini-dots" style={{ marginTop: 6 }}>• • • • • •</div>;
    if (t.skillsStyle === "list2")
      return (
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "4px 8px", marginTop: 6 }}>
          {[0, 1, 2, 3].map((i) => (
            <i key={i} style={{ display: "block", height: 6, borderRadius: 3, background: "#d1d5db" }} />
          ))}
        </div>
      );
    return (
      <div className="mini-chips">
        {[0, 1, 2].map((i) => (
          <i key={i} />
        ))}
      </div>
    );
  };

  const body = (keyPrefix) => (
    <div key={keyPrefix} className="lines" style={{ padding: "10px 12px" }}>
      {headingMark(`${keyPrefix}-h1`)}
      {line("100%", `${keyPrefix}-l1`)}
      {line("78%", `${keyPrefix}-l2`)}
      {headingMark(`${keyPrefix}-h2`)}
      {line("90%", `${keyPrefix}-l3`)}
      {skillsHint()}
    </div>
  );

  const headerPart = () => {
    if (isBanner)
      return (
        <div className="mini-banner" style={{ background: accent }}>
          {whiteLine("55%", "b1")}
          {whiteLine("78%", "b2")}
        </div>
      );
    if (isCenter)
      return (
        <div className="mini-center">
          <i style={{ width: 60, height: 10, background: accent }} />
          <i className="short" />
          <i style={{ width: "78%" }} />
        </div>
      );
    return (
      <div className="lines" style={{ padding: "10px 12px 0" }}>
        <i style={{ display: "block", height: 10, borderRadius: 5, background: accent, width: "55%", marginBottom: 7 }} />
        {line("80%", "c1")}
      </div>
    );
  };

  return (
    <div className="tpl-mini">
      {isSidebar ? (
        <div className="mini-side">
          <div className="mini-rail" style={{ background: accent }}>
            {whiteLine("80%", "r1")}
            {whiteLine("60%", "r2")}
            {whiteLine("70%", "r3")}
          </div>
          <div className="mini-main">{body("sb")}</div>
        </div>
      ) : (
        <>
          {headerPart()}
          {body("m")}
        </>
      )}
      {locked && <div className="lock-overlay">🔒 Pro</div>}
    </div>
  );
}
