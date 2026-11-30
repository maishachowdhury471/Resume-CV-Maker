import { forwardRef, useEffect, useLayoutEffect, useRef, useState } from "react";
import { computePageBreaks } from "../pagination";

// A4 sheet preview, paginated into real A4 pages.
// Maisha's rule: a Resume is exactly 1 page, a CV is 2 to 4 pages.
// The content is split into small blocks (header, each job, each project,
// each section). Page breaks always fall on a block boundary, so no block
// is ever cut in half — unless one block alone is taller than a page.
// The preview shows one .sheet per page; the PDF is made from the same
// pages, so the preview and the PDF always have the same page count.
// Always renders on a clean white sheet so the PDF and print output look
// right, even when the site is in dark mode.

const A4_RATIO = 297 / 210; // height / width of an A4 page
const SHEET_PAD = 0.045; // .sheet padding is 4.5% of its width
// The sheet is ALWAYS laid out at a fixed A4 width (794px = 210mm at
// 96dpi) and scaled down with a CSS transform to fit the preview column.
// That makes the page count the same on every screen: a phone's narrow
// column only shrinks the page visually, it never reflows the text, so
// a Resume that fits on 1 page on a laptop also fits on 1 page on a
// phone — and the PDF (made from the same pages, unscaled) matches.
// The base font size (15.4px at 794px wide) is chosen so the preview
// looks exactly as it did before, when the sheet was fluid.

