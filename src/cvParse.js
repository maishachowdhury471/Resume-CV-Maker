// Upload & edit — read a CV/resume file from the user's own device
// and turn its text into builder fields. Everything runs client-side:
// the file and its text never leave the device and are never uploaded
// to any server. Parsing is best-effort heuristics, not perfect —
// the builder always tells the user to review every field after a load.
//
// Supported: .pdf (pdfjs-dist), .docx (mammoth), .txt (plain text).

import * as pdfjsLib from "pdfjs-dist";
import pdfWorker from "pdfjs-dist/build/pdf.worker.min.mjs?url";
import { extractRawText } from "mammoth";
import { emptyData } from "./data";

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorker;

const EMAIL_RE = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/;
const PHONE_RE = /(\+?880[- ]?1[3-9]\d{8}|01[3-9]\d{8}|\+?\d[\d\s()-]{7,}\d)/;
const URL_RE = /(https?:\/\/)?(www\.)?([a-z0-9-]+\.)+(com|dev|me|io|net|org|bd|app|co|xyz)(\/\S*)?/i;
const DATE_RANGE_RE =
  /(Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sep(?:tember)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)\s+\d{4}\s*(?:–|—|-|to)\s*(Present|(?:Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sep(?:tember)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)\s+\d{4}|\d{4})/i;
const YEAR_RE = /\b(19|20)\d{2}\b/g;
const DEGREE_RE = /\b(PhD|MSc|BSc|MBA|BBA|MA|BA|BEng|BE|HSC|SSC|Diploma)\b/i;

export async function extractTextFromFile(file) {
  const name = (file.name || "").toLowerCase();
  if (name.endsWith(".txt")) {
    return await file.text();
  }
  if (name.endsWith(".docx")) {
    const buf = await file.arrayBuffer();
    const { value } = await extractRawText({ arrayBuffer: buf });
    return value || "";
  }
  if (name.endsWith(".pdf")) {
    const buf = await file.arrayBuffer();
    const pdf = await pdfjsLib.getDocument({ data: buf }).promise;
    const pages = [];
    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const content = await page.getTextContent();
      // Keep line breaks: pdf.js items carry a "hasEOL" flag.
      let line = "";
      for (const item of content.items) {
        line += item.str;
        if (item.hasEOL) { pages.push(line); line = ""; }
        else line += " ";
      }
      if (line.trim()) pages.push(line);
      pages.push("");
    }
    return pages.join("\n");
  }
  throw new Error("Unsupported file type. Please upload a .pdf, .docx or .txt file.");
}

// ---- Section detection ------------------------------------------------
const SECTION_PATTERNS = [
  { key: "summary", re: /^(professional\s+)?summary$|^profile$|^objective$|^about(\s+me)?$|^career\s+objective$/i },
  { key: "experience", re: /^(work\s+)?experience$|^professional\s+experience$|^employment(\s+history)?$|^work\s+history$|^career\s+history$/i },
  { key: "education", re: /^education$|^academic(\s+(background|qualifications|history))?$|^educational\s+background$/i },
  { key: "skills", re: /^(technical\s+)?skills$|^core\s+skills$|^key\s+skills$|^skills\s+and\s+tools$/i },
  { key: "projects", re: /^projects$|^personal\s+projects$|^key\s+projects$/i },
  { key: "certifications", re: /^certifications?$|^certificates?$|^courses$|^training$/i },
  { key: "languages", re: /^languages?$/i },
  { key: "references", re: /^references?$/i },
];

function headingKey(line) {
  const clean = line.trim().replace(/[:•·\-–—\s]+$/g, "").trim();
  if (clean.length > 45) return null;
  for (const s of SECTION_PATTERNS) {
    if (s.re.test(clean)) return s.key;
  }
  return null;
}

function splitSections(lines) {
  const sections = { head: [] };
  let current = "head";
  for (const line of lines) {
    const key = headingKey(line);
    if (key) {
      current = key;
      if (!sections[current]) sections[current] = [];
      continue;
    }
    sections[current].push(line);
  }
  return sections;
}

function parseDateRange(text) {
  const m = text.match(DATE_RANGE_RE);
  if (!m) {
    const years = [...text.matchAll(YEAR_RE)].map((x) => x[0]);
    if (years.length >= 2) return { start: years[0], end: years[years.length - 1] };
    if (years.length === 1) return { start: "", end: years[0] };
    return { start: "", end: "" };
  }
  const full = m[0];
  const parts = full.split(/\s*(?:–|—|-|to)\s*/);
  return { start: (parts[0] || "").trim(), end: (parts[1] || "").trim() };
}

