// Page-count rules for the A4 preview and PDF — pure functions, no DOM.
// Maisha's rule: a Resume is exactly 1 page. A CV is 2 to 4 pages.
//
// The preview renders one .sheet per page. Blocks (header, each job, each
// project, each section) are never cut in half: a page break always falls
// on a block boundary, unless a single block is taller than a whole page
// (then it is cut at the page edge — unavoidable).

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
export function pageLabel(docType, totalPages) {
  if (docType === "Resume") return "1 page";
  return `${Math.min(totalPages, MAX_PAGES.CV)} of ${MAX_PAGES.CV} pages`;
}

// Compute page start offsets (in flow coordinates) from content blocks.
// blocks: [{ top, bottom }] — top/bottom of each block, in the same units
// as pageH. pageH: height of one page's content area. firstPageH: height
// of the first page's content area (smaller when a banner header sits
// above the content on page 1). Defaults to pageH.
// Returns [0, ...] — the first page always starts at 0.
export function computePageBreaks(blocks, pageH, firstPageH = pageH) {
  if (!blocks || !blocks.length) return [0];
  if (!(pageH > 0)) return [0];
  if (!(firstPageH > 0)) firstPageH = pageH;
  const sorted = [...blocks]
    .map((b) => ({ top: b.top, bottom: b.bottom }))
    .sort((a, b) => a.top - b.top || a.bottom - b.bottom);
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
    if (next <= pageStart) next = pageEnd;
    breaks.push(next);
    pageStart = next;
    pageIndex++;
  }
  return breaks;
}
