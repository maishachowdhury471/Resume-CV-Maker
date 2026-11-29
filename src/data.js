// Templates, sample data, tips and checklist — all in English.
// 20 templates: 10 for CV + 10 for Resume. 4 are free (Classic Green,
// Modern Blue, Resume Modern, Resume Classic); the other 16 are Pro
// (see src/pro.js). Every template is fully editable — picking one loads
// its example content into the builder form.
// CV templates use Md. Nabinur Islam Roni's updated CV as the example
// (real data, text only, no photo). Resume templates use the condensed
// 1-page version of the same CV.
// Every template is UNIQUE: each one has its own combination of layout,
// header, heading style, font, skills style, contact style, experience
// style and lead section — so no two templates look the same.
//   layout: classic | modern | sidebar | elegant | minimal | creative
//   header: left | center | banner
//   heading: line | side | caps | boxed | center
//   font: serif | sans
//   skillsStyle: chips | dots | list2 (two-column list)
//   contactStyle: dots | pipes | stacked
//   expStyle: plain | timeline | bold
//   lead: standard | education | skills | projects (section shown first,
//         right after the summary)

// The 20 template colours — one distinct accent colour per template, in
// template order. The builder colour picker offers all 20 for any template,
// so a user can recolour any template with any of these colours.
export const TEMPLATE_COLOURS = [
  { name: "Deep Green", hex: "#2e4d0e" },
  { name: "Royal Blue", hex: "#2563eb" },
  { name: "Ink Navy", hex: "#111827" },
  { name: "Bronze Brown", hex: "#78350f" },
  { name: "Slate Black", hex: "#0f172a" },
  { name: "Violet", hex: "#7c3aed" },
  { name: "Teal", hex: "#0f766e" },
  { name: "Crimson", hex: "#7f1d1d" },
  { name: "Sky Blue", hex: "#0369a1" },
  { name: "Forest Green", hex: "#065f46" },
  { name: "Bright Sky", hex: "#0ea5e9" },
  { name: "Classic Navy", hex: "#1e3a5f" },
  { name: "Deep Plum", hex: "#3b0764" },
  { name: "Dark Teal", hex: "#134e4a" },
  { name: "Slate Grey", hex: "#475569" },
  { name: "Pink", hex: "#db2777" },
  { name: "Indigo", hex: "#4338ca" },
  { name: "Amber", hex: "#b45309" },
  { name: "Emerald", hex: "#059669" },
  { name: "Slate", hex: "#334155" },
];