// "Role at Company" / "Role — Company" / "Company — Role" (role words
// decide which side is the role) / "Role, Company". Trailing
// separators left over after the dates are stripped are cleaned off —
// including a month name left dangling when a PDF wraps a header
// across two lines ("...Bank - January").
function cleanTail(s) {
  return s.replace(MONTH_TAIL_RE, "").replace(/[\s|•·,:\-–—]+$/g, "").trim();
}

function splitRoleCompany(header) {
  const at = header.split(/\s+at\s+/i);
  if (at.length === 2) return { role: cleanTail(at[0]), company: cleanTail(at[1]) };
  const dash = header.split(/\s*[—–-]\s*/);
  if (dash.length === 2) {
    const ROLE_WORDS = /engineer|developer|teacher|manager|officer|designer|analyst|intern|assistant|executive|lead|coordinator|consultant|accountant|nurse|lecturer|programmer/i;
    if (ROLE_WORDS.test(dash[0])) return { role: cleanTail(dash[0]), company: cleanTail(dash[1]) };
    if (ROLE_WORDS.test(dash[1])) return { role: cleanTail(dash[1]), company: cleanTail(dash[0]) };
    return { role: cleanTail(dash[0]), company: cleanTail(dash[1]) };
  }
  const pipe = header.split(/\s*\|\s*/);
  if (pipe.length === 2) return { role: cleanTail(pipe[0]), company: cleanTail(pipe[1]) };
  return { role: cleanTail(header), company: "" };
}

