// Page-count rules for the A4 preview and PDF — pure functions, no DOM.
// Maisha's rule: a Resume is exactly 1 page. A CV is 2 to 4 pages.
//
// The preview renders one .sheet per page. Each sheet shows exactly one
// page's slice of the flow (see Preview.jsx), and page breaks always fall
// on a block boundary, so no block is ever cut in half — unless one block
// alone is taller than a whole page (then it is cut at the page edge).
//
// A section (heading + all of its items) is one unbreakable unit: a break
// never falls inside a section. If a section does not fit in the space
// left on the current sheet, the WHOLE section moves to the next sheet.
// The one exception is a section taller than a whole sheet: it cannot
// stay together anywhere, so it splits on item boundaries inside the
// section (still never mid-item, and its heading stays with its first
// item, because the heading lives inside the first item's block).

export const MAX_PAGES = { CV: 4, Resume: 1 };
export const MIN_PAGES = { CV: 2, Resume: 1 };

// Page status for a document type and its measured page count.
export function pageStatus(docType, totalPages) {
  const max = MAX_PAGES[docType] || 4;
  const min = MIN_PAGES[docType] || 1;
  if (totalPages > max) return "over";
  if (totalPages < min) return "under";
  return "ok";
}

// Page-count label shown next to the preview, in plain English.
// When the document is over the limit the label shows the REAL page
// count (e.g. a 2-page Resume says "2 pages", a 5-page CV says
// "5 pages") — never the capped number, so the label always agrees
// with the over-limit warning next to it.
export function pageLabel(docType, totalPages) {
  if (docType === "Resume") return totalPages > 1 ? `${totalPages} pages` : "1 page";
  if (totalPages > MAX_PAGES.CV) return `${totalPages} pages`;
  return `${totalPages} of ${MAX_PAGES.CV} pages`;
}

// Compute page start offsets (in flow coordinates) from content blocks.
// blocks: [{ top, bottom, group }] — top/bottom of each block, in the same
// units as pageH; group is the section id, shared by every block of one
// section (a block without a group is its own group). pageH: height of
// one page's content area. firstPageH: height of the first page's content
// area (smaller when a banner header sits above the content on page 1).
// Defaults to pageH.
// Returns [0, ...] — the first page always starts at 0.
export function computePageBreaks(blocks, pageH, firstPageH = pageH) {
  if (!blocks || !blocks.length) return [0];
  if (!(pageH > 0)) return [0];
  if (!(firstPageH > 0)) firstPageH = pageH;
  const sorted = [...blocks]
    .map((b, i) => ({ top: b.top, bottom: b.bottom, group: b.group || `__block_${i}` }))
    .sort((a, b) => a.top - b.top || a.bottom - b.bottom);
  // Each section's span: from its first block's top to its last bottom.
  const groups = new Map();
  for (const b of sorted) {
    const g = groups.get(b.group);
    if (g) {
      g.start = Math.min(g.start, b.top);
      g.end = Math.max(g.end, b.bottom);
    } else {
      groups.set(b.group, { start: b.top, end: b.bottom });
    }
  }
  const groupList = [...groups.values()];
  // A break splits a section when it falls strictly inside the section's
  // span — between two of its items.
  //
  // A section is "atomic" on this sheet only when it started here AND it
  // fits on one whole page. An oversized section (taller than a page)
  // cannot stay together anywhere, so it splits on item boundaries and
  // the break must NOT move back for it: in a two-column (sidebar)
  // layout one tall section's span covers most of the flow, so moving
  // the break back to avoid splitting it wastes a whole sheet — e.g. the
  // break lands at the very top, the first page comes out almost empty,
  // and the CV grows to 5 pages instead of 4. A section that fits on a
  // normal page is still protected even on the shorter first page (it
  // moves to the next full page), so the fit test uses pageH, not avail.
  const isAtomic = (g) => g.start > pageStart && g.end - g.start <= pageH;
  const splitsAtomic = (B) => groupList.some((g) => isAtomic(g) && g.start < B && B < g.end);
  const breaks = [0];
  let pageStart = 0;
  let pageIndex = 0;
  let guard = 0;
  while (guard++ < 1000) {
    const avail = pageIndex === 0 ? firstPageH : pageH;
    const pageEnd = pageStart + avail;
    // Blocks that still have content after this page starts.
    const rest = sorted.filter((b) => b.bottom > pageStart + 1);
    if (!rest.length) break;
    // Everything left fits on this page — this is the last page.
    if (rest.every((b) => b.bottom <= pageEnd + 1)) break;
    // Candidate breaks: block tops and bottoms inside this page.
    // A break is valid only if no block straddles it (nothing gets cut).
    const candidates = new Set([pageEnd]);
    for (const b of sorted) {
      if (b.top > pageStart && b.top <= pageEnd) candidates.add(b.top);
      if (b.bottom > pageStart && b.bottom <= pageEnd) candidates.add(b.bottom);
    }
    const valid = [...candidates].filter(
      (B) => B > pageStart && !sorted.some((b) => b.top < B && B < b.bottom)
    );
    let next = valid.length ? Math.max(...valid) : pageEnd;
    // Never split an atomic section that started on this sheet: if the
    // chosen break falls inside one, move it back to the latest break on
    // this sheet that splits no atomic section, so the whole section
    // moves to the next sheet. If there is none, the section is taller
    // than the sheet and must split — keep the chosen break (an item
    // boundary inside it). A section that starts exactly at the top of
    // this sheet cannot move anywhere, so it splits too. Oversized
    // sections are never atomic, so they never trigger a move-back.
    if (valid.length && splitsAtomic(next)) {
      const clean = valid.filter((B) => B > pageStart && !splitsAtomic(B));
      if (clean.length) next = Math.max(...clean);
    }
    if (next <= pageStart) next = pageEnd;
    breaks.push(next);
    pageStart = next;
    pageIndex++;
  }
  return breaks;
}