export const TEMPLATES = [
  // ---------- CV templates (10) — full CV example ----------
  {
    id: "cv-classic-green",
    name: "Classic Green",
    kind: "CV",
    tag: "CV",
    fresher: false,
    desc: "The classic academic CV — calm green headings and serif type. Great for government and teaching jobs.",
    colors: ["#2e4d0e", "#2563eb", "#1e3a5f", "#065f46", "#78350f", "#0f766e"],
    accent: "#2e4d0e",
    layout: "classic",
    font: "serif",
    header: "left",
    heading: "line",
    skillsStyle: "chips",
    contactStyle: "dots",
    expStyle: "plain",
    lead: "standard",
    skillsStyle: "chips",
    contactStyle: "dots",
    expStyle: "plain",
    lead: "standard",
  },
  {
    id: "cv-modern-blue",
    name: "Modern Blue",
    kind: "CV",
    tag: "CV",
    fresher: false,
    desc: "Clean and bright with a strong blue accent. A modern, easy-to-read CV for company jobs.",
    colors: ["#2563eb", "#0ea5e9", "#7c3aed", "#059669", "#db2777", "#ea580c"],
    accent: "#2563eb",
    layout: "modern",
    font: "sans",
    header: "left",
    heading: "line",
    skillsStyle: "dots",
    contactStyle: "pipes",
    expStyle: "timeline",
    lead: "standard",
    skillsStyle: "dots",
    contactStyle: "pipes",
    expStyle: "timeline",
    lead: "standard",
  },
  {
    id: "cv-bold-navy",
    name: "Bold Navy",
    kind: "CV",
    tag: "CV",
    fresher: false,
    desc: "Strong headings and a bold sidebar. For people with work experience who want to stand out.",
    colors: ["#111827", "#1d4ed8", "#b45309", "#be123c", "#0f766e", "#6d28d9"],
    accent: "#111827",
    layout: "sidebar",
    font: "sans",
    header: "banner",
    heading: "line",
    skillsStyle: "chips",
    contactStyle: "dots",
    expStyle: "bold",
    lead: "standard",
    skillsStyle: "chips",
    contactStyle: "dots",
    expStyle: "bold",
    lead: "standard",
  },
  {
    id: "cv-elegant-serif",
    name: "Elegant Serif",
    kind: "CV",
    tag: "CV",
    fresher: false,
    desc: "Elegant serif headings, centred name and generous space. A premium look for corporate roles.",
    colors: ["#78350f", "#1e293b", "#134e4a", "#581c87", "#7f1d1d", "#1e40af"],
    accent: "#78350f",
    layout: "elegant",
    font: "serif",
    header: "center",
    heading: "caps",
    skillsStyle: "dots",
    contactStyle: "stacked",
    expStyle: "plain",
    lead: "standard",
    skillsStyle: "dots",
    contactStyle: "stacked",
    expStyle: "plain",
    lead: "standard",
  },
  {
    id: "cv-minimal-slate",
    name: "Minimal Slate",
    kind: "CV",
    tag: "CV",
    fresher: false,
    desc: "Less is more. Thin lines, lots of white space, and your achievements doing the talking.",
    colors: ["#0f172a", "#475569", "#0369a1", "#15803d", "#9d174d", "#92400e"],
    accent: "#0f172a",
    layout: "minimal",
    font: "sans",
    header: "left",
    heading: "side",
    skillsStyle: "list2",
    contactStyle: "pipes",
    expStyle: "timeline",
    lead: "skills",
    skillsStyle: "list2",
    contactStyle: "pipes",
    expStyle: "timeline",
    lead: "skills",
  },
  {
    id: "cv-creative-purple",
    name: "Creative Purple",
    kind: "CV",
    tag: "CV",
    fresher: false,
    desc: "Colourful and confident. For developers and creative roles where personality helps.",
    colors: ["#7c3aed", "#db2777", "#ea580c", "#0891b2", "#16a34a", "#2563eb"],
    accent: "#7c3aed",
    layout: "creative",
    font: "sans",
    header: "banner",
    heading: "line",
    skillsStyle: "chips",
    contactStyle: "dots",
    expStyle: "bold",
    lead: "projects",
    skillsStyle: "chips",
    contactStyle: "dots",
    expStyle: "bold",
    lead: "projects",
  },
  {
    id: "cv-teal-professional",
    name: "Teal Professional",
    kind: "CV",
    tag: "CV",
    fresher: false,
    desc: "Calm teal with a centred header. Professional and friendly at the same time.",
    colors: ["#0f766e", "#0d9488", "#155e75", "#1e40af", "#065f46", "#334155"],
    accent: "#0f766e",
    layout: "modern",
    font: "sans",
    header: "center",
    heading: "line",
    skillsStyle: "dots",
    contactStyle: "stacked",
    expStyle: "plain",
    lead: "education",
    skillsStyle: "dots",
    contactStyle: "stacked",
    expStyle: "plain",
    lead: "education",
  },
  {
    id: "cv-crimson-formal",
    name: "Crimson Formal",
    kind: "CV",
    tag: "CV",
    fresher: false,
    desc: "Formal crimson headings with classic serif type. For formal and official applications.",
    colors: ["#7f1d1d", "#991b1b", "#1e3a5f", "#78350f", "#134e4a", "#4c1d95"],
    accent: "#7f1d1d",
    layout: "classic",
    font: "serif",
    header: "left",
    heading: "caps",
    skillsStyle: "list2",
    contactStyle: "pipes",
    expStyle: "timeline",
    lead: "standard",
    skillsStyle: "list2",
    contactStyle: "pipes",
    expStyle: "timeline",
    lead: "standard",
  },
  {
    id: "cv-sky-fresh",
    name: "Sky Fresh",
    kind: "CV",
    tag: "CV",
    fresher: true,
    desc: "Fresh and light. Education, skills and projects come first — perfect when you have little or no work experience.",
    colors: ["#0369a1", "#0284c7", "#0ea5e9", "#059669", "#2563eb", "#7c3aed"],
    accent: "#0369a1",
    layout: "modern",
    font: "sans",
    header: "left",
    heading: "side",
    skillsStyle: "dots",
    contactStyle: "dots",
    expStyle: "bold",
    lead: "skills",
    skillsStyle: "dots",
    contactStyle: "dots",
    expStyle: "bold",
    lead: "skills",
  },
  {
    id: "cv-forest-academic",
    name: "Forest Academic",
    kind: "CV",
    tag: "CV",
    fresher: false,
    desc: "Deep forest green with an elegant centred header. Built for academic and research roles.",
    colors: ["#065f46", "#14532d", "#1e3a5f", "#78350f", "#0f766e", "#334155"],
    accent: "#065f46",
    layout: "elegant",
    font: "serif",
    header: "center",
    heading: "center",
    skillsStyle: "chips",
    contactStyle: "stacked",
    expStyle: "timeline",
    lead: "projects",
    skillsStyle: "chips",
    contactStyle: "stacked",
    expStyle: "timeline",
    lead: "projects",
  },

  // ---------- Resume templates (10) — condensed 1-page example ----------
  {
    id: "res-modern-blue",
    name: "Resume Modern",
    kind: "Resume",
    tag: "RESUME",
    fresher: false,
    desc: "Short, sharp and modern. One page that shows only what matters for this job.",
    colors: ["#0ea5e9", "#2563eb", "#059669", "#7c3aed", "#db2777", "#ea580c"],
    accent: "#0ea5e9",
    layout: "modern",
    font: "sans",
    header: "left",
    heading: "line",
    skillsStyle: "chips",
    contactStyle: "dots",
    expStyle: "plain",
    lead: "standard",
    skillsStyle: "chips",
    contactStyle: "dots",
    expStyle: "plain",
    lead: "standard",
  },
  {
    id: "res-classic-navy",
    name: "Resume Classic",
    kind: "Resume",
    tag: "RESUME",
    fresher: false,
    desc: "Simple, calm and easy to read. A classic one-page resume for any company job.",
    colors: ["#1e3a5f", "#334155", "#065f46", "#7c2d12", "#4c1d95", "#0f766e"],
    accent: "#1e3a5f",
    layout: "classic",
    font: "serif",
    header: "left",
    heading: "caps",
    skillsStyle: "dots",
    contactStyle: "pipes",
    expStyle: "bold",
    lead: "standard",
    skillsStyle: "dots",
    contactStyle: "pipes",
    expStyle: "bold",
    lead: "standard",
  },
  {
    id: "res-bold-ink",
    name: "Resume Bold",
    kind: "Resume",
    tag: "RESUME",
    fresher: false,
    desc: "Bold sidebar, strong first impression. For experienced applicants who want to stand out.",
    colors: ["#3b0764", "#1d4ed8", "#b45309", "#be123c", "#0f766e", "#6d28d9"],
    accent: "#3b0764",
    layout: "sidebar",
    font: "sans",
    header: "banner",
    heading: "line",
    skillsStyle: "dots",
    contactStyle: "pipes",
    expStyle: "timeline",
    lead: "projects",
    skillsStyle: "dots",
    contactStyle: "pipes",
    expStyle: "timeline",
    lead: "projects",
  },
  {
    id: "res-elegant-teal",
    name: "Resume Elegant",
    kind: "Resume",
    tag: "RESUME",
    fresher: false,
    desc: "Elegant teal with a centred header and serif type. Premium and calm on one page.",
    colors: ["#134e4a", "#0f766e", "#1e293b", "#78350f", "#581c87", "#1e40af"],
    accent: "#134e4a",
    layout: "elegant",
    font: "serif",
    header: "center",
    heading: "line",
    skillsStyle: "dots",
    contactStyle: "dots",
    expStyle: "plain",
    lead: "education",
    skillsStyle: "dots",
    contactStyle: "dots",
    expStyle: "plain",
    lead: "education",
  },
  {
    id: "res-minimal-grey",
    name: "Resume Minimal",
    kind: "Resume",
    tag: "RESUME",
    fresher: false,
    desc: "Thin lines and lots of white space. Your achievements do the talking — nothing else.",
    colors: ["#475569", "#0f172a", "#0369a1", "#15803d", "#9d174d", "#92400e"],
    accent: "#475569",
    layout: "minimal",
    font: "sans",
    header: "left",
    heading: "side",
    skillsStyle: "dots",
    contactStyle: "stacked",
    expStyle: "plain",
    lead: "standard",
    skillsStyle: "dots",
    contactStyle: "stacked",
    expStyle: "plain",
    lead: "standard",
  },
  {
    id: "res-creative-pink",
    name: "Resume Creative",
    kind: "Resume",
    tag: "RESUME",
    fresher: false,
    desc: "Colourful and confident. For designers, developers and creative roles.",
    colors: ["#db2777", "#7c3aed", "#ea580c", "#0891b2", "#16a34a", "#2563eb"],
    accent: "#db2777",
    layout: "creative",
    font: "sans",
    header: "banner",
    heading: "line",
    skillsStyle: "dots",
    contactStyle: "pipes",
    expStyle: "timeline",
    lead: "standard",
    skillsStyle: "dots",
    contactStyle: "pipes",
    expStyle: "timeline",
    lead: "standard",
  },
  {
    id: "res-indigo-clean",
    name: "Resume Indigo",
    kind: "Resume",
    tag: "RESUME",
    fresher: false,
    desc: "Clean indigo with a centred header. Modern, tidy and easy to scan in seconds.",
    colors: ["#4338ca", "#4f46e5", "#2563eb", "#0ea5e9", "#059669", "#334155"],
    accent: "#4338ca",
    layout: "modern",
    font: "sans",
    header: "center",
    heading: "line",
    skillsStyle: "dots",
    contactStyle: "stacked",
    expStyle: "plain",
    lead: "standard",
    skillsStyle: "dots",
    contactStyle: "stacked",
    expStyle: "plain",
    lead: "standard",
  },
  {
    id: "res-amber-warm",
    name: "Resume Amber",
    kind: "Resume",
    tag: "RESUME",
    fresher: false,
    desc: "Warm amber headings with classic serif type. Friendly, formal and memorable.",
    colors: ["#b45309", "#92400e", "#1e3a5f", "#065f46", "#7f1d1d", "#4c1d95"],
    accent: "#b45309",
    layout: "classic",
    font: "serif",
    header: "left",
    heading: "line",
    skillsStyle: "chips",
    contactStyle: "pipes",
    expStyle: "bold",
    lead: "skills",
    skillsStyle: "chips",
    contactStyle: "pipes",
    expStyle: "bold",
    lead: "skills",
  },
  {
    id: "res-emerald-fresh",
    name: "Resume Emerald",
    kind: "Resume",
    tag: "RESUME",
    fresher: true,
    desc: "Fresh emerald for first-time job seekers. Education and skills first, on one page.",
    colors: ["#059669", "#047857", "#0ea5e9", "#2563eb", "#7c3aed", "#334155"],
    accent: "#059669",
    layout: "modern",
    font: "sans",
    header: "left",
    heading: "side",
    skillsStyle: "dots",
    contactStyle: "dots",
    expStyle: "timeline",
    lead: "education",
    skillsStyle: "dots",
    contactStyle: "dots",
    expStyle: "timeline",
    lead: "education",
  },
  {
    id: "res-slate-pro",
    name: "Resume Slate",
    kind: "Resume",
    tag: "RESUME",
    fresher: false,
    desc: "Slate grey, centred and minimal. A quiet, professional one-page resume.",
    colors: ["#334155", "#475569", "#0369a1", "#15803d", "#9d174d", "#1e3a5f"],
    accent: "#334155",
    layout: "minimal",
    font: "sans",
    header: "center",
    heading: "line",
    skillsStyle: "chips",
    contactStyle: "stacked",
    expStyle: "plain",
    lead: "projects",
    skillsStyle: "chips",
    contactStyle: "stacked",
    expStyle: "plain",
    lead: "projects",
  },
];