const ROLE_WORDS = /engineer|developer|teacher|manager|officer|designer|analyst|intern|assistant|executive|lead|coordinator|consultant|accountant|nurse|lecturer|programmer/i;
const MONTH_TAIL_RE = /\s+(January|February|March|April|May|June|July|August|September|October|November|December|Jan|Feb|Mar|Apr|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\.?$/i;
// A line that starts a new job entry: it carries a date range, or it
// reads like "Role at Company" / "Role — Company". PDF text has no
// blank lines and DOCX text has one between every line, so entries
// are found by their header lines, never by blank lines.
function isExpHeader(line) {
  if (DATE_RANGE_RE.test(line)) return true;
  if (line.length > 100 || /[.!?]$/.test(line)) return false;
  const at = line.split(/\s+at\s+/i);
  if (at.length === 2 && ROLE_WORDS.test(at[0])) return true;
  const dash = line.split(/\s*[—–-]\s*/);
  if (dash.length === 2 && (ROLE_WORDS.test(dash[0]) || ROLE_WORDS.test(dash[1]))) return true;
  return false;
}
// A stray date fragment left over when a PDF wraps a header across
// two lines ("2024 - Present" on its own line) — not a real point.
const DATE_FRAGMENT_RE = /^\s*(\d{4}\s*[-–—]\s*(Present|\d{4}|[A-Za-z]+\s+\d{4})|Present)\s*$/i;

function parseExperience(lines) {
  const raw = [];
  let cur = null;
  for (const line of lines) {
    if (!line.trim()) continue;
    if (!cur || isExpHeader(line)) {
      if (cur) raw.push(cur);
      cur = { header: line, rest: [] };
    } else {
      cur.rest.push(line);
    }
  }
  if (cur) raw.push(cur);
  const out = [];
  for (const { header, rest } of raw) {
    // Dates may be split across the header and the next line or two
    // (PDF line wrap), so read them from the header plus those lines.
    const dateText = [header, ...rest.slice(0, 2)].join(" ");
    const { start, end } = parseDateRange(dateText);
    const headerNoDates = cleanTail(header.replace(DATE_RANGE_RE, "").replace(MONTH_TAIL_RE, ""));
    const { role, company } = splitRoleCompany(headerNoDates);
    const points = rest
      .filter((l) => !DATE_FRAGMENT_RE.test(l))
      .join("\n")
      .trim();
    out.push({
      company: company || "",
      role: role || "",
      startDate: start || "",
      endDate: /present/i.test(end) ? "Present" : end || "",
      current: /present/i.test(end || ""),
      points,
    });
  }
  return out;
}

function parseEducation(lines) {
  const raw = [];
  let cur = null;
  const flush = () => { if (cur) raw.push(cur); cur = null; };
  for (const line of lines) {
    if (!line.trim()) continue;
    const hasDegree = DEGREE_RE.test(line);
    const hasResult = /(CGPA|GPA)/i.test(line);
    const yearsOnly = YEAR_RE.test(line) && line.replace(/[\d\s\-–—,to.]+/gi, "").trim().length === 0;
    if (hasDegree) {
      if (cur && cur.degreeLine) flush();
      if (!cur) cur = { school: "", degreeLine: "", extra: [] };
      cur.degreeLine = line;
    } else if (cur && cur.degreeLine && !hasResult && !yearsOnly) {
      // A plain line after a finished entry is the next school.
      flush();
      cur = { school: line, degreeLine: "", extra: [] };
    } else if (!cur) {
      cur = { school: line, degreeLine: "", extra: [] };
    } else {
      cur.extra.push(line);
    }
  }
  flush();
  const out = [];
  for (const entry of raw) {
    let { school, degreeLine } = entry;
    // School and degree on one line ("University of Dhaka — BSc in
    // CSE"): split them apart by the part that holds the degree.
    if (!school && degreeLine) {
      const parts = degreeLine.split(/\s*[—–\-,]\s*/);
      const withDegree = parts.findIndex((p) => DEGREE_RE.test(p));
      if (withDegree > 0) {
        school = parts.slice(0, withDegree).join(" ").trim();
        degreeLine = parts.slice(withDegree).join(" ").trim();
      }
    }
    const blockText = [school, degreeLine, ...entry.extra].join(" ");
    const years = [...blockText.matchAll(YEAR_RE)].map((x) => x[0]);
    const degree = (degreeLine.match(DEGREE_RE) || [""])[0];
    const resultMatch = blockText.match(/(CGPA|GPA)\s*[\d.]+\s*\/\s*[\d.]+/i);
    const field = degreeLine
      .replace(DEGREE_RE, "")
      .replace(YEAR_RE, "")
      .replace(/(CGPA|GPA)\s*[\d.]+\s*\/\s*[\d.]+/i, "")
      .replace(/[,()\-–—]+/g, " ")
      .replace(/\s+/g, " ")
      .trim();
    out.push({
      school: cleanTail(school.replace(DATE_RANGE_RE, "")),
      degree: degree || "",
      field: field || "",
      startYear: years.length >= 2 ? years[0] : "",
      endYear: years.length ? years[years.length - 1] : "",
      result: resultMatch ? resultMatch[0] : "",
    });
  }
  return out;
}

function parseProjects(lines) {
  const raw = [];
  let cur = null;
  for (const line of lines) {
    if (!line.trim()) continue;
    // A new project starts at a short line without sentence-ending
    // punctuation, once the current project's description is finished
    // (its last line ends with a full stop). That keeps PDF line-wrap
    // fragments ("...from 2 days to 3" / "hours.") together.
    const isNameLike = line.length < 70 && !/[.!?]$/.test(line);
    if (
      cur &&
      cur.desc.length > 0 &&
      /[.!?]$/.test(cur.desc[cur.desc.length - 1]) &&
      isNameLike
    ) {
      raw.push(cur);
      cur = null;
    }
    if (!cur) cur = { name: line, desc: [] };
    else cur.desc.push(line);
  }
  if (cur) raw.push(cur);
  const out = [];
  for (const { name, desc } of raw) {
    const descText = desc.join(" ").trim();
    const linkMatch = descText.match(URL_RE);
    out.push({
      name: name || "",
      role: "",
      link: linkMatch ? linkMatch[0] : "",
      description: descText,
    });
  }
  return out;
}

// Parse plain CV text into builder-shaped data. Only fills what it
// finds; everything else stays blank for the user to type.
export function parseCvText(rawText) {
  const data = emptyData();
  if (!rawText || !rawText.trim()) return { data, filled: 0 };
  const text = rawText.replace(/\r/g, "");
  // Blank lines are kept: they separate entries inside a section.
  const lines = text.split("\n").map((l) => l.trim());
  if (!lines.some((l) => l)) return { data, filled: 0 };

  // Contact details can sit anywhere in the file.
  const email = text.match(EMAIL_RE)?.[0] || "";
  const phone = text.match(PHONE_RE)?.[0] || "";
  if (email) data.personal.email = email;
  if (phone) data.personal.phone = phone.replace(/\s+/g, " ").trim();

  const sections = splitSections(lines);
  const head = (sections.head || []).filter(Boolean);

  // Name: the first real line (not "CV"/"Resume", not contact info).
  const nameLine = head.find(
    (l) =>
      l.length > 1 &&
      !/^(curriculum\s+vitae|resume|cv)$/i.test(l) &&
      !EMAIL_RE.test(l) &&
      !PHONE_RE.test(l) &&
      l.length < 60 &&
      !/linkedin\.com|github\.com|https?:\/\//i.test(l)
  );
  if (nameLine) data.personal.fullName = nameLine;

  // Job title: the next short line after the name.
  if (nameLine) {
    const idx = head.indexOf(nameLine);
    const next = head.slice(idx + 1).find(
      (l) =>
        l.length > 1 &&
        l.length < 70 &&
        !EMAIL_RE.test(l) &&
        !PHONE_RE.test(l) &&
        !/linkedin\.com|github\.com|https?:\/\//i.test(l) &&
        !headingKey(l)
    );
    if (next) data.personal.jobTitle = next;
  }

  // Links and address from the header lines. A contact line may pack
  // several parts separated by "|" — check each part on its own.
  for (const l of head) {
    const parts = l.split(/\s*\|\s*/);
    for (const part of parts) {
      if (/linkedin\.com/i.test(part)) {
        // Strip a "LinkedIn:" label only when one is really there —
        // "linkedin.com/..." must stay whole.
        data.personal.linkedin = part.replace(/^linkedin\s*[:\-–—]\s*/i, "").trim();
      } else if (/github\.com/i.test(part)) {
        data.personal.github = part.replace(/^github\s*[:\-–—]\s*/i, "").trim();
      } else if (/^https?:\/\//i.test(part) && !data.personal.website) {
        data.personal.website = part.trim();
      } else if (
        !data.personal.address &&
        !EMAIL_RE.test(part) &&
        !PHONE_RE.test(part) &&
        /(dhaka|bangladesh|chattogram|sylhet|khulna|rajshahi|rangpur|barishal|tangail|road|house|mirzapur)/i.test(part) &&
        part.length < 80
      ) {
        data.personal.address = part.trim();
      }
    }
  }

  if (sections.summary?.length) {
    data.summary = sections.summary.join(" ").replace(/\s+/g, " ").trim();
  }
  if (sections.experience?.length) {
    const exp = parseExperience(sections.experience);
    if (exp.length) data.experience = exp;
  }
  if (sections.education?.length) {
    const edu = parseEducation(sections.education);
    if (edu.length) data.education = edu;
  }
  if (sections.skills?.length) {
    const skills = sections.skills
      .join("\n")
      .split(/[,;\n•·|]/)
      .map((s) => s.replace(/^[-–—\s]+/, "").trim())
      .filter((s) => s.length > 1 && s.length < 60);
    if (skills.length) data.skills = [...new Set(skills)];
  }
  if (sections.projects?.length) {
    const proj = parseProjects(sections.projects);
    if (proj.length) data.projects = proj;
  }
  if (sections.certifications?.length) {
    const certs = sections.certifications.filter((l) => l.length > 2 && l.length < 200);
    if (certs.length) data.certifications = certs;
  }
  if (sections.languages?.length) {
    const langs = sections.languages
      .map((l) => {
        const m = l.match(/^(.+?)\s*[-–—():]\s*(Native|Fluent|Intermediate|Basic|Beginner|Advanced|Conversational)$/i);
        if (m) return { name: m[1].trim(), level: m[2] };
        return { name: l, level: "" };
      })
      .filter((x) => x.name.length < 40);
    if (langs.length) data.languages = langs;
  }
  if (sections.references?.length) {
    const refs = sections.references
      .filter((l) => l.length > 2 && l.length < 80)
      .map((l) => ({ name: l, relation: "", contact: "" }));
    if (refs.length) data.references = refs;
  }

  // Count filled fields for the "loaded" notice.
  let filled = 0;
  if (data.personal.fullName) filled += 1;
  if (data.personal.email) filled += 1;
  if (data.personal.phone) filled += 1;
  if (data.summary) filled += 1;
  filled += data.education.filter((e) => e.school).length;
  filled += data.experience.filter((e) => e.company || e.role).length;
  filled += data.skills.length;
  filled += data.projects.filter((p) => p.name).length;
  filled += data.certifications.length;
  return { data, filled };
}
