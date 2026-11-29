import { forwardRef } from "react";

// A4 sheet preview. Always renders on a clean white sheet so the PDF and
// print output look right, even when the site is in dark mode.
const Preview = forwardRef(function Preview({ data, template, color, docType }, ref) {
  const p = data.personal || {};
  const accent = color || template.accent;
  const fresher = template.fresher;

  const contact = [p.email, p.phone, p.address, p.linkedin, p.github, p.website].filter(Boolean).join("  •  ");

  const edu = (data.education || []).filter((e) => e.school || e.degree);
  const exp = (data.experience || []).filter((e) => e.company || e.role);
  const proj = (data.projects || []).filter((x) => x.name);
  const certs = (data.certifications || []).filter(Boolean);
  const lang = (data.languages || []).filter((x) => x.name);
  const refs = (data.references || []).filter((x) => x.name);
  const skills = data.skills || [];

  // Heading style comes from the template: "line" (underline, default),
  // "side" (accent bar on the left) or "caps" (spaced small caps).
  const headingStyle = template.heading || "line";
  const section = (title) => {
    if (headingStyle === "side")
      return <h2 style={{ borderLeft: `4px solid ${accent}`, borderBottom: "none", paddingLeft: "0.5em", color: accent }}>{title}</h2>;
    if (headingStyle === "caps")
      return <h2 style={{ borderBottom: "none", letterSpacing: "0.16em", color: accent }}>{title}</h2>;
    return <h2 style={{ borderColor: accent, color: accent }}>{title}</h2>;
  };

  const eduBlock = edu.length > 0 && (
    <section>
      {section("Education")}
      {edu.map((e, i) => (
        <div key={i}>
          <h3>
            {e.degree} {e.field ? `in ${e.field}` : ""}
          </h3>
          <p>
            {e.school}
            {(e.startYear || e.endYear) && (
              <span className="meta"> — {e.startYear}{e.endYear ? ` – ${e.endYear}` : ""}</span>
            )}
          </p>
          {e.result && <p className="meta">{e.result}</p>}
        </div>
      ))}
    </section>
  );

  const skillsBlock = skills.length > 0 && (
    <section>
      {section("Skills")}
      <div className="skill-tags">
        {skills.map((s, i) => (
          <span key={i}>{s}</span>
        ))}
      </div>
    </section>
  );

  const expBlock = exp.length > 0 && (
    <section>
      {section("Experience")}
      {exp.map((e, i) => (
        <div key={i}>
          <h3>{e.role}</h3>
          <p>
            {e.company}
            {(e.startDate || e.endDate) && (
              <span className="meta"> — {e.startDate}{e.endDate ? ` – ${e.endDate}` : ""}{e.current ? " (Present)" : ""}</span>
            )}
          </p>
          {e.points && (
            <ul>
              {e.points.split("\n").filter(Boolean).map((line, j) => (
                <li key={j}>{line}</li>
              ))}
            </ul>
          )}
        </div>
      ))}
    </section>
  );

  const projBlock = proj.length > 0 && (
    <section>
      {section("Projects")}
      {proj.map((x, i) => (
        <div key={i}>
          <h3>{x.name}{x.role ? <span className="meta"> — {x.role}</span> : null}</h3>
          {x.link && <p className="meta">{x.link}</p>}
          {x.description && <p>{x.description}</p>}
        </div>
      ))}
    </section>
  );

  const langBlock = lang.length > 0 && (
    <section>
      {section("Languages")}
      <p>{lang.map((l) => `${l.name}${l.level ? ` (${l.level})` : ""}`).join("  •  ")}</p>
    </section>
  );

  const certBlock = certs.length > 0 && (
    <section>
      {section("Certifications")}
      <ul>
        {certs.map((c, i) => (
          <li key={i}>{c}</li>
        ))}
      </ul>
    </section>
  );

  const refBlock = refs.length > 0 && (
    <section>
      {section("References")}
      {refs.map((r, i) => (
        <p key={i}>
          {r.name}
          {r.relation ? <span className="meta"> — {r.relation}</span> : null}
          {r.contact ? <span className="meta"> — {r.contact}</span> : null}
        </p>
      ))}
    </section>
  );

  // Header style comes from the template: "left" (default), "center" or
  // "banner" (full-width accent band with white text).
  const headerStyle = template.header || "left";
  const header = (
    <header style={headerStyle === "center" ? { textAlign: "center" } : undefined}>
      {p.photo && <img className="photo" src={p.photo} alt="Profile photo" />}
      <h1 style={{ color: template.layout === "sidebar" ? accent : "#111827" }}>
        {p.fullName || "Your Name"}
      </h1>
      {p.jobTitle && <div className="jobtitle">{p.jobTitle}</div>}
      {contact && <div className="contact">{contact}</div>}
    </header>
  );

  const bannerHeader = (
    <div style={{ background: accent, color: "#fff", margin: "-5.5% -5.5% 0", padding: "5.5% 5.5% 3%" }}>
      <h1 style={{ color: "#fff" }}>{p.fullName || "Your Name"}</h1>
      {p.jobTitle && <div style={{ opacity: 0.9, fontSize: "1.15em" }}>{p.jobTitle}</div>}
      {contact && <div style={{ opacity: 0.85, marginTop: "0.4em" }}>{contact}</div>}
    </div>
  );

  const summaryBlock = data.summary && (
    <section>
      {section("Summary")}
      <p>{data.summary}</p>
    </section>
  );

  // Fresher templates lead with Education, Skills, Projects.
  const body = fresher
    ? [summaryBlock, eduBlock, skillsBlock, projBlock, certBlock, expBlock, langBlock, refBlock]
    : [summaryBlock, expBlock, eduBlock, skillsBlock, projBlock, certBlock, langBlock, refBlock];

  return (
    <div
      className="sheet"
      ref={ref}
      id="cv-sheet"
      style={template.font === "serif" ? { fontFamily: "Georgia, 'Times New Roman', serif" } : undefined}
    >
      {template.layout === "sidebar" ? (
        <>
          <div style={{ background: accent, color: "#fff", margin: "-5.5% -5.5% 0", padding: "5.5% 5.5% 3%" }}>
            <h1 style={{ color: "#fff" }}>{p.fullName || "Your Name"}</h1>
            {p.jobTitle && <div style={{ opacity: 0.9, fontSize: "1.15em" }}>{p.jobTitle}</div>}
            {contact && <div style={{ opacity: 0.85, marginTop: "0.4em" }}>{contact}</div>}
          </div>
          <div className="side" style={{ marginTop: "1em" }}>
            <div className="main">{body.slice(0, 3)}</div>
            <div className="rail">{body.slice(3)}</div>
          </div>
        </>
      ) : (
        <>
          {headerStyle === "banner" ? bannerHeader : header}
          {body}
        </>
      )}
      <div style={{ marginTop: "1.2em", fontSize: "0.85em", color: "#9ca3af", textAlign: "center" }}>
        {docType} — made with CV &amp; Resume Maker
      </div>
    </div>
  );
});

export default Preview;