export const cloneData = (d) => JSON.parse(JSON.stringify(d));

export function sampleForTemplate(t) {
  return t && t.kind === "Resume" ? RONI_RESUME_DATA : RONI_CV_DATA;
}

export const emptyData = () => ({
  personal: {
    fullName: "",
    jobTitle: "",
    email: "",
    phone: "",
    address: "",
    linkedin: "",
    github: "",
    website: "",
    photo: "",
  },
  summary: "",
  education: [{ school: "", degree: "", field: "", startYear: "", endYear: "", result: "" }],
  experience: [{ company: "", role: "", startDate: "", endDate: "", current: false, points: "" }],
  skills: [],
  projects: [{ name: "", role: "", link: "", description: "" }],
  certifications: [],
  languages: [{ name: "", level: "" }],
  references: [{ name: "", relation: "", contact: "" }],
});

// Full CV example — Md. Nabinur Islam Roni's updated CV (text only, no photo).
export const RONI_CV_DATA = {
  personal: {
    fullName: "MD. NABINUR ISLAM RONI",
    jobTitle: "Computer/Software Engineer",
    email: "nabinuri80@gmail.com",
    phone: "+8801727687830",
    address: "Namapara, Kawlar, Dakhinkhan, Dhaka-1230",
    linkedin: "linkedin.com/in/md-nabinur-islam-roni-46b894373",
    github: "github.com/2210alphAroni",
    website: "nabinurislamroni.me",
    photo: "",
  },
  summary:
    "Detail-oriented and computer-proficient Computer & Software Engineer with hands-on experience in software development, database management, system administration, and troubleshooting. Seeking a challenging position where I can apply my technical knowledge, problem-solving skills, and software engineering expertise to develop efficient solutions, support organizational goals, and continuously enhance my professional skills.",
  education: [
    {
      school: "IUBAT — International University of Business Agriculture and Technology",
      degree: "BSc",
      field: "Computer Science",
      startYear: "Jan 2022",
      endYear: "Dec 2025",
      result: "CGPA 3.45 / 4.00",
    },
    {
      school: "RLC — Residential Laboratory College",
      degree: "HSC",
      field: "Science",
      startYear: "",
      endYear: "2020",
      result: "GPA 4.00 / 5.00",
    },
    {
      school: "B.N.B. High School, Tangail-Mirzapur",
      degree: "SSC",
      field: "Science",
      startYear: "",
      endYear: "2018",
      result: "GPA 3.89 / 5.00",
    },
  ],
  experience: [
    {
      company: "Rater Pathsala",
      role: "Assistant Teacher",
      startDate: "10 October 2026",
      endDate: "Present",
      current: true,
      points: "Teaching ICT and Physics classes.\nAssisting students with classwork and understanding of ICT and Physics topics.",
    },
    {
      company: "WTSolvers — Dhaka, Bangladesh",
      role: "Jr. Backend Developer",
      startDate: "April 2026",
      endDate: "August 2026",
      current: false,
      points:
        "Developing and maintaining server-side logic and database management systems.\nSupporting server configuration and optimization tasks under senior supervision.\nApplying Clean Code and efficiency standards as per WTSolvers engineering guidelines.",
    },
    {
      company: "TechStdio.LTD — Dhaka, Bangladesh",
      role: "Intern / Trainee Software Engineer",
      startDate: "September 2025",
      endDate: "February 2026",
      current: false,
      points:
        "Built Projects using AngularJS, .NET Web API, SQL Server & Bootstrap 5.\nDeveloped full-stack features for managing client bookings, service inquiries, and admin workflows.",
    },
  ],
  skills: [
    "Windows 10 — installation, configuration, troubleshooting, maintenance",
    "PostgreSQL",
    "SQL Server",
    "MongoDB Atlas",
    "SQLite",
    "Git & GitHub",
    "VS Code",
    "Chrome DevTools",
    "ThunderClient",
    "Swagger / API documentation",
    "VPS & server configuration",
    "Docker",
    "Redis",
    "REST API",
    "Data entry & record digitization",
    "Python",
    "JavaScript",
    "HTML",
    "CSS",
  ],
  projects: [
    {
      name: "AI Hisab Nikash - Smart Expense Tracker",
      role: "FastAPI, PostgreSQL, Python, JavaScript, PWA",
      link: "https://hishab-nikash-production.up.railway.app",
      description:
        "Smart daily income-expense tracker with AI quick entry in Bangla/English, 55 income-expense categories, month summary, month-to-month comparison, AI advice and daily reminders.",
    },
    {
      name: "NNS - Namaz Notification System",
      role: "PWA, JavaScript, Netlify Functions, Web Push",
      link: "https://nns-namaz-bd.netlify.app/",
      description:
        "Location-based prayer-time app with village-mosque calculation (Islamic Foundation Bangladesh, Karachi method, Hanafi Asr), hourly and 10-minute reminders, Azan and Jamaat notifications, offline prayer times.",
    },
    {
      name: "Barati Cable Network - Digital WiFi Khata",
      role: "React, TypeScript, Tailwind CSS, Firebase",
      link: "https://bcn-barati-cable-network.web.app",
      description:
        "Digital ledger for a local WiFi ISP replacing manual 12-month cards — around 350 customers, monthly billing by real calendar months and due tracking.",
    },
    {
      name: "NEXTGen - A Digital E-commerce Website",
      role: "Django DRF, PostgreSQL, NextJS",
      link: "",
      description: "Digital e-commerce website with a Django REST API backend and a Next.js frontend.",
    },
    {
      name: "MailBlast - Unlimited Email Sending",
      role: "React, Node.js, Express, MongoDB Atlas",
      link: "",
      description: "Desktop app and website for unlimited email sending.",
    },
    {
      name: "MovBD - Movie Platform",
      role: "React, Node.js, Express, MongoDB Atlas",
      link: "https://movbd.vercel.app/",
      description:
        "Bangladesh movie platform with browsing, trailer watching, reviews and admin dashboard.",
    },
    {
      name: "Photography Service Booking System",
      role: "AngularJS, ASP.NET Core Web API, Dapper, SQL Server, Bootstrap 5",
      link: "https://github.com/2210alphAroni/PSBSProject",
      description:
        "Full-stack booking platform for photographers and clients to manage services, inquiries, and appointments.",
    },
    {
      name: "Device Zone - E-Commerce Platform",
      role: "HTML, CSS, JavaScript, Django",
      link: "https://github.com/2210alphAroni/Device-Zone-E-Commerce-Website",
      description:
        "E-commerce solution for electronics with cart, checkout, and secure user authentication.",
    },
    {
      name: "Ramadan Tracker - Islamic Productivity App",
      role: "Next.js, Tailwind CSS, JavaScript",
      link: "https://ramadantracker-wcn0.onrender.com/",
      description:
        "Real-time Ramadan productivity app with live Sehri/Iftar countdown, fasting and prayer tracking.",
    },
    {
      name: "TicketKati - Bangladesh Bus Ticket System",
      role: "React, Next.js",
      link: "https://ticketkati.vercel.app/",
      description:
        "Online bus ticket booking system with seat selection and dynamic route management.",
    },
  ],
  certifications: [
    "Python (Django) — ICT Division / Jagannath University (EDGE Program), 80-hour training, Jul 2025",
    "English for Daily Use — Grameenphone Academy, Feb 2026",
    "Design System Thinking with AI — Grameenphone Academy, Mar 2026",
    "UX Design Decision-Making with AI — Grameenphone Academy, Mar 2026",
    "Software Engineering Internship Certificate — TechStdio, Oct 2025 – Jan 2026",
    "Winner / Participant, Internal Programming Contests",
  ],
  languages: [
    { name: "Bangla", level: "Native" },
    { name: "English", level: "Fluent" },
  ],
  references: [{ name: "Available on request", relation: "", contact: "" }],
};

