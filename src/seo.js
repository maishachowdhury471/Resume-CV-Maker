// Per-route page titles + meta descriptions (SEO tune-up, 2026-12-15).
// The home page values match index.html exactly, so navigating back to
// "/" restores them. Private pages (dashboard, superadmin, profile)
// fall back to a generic title. applySeo also keeps the Open Graph /
// Twitter tags and the canonical link in step with the route, for
// crawlers that render JavaScript.
const SITE = "https://resume-cv-maker-bd.web.app";

const HOME = {
  title: "Free CV Maker BD — Resume & CV Builder Online",
  description:
    "Free online CV maker for students and freshers in Bangladesh. Pick from 20 CV and resume templates, fill 8 simple steps, and download your PDF in minutes.",
};

const ROUTES = {
  "/": HOME,
  "/builder": {
    title: "CV Builder — Make Your CV Online Free | Resume CV Maker BD",
    description:
      "Build your CV or resume online free with 20 templates and 8 simple steps. Live A4 preview, CV strength meter, and one-click PDF download.",
  },
  "/pro": {
    title: "Go Pro — All 20 CV Templates | Resume CV Maker BD",
    description:
      "Go Pro for ৳199/month and unlock all 20 CV and resume templates and all 20 colours. 4 templates stay free forever.",
  },
  "/humanize": {
    title: "Humanize Your CV Writing | Resume CV Maker BD",
    description:
      "Rewrite AI-sounding CV text into natural, human writing. Plans from ৳49 — your facts, names and dates never change.",
  },
  "/about": {
    title: "About — Free CV Maker for Bangladesh | Resume CV Maker BD",
    description:
      "Resume CV Maker BD helps students and freshers in Bangladesh make a professional CV or resume online — free templates, simple steps, PDF download.",
  },
  "/privacy": {
    title: "Privacy Policy | Resume CV Maker BD",
    description:
      "Read the privacy policy of Resume CV Maker BD — what data we collect when you sign in with Google and save your CVs, and how it is used.",
  },
  "/terms": {
    title: "Terms of Use | Resume CV Maker BD",
    description:
      "Read the terms of use for Resume CV Maker BD — free templates, Pro plan at ৳199/month, and how payments and downloads work.",
  },
  "/login": {
    title: "Sign In | Resume CV Maker BD",
    description:
      "Sign in with Google to save your CVs, download PDFs and open your dashboard on Resume CV Maker BD.",
  },
};

const FALLBACK = {
  title: "Resume CV Maker BD — Free CV & Resume Builder",
  description: HOME.description,
};

function setMeta(selector, attr, value) {
  const el = document.head.querySelector(selector);
  if (el) el.setAttribute(attr, value);
}

export function applySeo(pathname) {
  const page = ROUTES[pathname] || FALLBACK;
  document.title = page.title;
  setMeta('meta[name="description"]', "content", page.description);
  setMeta('meta[property="og:title"]', "content", page.title);
  setMeta('meta[property="og:description"]', "content", page.description);
  setMeta('meta[name="twitter:title"]', "content", page.title);
  setMeta('meta[name="twitter:description"]', "content", page.description);
  // Public pages canonicalise to themselves; private/unknown routes
  // keep pointing at the home page.
  const canonical = ROUTES[pathname]
    ? SITE + (pathname === "/" ? "/" : pathname)
    : SITE + "/";
  setMeta('link[rel="canonical"]', "href", canonical);
  setMeta('meta[property="og:url"]', "content", canonical);
}
