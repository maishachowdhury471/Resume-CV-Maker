// Miniature template preview — a REAL scaled-down CV, not a skeleton.
// It mirrors Preview.jsx exactly: same header (left / centre / banner),
// same heading style (line / side / caps / boxed / centre), same fonts,
// same skills style (chips / dots / two-column list), same experience
// style (plain / timeline / bold), same contact style (dots / pipes /
// stacked) and the same section order (the template's "lead" section
// first). The text is tiny but REAL — the person's name, real section
// headings and real words — so each of the 20 cards looks like its own
// template at a glance. The lock overlay shows when a Pro template is
// locked for the viewer.
import { Lock } from "lucide-react";
import { sampleForTemplate } from "../data";

const SHORT_SKILLS = (skills) => skills.filter((s) => s.length <= 16).slice(0, 5);
// Mini text is ellipsised visually, but a long unbroken string still
// sets the card's min-content width and would force the grid column
// wider than the phone (the full project description is ~200 chars).
// So long lines are shortened in the text itself, too.
const short = (s, n) => (s && s.length > n ? `${s.slice(0, n - 1).trim()}…` : s || "");

export default function TemplateMini({ t, locked }) {
  const accent = t.accent;
  const data = sampleForTemplate(t);
  const p = data.personal || {};
  const skills = SHORT_SKILLS(data.skills || []);
  const job = (data.experience || [])[0] || {};
  const edu = (data.education || [])[0] || {};
  const proj = (data.projects || [])[0] || {};
  const isSidebar = t.layout === "sidebar";
  const isBanner = t.header === "banner" || isSidebar;
  const isCenter = t.header === "center";
  const isSerif = t.font === "serif";
  const contactStyle = t.contactStyle || "dots";

  // Contact line, exactly like Preview.jsx: dots, pipes or stacked.
  // In the mini the line is always one line (a stacked two-line
  // contact would push the tallest minis past the phone card height).
  const contactParts = [p.email, p.phone].filter(Boolean);
  const contactLine =
    contactStyle === "pipes" ? contactParts.join("  |  ") : contactParts.join("  •  ");
  const contact = <div className="mini-contact">{contactLine}</div>;
  const contactWhite = <div className="mini-contact white">{contactLine}</div>;

  const nameSize = t.layout === "elegant" ? 14 : t.layout === "minimal" ? 12 : 13;
  const nameColor = isBanner
    ? "#fff"
    : t.layout === "creative" || t.layout === "sidebar"
      ? accent
      : "#111827";

  // The mini header shows the name and the contact line only — the job
  // title is the same on every card, so it adds height but no identity.
  const header = isBanner ? (
    <div className="mini-banner" style={{ background: accent }}>
      <div className="mini-name" style={{ color: "#fff", fontSize: nameSize }}>{p.fullName}</div>
      {contactWhite}
    </div>
  ) : isCenter ? (
    <div className="mini-center">
      <div className="mini-name" style={{ color: nameColor, fontSize: nameSize }}>{p.fullName}</div>
      {contact}
    </div>
  ) : (
    <div className="mini-left">
      <div className="mini-name" style={{ color: nameColor, fontSize: nameSize }}>{p.fullName}</div>
      {contact}
    </div>
  );

  // Section heading, exactly like Preview.jsx.
  const heading = (title) => {
    const base = { color: accent };
    if (t.heading === "side")
      return (
        <div className="mini-h side" style={{ ...base, borderLeft: `3px solid ${accent}` }}>
          {title}
        </div>
      );
    if (t.heading === "caps")
      return (
        <div className="mini-h caps" style={base}>
          {title}
        </div>
      );
    if (t.heading === "boxed")
      return (
        <div className="mini-h boxed" style={{ background: accent, color: "#fff" }}>
          {title}
        </div>
      );
    if (t.heading === "center")
      return (
        <div className="mini-h center" style={base}>
          {title}
          <span style={{ background: accent }} />
        </div>
      );
    return (
      <div className="mini-h line" style={{ ...base, borderBottom: `1px solid ${accent}` }}>
        {title}
      </div>
    );
  };

  // One section's content, in tiny real text.
  const sectionBody = (key) => {
    if (key === "skills") {
      if (t.skillsStyle === "dots")
        return <div className="mini-dots">{skills.join("  •  ")}</div>;
      if (t.skillsStyle === "list2")
        return (
          <div className="mini-list2">
            {skills.slice(0, 4).map((s) => (
              <span key={s}>• {s}</span>
            ))}
          </div>
        );
      return (
        <div className="mini-chips">
          {skills.map((s) => (
            <span
              key={s}
              style={
                t.layout === "minimal"
                  ? { background: "transparent", border: "1px solid #d1d5db", color: "#374151", borderRadius: 999 }
                  : {
                      background: `${accent}1f`,
                      color: accent,
                      borderRadius: t.layout === "creative" ? 4 : 999,
                    }
              }
            >
              {s}
            </span>
          ))}
        </div>
      );
    }
    if (key === "experience") {
      const inner = (
        <>
          <div
            className="mini-item-title"
            style={t.expStyle === "bold" ? { color: accent } : undefined}
          >
            {job.role}
          </div>
          <div className="mini-item-sub">
            {job.company}
            {job.startDate ? ` — ${job.startDate}${job.endDate ? ` – ${job.endDate}` : ""}` : ""}
          </div>
        </>
      );
      return t.expStyle === "timeline" ? (
        <div className="mini-timeline" style={{ borderLeft: `2px solid ${accent}` }}>
          {inner}
        </div>
      ) : (
        inner
      );
    }
    if (key === "education")
      return (
        <>
          <div className="mini-item-title">
            {edu.degree}
            {edu.field ? ` in ${edu.field}` : ""}
          </div>
          <div className="mini-item-sub">{short(edu.school, 42)}</div>
        </>
      );
    // projects
    return (
      <>
        <div className="mini-item-title">{short(proj.name, 42)}</div>
        <div className="mini-item-sub">{short(proj.description, 42)}</div>
      </>
    );
  };

  const section = (key, title) => (
    <div key={key} className="mini-sec">
      {heading(title)}
      {sectionBody(key)}
    </div>
  );

  // Compact one-line skills strip, used when Skills is not one of the
  // two full sections below — the skills style (chips / dots / list)
  // still shows, without a heading, so the mini stays short enough
  // to fit the card at phone height.
  const skillsStrip = () => {
    if (t.skillsStyle === "dots")
      return <div className="mini-dots">{skills.slice(0, 4).join("  •  ")}</div>;
    if (t.skillsStyle === "list2")
      return (
        <div className="mini-dots">{skills.slice(0, 4).map((s) => `• ${s}`).join("  ")}</div>
      );
    return (
      <div className="mini-chips">
        {skills.slice(0, 3).map((s) => (
          <span
            key={s}
            style={
              t.layout === "minimal"
                ? { background: "transparent", border: "1px solid #d1d5db", color: "#374151", borderRadius: 999 }
                : {
                    background: `${accent}1f`,
                    color: accent,
                    borderRadius: t.layout === "creative" ? 4 : 999,
                  }
            }
          >
            {s}
          </span>
        ))}
      </div>
    );
  };

  // Section order mirrors Preview.jsx: the template's "lead" section
  // comes right after the header, then Experience, Education, Skills
  // and Projects in their usual order. The mini shows the first TWO
  // full sections plus the skills strip (unless Skills is already one
  // of the two) — three full sections do not fit the 118px phone card.
  const leadKey = t.lead && t.lead !== "standard" ? t.lead : null;
  const order = ["experience", "education", "skills", "projects"];
  const ordered = leadKey
    ? [leadKey, ...order.filter((k) => k !== leadKey)]
    : order;
  const titles = {
    experience: "Experience",
    education: "Education",
    skills: "Skills",
    projects: "Projects",
  };
  const firstTwo = ordered.slice(0, 2);
  const showSkillsStrip = !firstTwo.includes("skills");
  const railSection = ordered[2];

  return (
    <div
      className="tpl-mini"
      style={isSerif ? { fontFamily: "Georgia, 'Times New Roman', serif" } : undefined}
    >
      {isSidebar ? (
        <>
          {header}
          <div className="mini-side">
            <div className="mini-main">{firstTwo.map((k) => section(k, titles[k]))}</div>
            <div className="mini-rail">
              {showSkillsStrip
                ? section("skills", "Skills")
                : section(railSection, titles[railSection])}
            </div>
          </div>
        </>
      ) : (
        <>
          {header}
          <div className="mini-body">
            {firstTwo.map((k) => section(k, titles[k]))}
            {showSkillsStrip && <div className="mini-skills-line">{skillsStrip()}</div>}
          </div>
        </>
      )}
      {locked && <div className="lock-overlay"><Lock size={20} /> Pro</div>}
    </div>
  );
}