// Condensed 1-page Resume example — the same person, short version.
export const RONI_RESUME_DATA = {
  personal: {
    fullName: "MD. NABINUR ISLAM RONI",
    jobTitle: "Computer/Software Engineer",
    email: "nabinuri80@gmail.com",
    phone: "+8801727687830",
    address: "Namapara, Kawlar, Dakhinkhan, Dhaka-1230",
    linkedin: "linkedin.com/in/md-nabinur-islam-roni-46b894373",
    github: "github.com/2210alphAroni",
    website: "nabinurislamroni.me",
    photo: "",
  },
  summary:
    "Computer & Software Engineer with hands-on experience in software development.",
  education: [
    {
      school: "IUBAT — International University of Business Agriculture and Technology",
      degree: "BSc",
      field: "Computer Science",
      startYear: "Jan 2022",
      endYear: "Dec 2025",
      result: "CGPA 3.45 / 4.00",
    },
  ],
  experience: [
    {
      company: "Rater Pathsala",
      role: "Assistant Teacher",
      startDate: "10 October 2026",
      endDate: "Present",
      current: true,
      points: "Teaching ICT and Physics classes.",
    },
    {
      company: "WTSolvers — Dhaka, Bangladesh",
      role: "Jr. Backend Developer",
      startDate: "April 2026",
      endDate: "August 2026",
      current: false,
      points: "Developing and maintaining server-side logic and database management systems.",
    },
  ],
  skills: ["Python", "JavaScript", "React", "Node.js", "PostgreSQL", "Git & GitHub", "Docker"],
  projects: [
    {
      name: "AI Hisab Nikash - Smart Expense Tracker",
      role: "FastAPI, PostgreSQL, Python, JavaScript, PWA",
      link: "https://hishab-nikash-production.up.railway.app",
      description:
        "Daily income-expense tracker with AI quick entry and 55 categories.",
    },
    {
      name: "NNS - Namaz Notification System",
      role: "PWA, JavaScript, Netlify Functions, Web Push",
      link: "https://nns-namaz-bd.netlify.app/",
      description:
        "Prayer-time app with village-mosque calculation and Azan and Jamaat alerts.",
    },
    {
      name: "Barati Cable Network - Digital WiFi Khata",
      role: "React, TypeScript, Tailwind CSS, Firebase",
      link: "https://bcn-barati-cable-network.web.app",
      description:
        "Digital ledger for a local WiFi ISP — 350 customers and monthly billing.",
    },
  ],
  certifications: [],
  // No languages on the 1-page resume — a Resume must fit on exactly
  // 1 page, so the space goes to skills, experience and projects.
  // (The full CV still lists Bangla and English.)
  languages: [],
  // No references on a 1-page resume — they take space and employers ask
  // for them later. Keep the space for skills and projects instead.
  references: [],
};