const Preview = forwardRef(function Preview(
  { data, template, color, docType, maxPages = 4, onPageCount },
  ref
) {
  const p = data.personal || {};
  const accent = color || template.accent;
  const fresher = template.fresher;

  // Contact line style comes from the template: "dots" (a • b • c),
  // "pipes" (a | b | c) or "stacked" (one line each).
  const contactStyle = template.contactStyle || "dots";
  const contactParts = [p.email, p.phone, p.address, p.linkedin, p.github, p.website].filter(Boolean);
  const contact =
    contactStyle === "stacked"
      ? contactParts.map((c, i) => (
          <div key={i} style={{ lineHeight: 1.5 }}>
            {c}
          </div>
        ))
      : contactParts.join(contactStyle === "pipes" ? "  |  " : "  •  ");

  const edu = (data.education || []).filter((e) => e.school || e.degree);
  const exp = (data.experience || []).filter((e) => e.company || e.role);
  const proj = (data.projects || []).filter((x) => x.name);
  const certs = (data.certifications || []).filter(Boolean);
  const lang = (data.languages || []).filter((x) => x.name);
  const refs = (data.references || []).filter((x) => x.name);
  const skills = data.skills || [];

  // Heading style comes from the template: "line" (underline, default),
  // "side" (accent bar on the left), "caps" (spaced small caps),
  // "boxed" (accent background, white text) or "center" (centred heading
  // with a short accent rule under it).
  const headingStyle = template.heading || "line";
  const section = (title) => {
    if (headingStyle === "side")
      return <h2 style={{ borderLeft: `4px solid ${accent}`, borderBottom: "none", paddingLeft: "0.5em", color: accent }}>{title}</h2>;
    if (headingStyle === "caps")
      return <h2 style={{ borderBottom: "none", letterSpacing: "0.16em", color: accent }}>{title}</h2>;
    if (headingStyle === "boxed")
      return (
        <h2 style={{ background: accent, color: "#fff", borderBottom: "none", padding: "0.25em 0.6em", borderRadius: "4px" }}>
          {title}
        </h2>
      );
    if (headingStyle === "center")
      return (
        <div>
          <h2 style={{ borderBottom: "none", textAlign: "center", color: accent }}>{title}</h2>
          <div style={{ width: "3em", height: "3px", background: accent, margin: "-0.15em auto 0.4em", borderRadius: "2px" }} />
        </div>
      );
    return <h2 style={{ borderColor: accent, color: accent }}>{title}</h2>;
  };

  // Each section is an array of blocks. The section heading lives inside
  // the first block of the section, so a heading can never end up alone
  // at the bottom of a page. Every block carries data-block so the page
  // breaks can be measured, and data-section so a whole section (heading
  // + all its items) is treated as one unbreakable unit — a page break
  // never falls inside a section (see src/pagination.js).
  const summaryBlocks = data.summary
    ? [
        <section key="summary" data-block data-section="summary">
          {section("Summary")}
          <p>{data.summary}</p>
        </section>,
      ]
    : [];

  const eduBlocks = edu.map((e, i) => (
    <div key={`edu-${i}`} data-block data-section="education">
      {i === 0 && section("Education")}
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
  ));

  // Skills style comes from the template: "chips" (rounded tags),
  // "dots" (one flowing line, skills joined by dots) or "list2" (a
  // compact two-column list). All three keep the section one block, so
  // the heading and the skills never split across pages.
  const skillsStyle = template.skillsStyle || "chips";
  const skillsBlocks =
    skills.length > 0
      ? [
          <section key="skills" data-block data-section="skills">
            {section("Skills")}
            {skillsStyle === "dots" ? (
              <p className="skill-dots">{skills.join("  •  ")}</p>
            ) : skillsStyle === "list2" ? (
              <div className="skill-list2">
                {skills.map((s, i) => (
                  <span key={i}>• {s}</span>
                ))}
              </div>
            ) : (
              <div className="skill-tags">
                {skills.map((s, i) => (
                  <span key={i}>{s}</span>
                ))}
              </div>
            )}
          </section>,
        ]
      : [];

  // Experience style comes from the template: "plain" (default),
  // "timeline" (each job on an accent rail) or "bold" (role in accent).
  const expStyle = template.expStyle || "plain";
  const expBlocks = exp.map((e, i) => (
    <div
      key={`exp-${i}`}
      data-block
      data-section="experience"
      style={
        expStyle === "timeline"
          ? { borderLeft: `3px solid ${accent}`, paddingLeft: "0.7em" }
          : undefined
      }
    >
      {i === 0 && section("Experience")}
      <h3 style={expStyle === "bold" ? { color: accent } : undefined}>{e.role}</h3>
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
  ));

  const projBlocks = proj.map((x, i) => (
    <div key={`proj-${i}`} data-block data-section="projects">
      {i === 0 && section("Projects")}
      <h3>{x.name}{x.role ? <span className="meta"> — {x.role}</span> : null}</h3>
      {x.link && <p className="meta">{x.link}</p>}
      {x.description && <p>{x.description}</p>}
    </div>
  ));

  const certBlocks =
    certs.length > 0
      ? [
          <section key="certs" data-block data-section="certifications">
            {section("Certifications")}
            <ul>
              {certs.map((c, i) => (
                <li key={i}>{c}</li>
              ))}
            </ul>
          </section>,
        ]
      : [];

  const langBlocks =
    lang.length > 0
      ? [
          <section key="lang" data-block data-section="languages">
            {section("Languages")}
            <p>{lang.map((l) => `${l.name}${l.level ? ` (${l.level})` : ""}`).join("  •  ")}</p>
          </section>,
        ]
      : [];

  const refBlocks =
    refs.length > 0
      ? [
          <section key="refs" data-block data-section="references">
            {section("References")}
            {refs.map((r, i) => (
              <p key={i}>
                {r.name}
                {r.relation ? <span className="meta"> — {r.relation}</span> : null}
                {r.contact ? <span className="meta"> — {r.contact}</span> : null}
              </p>
            ))}
          </section>,
        ]
      : [];

  const footerBlock = (
    <div key="footer" data-block data-section="footer" style={{ marginTop: "1.2em", fontSize: "0.85em", color: "#9ca3af", textAlign: "center" }}>
      {docType} — made with CV &amp; Resume Maker
    </div>
  );

  // Section order: fresher templates lead with Education, Skills,
  // Projects; other templates lead with Experience. On top of that, a
  // template's "lead" moves one section to right after the summary —
  // e.g. a "skills" template shows Skills first, a "projects" template
  // shows Projects first. The order changes the look, never the total
  // height, so the page count is unaffected.
  const byKey = {
    summary: summaryBlocks,
    education: eduBlocks,
    skills: skillsBlocks,
    projects: projBlocks,
    certifications: certBlocks,
    experience: expBlocks,
    languages: langBlocks,
    references: refBlocks,
  };
  const baseOrder = fresher
    ? ["summary", "education", "skills", "projects", "certifications", "experience", "languages", "references"]
    : ["summary", "experience", "education", "skills", "projects", "certifications", "languages", "references"];
  const leadKey = template.lead && template.lead !== "standard" ? template.lead : null;
  const order = leadKey && baseOrder.includes(leadKey)
    ? ["summary", leadKey, ...baseOrder.filter((k) => k !== "summary" && k !== leadKey)]
    : baseOrder;
  const sectionArrays = order.map((k) => byKey[k]);

  // Header style comes from the template: "left" (default), "center" or
  // "banner" (full-width accent band with white text). A banner header
  // bleeds to the sheet edges, so it is rendered as a direct child of the
  // first page's sheet — not inside the paginated flow. The sidebar
  // layout also uses a banner header.
  const headerStyle = template.header || "left";
  const isBanner = headerStyle === "banner" || template.layout === "sidebar";
  const header = (
    <header data-block data-section="header" style={headerStyle === "center" ? { textAlign: "center" } : undefined}>
      {p.photo && <img className="photo" src={p.photo} alt="Profile photo" />}
      <h1 style={{ color: template.layout === "sidebar" || template.layout === "creative" ? accent : "#111827" }}>
        {p.fullName || "Your Name"}
      </h1>
      {p.jobTitle && <div className="jobtitle">{p.jobTitle}</div>}
      {contact && <div className="contact">{contact}</div>}
    </header>
  );
  const banner = (
    <div style={{ background: accent, color: "#fff", margin: "-5.5% -5.5% 0", padding: "5.5% 5.5% 3%", flex: "none" }}>
      <h1 style={{ color: "#fff" }}>{p.fullName || "Your Name"}</h1>
      {p.jobTitle && <div style={{ opacity: 0.9, fontSize: "1.15em" }}>{p.jobTitle}</div>}
      {contact && <div style={{ opacity: 0.85, marginTop: "0.4em" }}>{contact}</div>}
    </div>
  );

  // The paginated flow: everything except a banner header.
  const flowContent =
    template.layout === "sidebar" ? (
      <>
        {/*
          paddingTop, NOT marginTop: a top margin here collapses through
          .page-flow and .page-clip and shifts the whole flow ~15px down
          inside each sheet's clip, while the page breaks are measured
          from offsetTop — so the bottom ~11px of a block ending at a
          break gets cut off. Padding gives the same gap with no collapse.
        */}
        <div className="side" style={{ paddingTop: "1em" }}>
          <div className="main">{sectionArrays.slice(0, 3).flat()}</div>
          <div className="rail">{sectionArrays.slice(3).flat()}</div>
        </div>
        {footerBlock}
      </>
    ) : (
      <>
        {!isBanner && header}
        {sectionArrays.flat()}
        {footerBlock}
      </>
    );

  // ---- Pagination: measure the flow and split it into A4 pages. ----
  // All measurements are in layout pixels (offsetTop / offsetHeight /
  // clientWidth). Layout sizes ignore the scale transform, so they are
  // the true A4 sizes on every screen.
  const containerRef = useRef(null);
  const wrapperRef = useRef(null);
  const flowRef = useRef(null);
  const lastReported = useRef("");
  const [pageOffsets, setPageOffsets] = useState([0]);
  const [wrapWidth, setWrapWidth] = useState(0);
  const [scale, setScale] = useState(1);
  const [wrapH, setWrapH] = useState(0);

  // Re-measure when the preview column changes width.
  useEffect(() => {
    const el = wrapperRef.current;
    if (!el || typeof ResizeObserver === "undefined") return undefined;
    const ro = new ResizeObserver((entries) => {
      const w = entries[0] && entries[0].contentRect ? entries[0].contentRect.width : 0;
      setWrapWidth((prev) => (Math.abs(prev - w) > 1 ? w : prev));
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useLayoutEffect(() => {
    const flow = flowRef.current;
    const wrapper = wrapperRef.current;
    const pagesEl = containerRef.current;
    if (!flow || !wrapper || !pagesEl) return;
    const sheetEl = flow.closest(".sheet");
    if (!sheetEl) return;
    const sheetW = sheetEl.clientWidth; // 794, fixed
    if (!(sheetW > 0)) return;
    const sheetH = sheetW * A4_RATIO;
    const pad = SHEET_PAD * sheetW;
    // One page's content height: the sheet minus its top and bottom
    // padding, less a few pixels of safety so a line never touches the
    // page edge. Page 1 is shorter when a banner sits above the flow:
    // the banner is the sheet's other direct child, so measure it from
    // the sheet's geometry — NOT from the clip's height, because each
    // page's clip is capped at its page break (see below) and reading
    // the capped height here would feed back into the breaks.
    const pageH = Math.max(50, sheetH - 2 * pad - 4);
    let bannerH = 0;
    for (const child of sheetEl.children) {
      if (!child.classList.contains("page-clip")) bannerH += child.offsetHeight;
    }
    const firstPageH = Math.max(50, sheetH - 2 * pad - bannerH - 4);
    const blocks = Array.from(flow.querySelectorAll("[data-block]")).map((el) => ({
      top: el.offsetTop,
      bottom: el.offsetTop + el.offsetHeight,
      group: el.dataset.section || undefined,
    }));
    if (!blocks.length) return;
    const breaks = computePageBreaks(blocks, pageH, firstPageH);
    setPageOffsets((prev) => {
      const next = JSON.stringify(breaks);
      return JSON.stringify(prev) === next ? prev : breaks;
    });
    // Scale the fixed-width sheet down to the column width (never up).
    // The wrapper's height is the scaled height of all the pages.
    const s = wrapper.clientWidth > 0 ? Math.min(1, wrapper.clientWidth / sheetW) : 1;
    setScale(s);
    setWrapH(Math.ceil(pagesEl.offsetHeight * s) + 2);
    if (onPageCount) {
      const total = breaks.length;
      const shown = Math.min(total, maxPages);
      const key = `${total}/${shown}`;
      if (lastReported.current !== key) {
        lastReported.current = key;
        onPageCount({ total, shown });
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data, template, color, docType, maxPages, wrapWidth, pageOffsets]);

  const shownOffsets = pageOffsets.slice(0, maxPages);

  return (
    <div
      className="sheet-scale"
      ref={wrapperRef}
      style={wrapH ? { height: `${wrapH}px` } : undefined}
    >
    <div
      className="pdf-pages"
      id="cv-sheet"
      ref={(el) => {
        containerRef.current = el;
        if (typeof ref === "function") ref(el);
        else if (ref) ref.current = el;
      }}
      style={scale !== 1 ? { transform: `scale(${scale})` } : undefined}
    >
      {shownOffsets.map((offset, i) => {
        // This sheet's window ends exactly where the next sheet starts
        // (pageOffsets[i + 1]). Without this cap the clip is a whole
        // page tall, so the stretch between a break and the page end
        // shows twice: cut off at the bottom of this sheet and whole
        // again at the top of the next — e.g. a Skills heading with its
        // first chips cut off on sheet 1, then the whole section again
        // on sheet 2. The last sheet has no next offset and stays
        // uncapped; the flow simply ends inside it.
        const nextOffset = pageOffsets[i + 1];
        const clipMax = nextOffset !== undefined ? Math.max(0, nextOffset - offset) : undefined;
        return (
        <div
          className={`sheet page-sheet layout-${template.layout || "classic"}`}
          key={i}
          style={template.font === "serif" ? { fontFamily: "Georgia, 'Times New Roman', serif" } : undefined}
        >
          {i === 0 && isBanner && banner}
          <div className="page-clip" style={clipMax !== undefined ? { maxHeight: `${clipMax}px` } : undefined}>
            <div
              className="page-flow"
              ref={i === 0 ? flowRef : undefined}
              style={{ transform: `translateY(${-offset}px)` }}
              data-page-start={offset}
              data-page-end={nextOffset !== undefined ? nextOffset : ""}
            >
              {flowContent}
            </div>
          </div>
        </div>
        );
      })}
    </div>
    </div>
  );
});

export default Preview;