// The "Start with a sample" flow loads Roni's full CV example.
export const SAMPLE_DATA = RONI_CV_DATA;

export const TIPS = [
  {
    title: "Resume: 1 page. CV: 2 to 4 pages",
    text: "A Resume must fit on exactly one page. A CV is longer — 2 to 4 pages. Check the page count above your preview before you download.",
  },
  {
    title: "Never lie about skills or jobs",
    text: "A small lie found in an interview can reject you at once, even if everything else is perfect.",
  },
  {
    title: "Use the same words as the job post",
    text: "If the job asks for 'React' and 'teamwork', use those exact words. Many companies filter CVs by keywords first.",
  },
  {
    title: "Show numbers, not just duties",
    text: "Write 'Built a website used by 200 students' instead of 'Worked on a website'. Numbers prove your work.",
  },
  {
    title: "Check spelling twice",
    text: "One spelling mistake can make a recruiter stop reading. Read your CV aloud once before sending.",
  },
  {
    title: "Send a PDF, never a Word file",
    text: "A PDF looks the same on every computer and phone. Word files can break your layout on another device.",
  },
];

export const CHECKLIST = [
  "My name, phone and email are correct",
  "My document has the right number of pages — Resume: 1 page, CV: 2 to 4 pages",
  "No spelling or grammar mistakes",
  "Skills match the job I am applying for",
  "Education and dates are in the right order",
  "File name is my name, e.g. Ayesha-Rahman-CV.pdf",
  "I saved it as a PDF before sending",
  "I read it once more, slowly, before sending",
];

export const QUIZ_QUESTIONS = [
  {
    id: "experience",
    q: "How much full-time work experience do you have?",
    options: [
      { label: "None yet — I am a student or fresh graduate", cv: 0, resume: 2 },
      { label: "Less than 1 year", cv: 1, resume: 2 },
      { label: "1 to 5 years", cv: 2, resume: 1 },
      { label: "More than 5 years", cv: 2, resume: 0 },
    ],
  },
  {
    id: "purpose",
    q: "What are you applying for?",
    options: [
      { label: "My very first job or an internship", cv: 0, resume: 2 },
      { label: "A job in a company in Bangladesh", cv: 1, resume: 1 },
      { label: "A government job or teaching job", cv: 2, resume: 0 },
      { label: "A job abroad or in research / academia", cv: 2, resume: 0 },
    ],
  },
  {
    id: "length",
    q: "How much do you need to show?",
    options: [
      { label: "Just the basics: education, skills, projects", cv: 0, resume: 2 },
      { label: "A few jobs and achievements", cv: 1, resume: 1 },
      { label: "Everything: all jobs, research, awards, publications", cv: 2, resume: 0 },
    ],
  },
];

export function strengthScore(data) {
  let score = 0;
  const tips = [];
  const p = data.personal || {};
  if (p.fullName) score += 10; else tips.push("Add your full name.");
  if (p.email && p.phone) score += 10; else tips.push("Add your email and phone number.");
  if (p.jobTitle) score += 5; else tips.push("Add a job title or target role.");
  if ((data.summary || "").trim().length >= 40) score += 15;
  else tips.push("Write a short summary of 2–3 lines about yourself.");
  const edu = (data.education || []).filter((e) => e.school || e.degree);
  if (edu.length) score += 15; else tips.push("Add at least one education entry.");
  const exp = (data.experience || []).filter((e) => e.company || e.role);
  if (exp.length) score += 10; else tips.push("Add experience — a job, internship or volunteer work.");
  const skills = data.skills || [];
  if (skills.length >= 5) score += 15;
  else if (skills.length >= 2) score += 8;
  else tips.push("Add at least 5 skills.");
  const proj = (data.projects || []).filter((x) => x.name);
  if (proj.length) score += 10; else tips.push("Add at least one project — it proves what you can do.");
  const lang = (data.languages || []).filter((x) => x.name);
  if (lang.length) score += 5; else tips.push("Add the languages you speak.");
  if (p.photo) score += 5;
  if (score >= 90) tips.push("Excellent! Read it once more, then send it.");
  else if (!tips.length) tips.push("Almost there — fill in the last empty fields.");
  return { score: Math.min(100, score), tips: tips.slice(0, 4) };
}

export function fileNameFor(data, docType) {
  const name = (data.personal?.fullName || "My").trim().replace(/\s+/g, "-").replace(/[^A-Za-z0-9-]/g, "");
  return `${name || "My"}-${docType === "Resume" ? "Resume" : "CV"}.pdf`;
}
