// Templates, sample data, tips and checklist — all in English.
// 20 templates: 10 for CV + 10 for Resume. 4 are free (Classic Green,
// Modern Blue, Resume Modern, Resume Classic); the other 16 are Pro
// (see src/pro.js). Every template is fully editable — picking one loads
// its example content into the builder form.
// Every template has its OWN example person: 20 different sample CVs
// and Resumes, one per template — different names, different jobs
// (nurse, teacher, banker, designer, engineer, fresher and more).
// Only Classic Green uses Md. Nabinur Islam Roni's real updated CV
// (text only, no photo) and only Resume Modern uses its condensed
// 1-page version. The other 18 are fictional sample personas, with
// sample contact details (01XXX-XXXXXX, name.sample@example.com),
// so nobody mistakes them for a real person's CV.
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
  if (t && SAMPLES_BY_TEMPLATE[t.id]) return SAMPLES_BY_TEMPLATE[t.id];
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

// ---- Fictional sample CVs (one per CV template, except Classic Green
// which keeps Roni's real CV). Sample contact details only:
// phone 01XXX-XXXXXX, email name.sample@example.com — never a real
// person's phone, email or links. ----
export const SAMPLE_CV_NURSE = {
  personal: {
    fullName: "AYESHA RAHMAN",
    jobTitle: "Registered Nurse",
    email: "ayesha.sample@example.com",
    phone: "01XXX-XXXXXX",
    address: "Dhaka, Bangladesh",
    linkedin: "linkedin.com/in/ayesha-rahman-sample",
    github: "",
    website: "",
    photo: "",
  },
  summary:
    "Caring and detail-focused Registered Nurse with 4 years of experience in medical and surgical wards. Skilled in patient assessment, IV therapy, medication administration and record keeping. Known for calm communication with patients and families, and for working well in busy ward teams. Looking for a nursing role where I can give safe, kind and organised care to every patient.",
  education: [
    {
      school: "Dhaka University",
      degree: "BSc",
      field: "Nursing",
      startYear: "2019",
      endYear: "2022",
      result: "CGPA 3.62 / 4.00",
    },
    {
      school: "Dhaka Nursing College",
      degree: "Diploma",
      field: "Nursing Science and Midwifery",
      startYear: "2015",
      endYear: "2018",
      result: "GPA 4.10 / 5.00",
    },
    {
      school: "Holy Cross College, Dhaka",
      degree: "HSC",
      field: "Science",
      startYear: "",
      endYear: "2014",
      result: "GPA 4.50 / 5.00",
    },
  ],
  experience: [
    {
      company: "Dhaka Medical College Hospital",
      role: "Staff Nurse",
      startDate: "March 2022",
      endDate: "Present",
      current: true,
      points:
        "Caring for 20+ patients per shift in the medicine ward.\nGiving medicines and IV fluids on time and recording every dose.\nTeaching new nurses ward routines and patient handover.",
    },
    {
      company: "Ibn Sina Hospital, Dhanmondi",
      role: "Staff Nurse",
      startDate: "January 2020",
      endDate: "February 2022",
      current: false,
      points:
        "Worked in the surgical ward and helped prepare patients for surgery.\nChecked vital signs and reported changes to doctors quickly.",
    },
    {
      company: "Dhaka Medical College Hospital",
      role: "Nursing Intern",
      startDate: "July 2019",
      endDate: "December 2019",
      current: false,
      points:
        "Assisted senior nurses with patient care and ward records.\nLearned ward routines, medicine rounds and handover reports.",
    },
  ],
  skills: [
    "Patient Care",
    "First Aid",
    "IV Therapy",
    "Medication Safety",
    "Vital Signs Monitoring",
    "Wound Dressing",
    "Record Keeping",
    "Infection Control",
    "Emergency Care",
    "Teamwork",
    "Patient Counselling",
    "Basic Life Support",
  ],
  projects: [
    {
      name: "Ward Handover Checklist",
      role: "Team of 4 nurses",
      link: "",
      description:
        "A simple checklist that cut missed handovers in the medicine ward.",
    },
    {
      name: "Patient Education Leaflet — Diabetes Care",
      role: "Writer and designer",
      link: "",
      description:
        "Wrote an easy Bangla leaflet on diabetes care for patients and families.",
    },
    {
      name: "Hand Hygiene Awareness Week",
      role: "Organiser",
      link: "",
      description:
        "Ran a week of short training sessions for ward staff on hand hygiene.",
    },
    {
      name: "Medicine Stock Register",
      role: "Solo project",
      link: "",
      description:
        "Built a simple register to track ward medicine stock and expiry dates.",
    },
  ],
  certifications: [
    "BLS — Basic Life Support, Bangladesh Red Crescent Society, 2023",
    "Infection Prevention and Control — DGHS, 2022",
    "Nursing Registration — Bangladesh Nursing and Midwifery Council, 2019",
    "Diabetes Care Training — BIRDEM, 2023",
  ],
  languages: [
    { name: "Bangla", level: "Native" },
    { name: "English", level: "Fluent" },
  ],
  references: [{ name: "Available on request", relation: "", contact: "" }],
};

export const SAMPLE_CV_BANKER = {
  personal: {
    fullName: "TANVIR HASAN",
    jobTitle: "Bank Officer",
    email: "tanvir.sample@example.com",
    phone: "01XXX-XXXXXX",
    address: "Dhaka, Bangladesh",
    linkedin: "linkedin.com/in/tanvir-hasan-sample",
    github: "",
    website: "",
    photo: "",
  },
  summary:
    "Bank officer with 3 years of experience in general banking, account opening, clearing and customer service. Skilled in core banking software, cash handling and loan file checking. Known for accurate work and friendly service to customers. Looking for a banking role where I can grow my skills in credit and foreign trade.",
  education: [
    {
      school: "University of Dhaka",
      degree: "MBA",
      field: "Finance",
      startYear: "2020",
      endYear: "2021",
      result: "CGPA 3.55 / 4.00",
    },
    {
      school: "University of Dhaka",
      degree: "BBA",
      field: "Finance",
      startYear: "2016",
      endYear: "2019",
      result: "CGPA 3.60 / 4.00",
    },
    {
      school: "Dhaka College",
      degree: "HSC",
      field: "Business Studies",
      startYear: "",
      endYear: "2015",
      result: "GPA 4.80 / 5.00",
    },
  ],
  experience: [
    {
      company: "Dutch-Bangla Bank — Mirpur Branch",
      role: "Senior Officer",
      startDate: "January 2024",
      endDate: "Present",
      current: true,
      points:
        "Handling account opening, KYC checks and customer queries.\nChecking loan files and preparing daily branch reports.",
    },
    {
      company: "Dutch-Bangla Bank — Head Office",
      role: "Probationary Officer",
      startDate: "March 2022",
      endDate: "December 2023",
      current: false,
      points:
        "Worked in clearing, cash and remittance desks.\nProcessed 100+ clearing cheques every day without errors.",
    },
    {
      company: "IFIC Bank",
      role: "Banking Intern",
      startDate: "June 2021",
      endDate: "September 2021",
      current: false,
      points:
        "Helped the branch team with account opening forms and filing.\nLearned KYC rules and core banking software.",
    },
  ],
  skills: [
    "Account Opening",
    "KYC & Compliance",
    "Cash Handling",
    "Clearing & Remittance",
    "Loan File Checking",
    "MS Excel",
    "Customer Service",
    "Report Writing",
    "Teamwork",
    "Time Management",
    "Bangla & English Typing",
    "Core Banking Software",
  ],
  projects: [
    {
      name: "Customer Feedback Form",
      role: "Solo project",
      link: "",
      description:
        "Made a short feedback form that the branch uses every month.",
    },
    {
      name: "Dormant Account Review",
      role: "Team of 3",
      link: "",
      description:
        "Reviewed 500+ dormant accounts and updated their records.",
    },
    {
      name: "Digital Banking Help Desk",
      role: "Team lead",
      link: "",
      description:
        "Helped 200+ customers start using internet banking services.",
    },
    {
      name: "Monthly Branch Report Template",
      role: "Solo project",
      link: "",
      description:
        "Built an Excel template that cut report time from 2 days to 3 hours.",
    },
  ],
  certifications: [
    "Banking Diploma (JAIBB) — Institute of Bankers, Bangladesh, 2023",
    "Anti-Money Laundering Training — BIBM, 2022",
    "MS Excel for Bankers — BIBM, 2022",
    "Customer Service Excellence — Dutch-Bangla Bank, 2023",
  ],
  languages: [
    { name: "Bangla", level: "Native" },
    { name: "English", level: "Fluent" },
  ],
  references: [{ name: "Available on request", relation: "", contact: "" }],
};

export const SAMPLE_CV_TEACHER = {
  personal: {
    fullName: "NUSRAT JAHAN",
    jobTitle: "Assistant Teacher (English)",
    email: "nusrat.sample@example.com",
    phone: "01XXX-XXXXXX",
    address: "Dhaka, Bangladesh",
    linkedin: "linkedin.com/in/nusrat-jahan-sample",
    github: "",
    website: "",
    photo: "",
  },
  summary:
    "English teacher with 5 years of experience in secondary school classrooms. Skilled in lesson planning, classroom management and helping weak students build confidence in English. Known for clear explanations and warm, fair teaching. Looking for a teaching role where I can help students love English and do well in their exams.",
  education: [
    {
      school: "University of Dhaka",
      degree: "MA",
      field: "English",
      startYear: "2018",
      endYear: "2019",
      result: "CGPA 3.70 / 4.00",
    },
    {
      school: "University of Dhaka",
      degree: "BA",
      field: "English",
      startYear: "2014",
      endYear: "2017",
      result: "CGPA 3.65 / 4.00",
    },
    {
      school: "Viqarunnisa Noon School & College",
      degree: "HSC",
      field: "Humanities",
      startYear: "",
      endYear: "2013",
      result: "GPA 5.00 / 5.00",
    },
  ],
  experience: [
    {
      company: "Viqarunnisa Noon School & College",
      role: "Assistant Teacher (English)",
      startDate: "January 2021",
      endDate: "Present",
      current: true,
      points:
        "Teaching English to classes 6 to 10, about 200 students.\nPreparing lesson plans, question papers and model answers.",
    },
    {
      company: "Ideal School & College, Motijheel",
      role: "Assistant Teacher (English)",
      startDate: "February 2019",
      endDate: "December 2020",
      current: false,
      points:
        "Taught English grammar and writing to classes 8 and 9.\nStarted a weekly English speaking club for 40 students.",
    },
    {
      company: "Private Tuition",
      role: "English Tutor",
      startDate: "January 2017",
      endDate: "January 2019",
      current: false,
      points:
        "Tutored 10 students in English and helped 8 of them get A in SSC English.\nMade simple grammar notes that students still use.",
    },
  ],
  skills: [
    "Lesson Planning",
    "Classroom Management",
    "English Grammar",
    "Creative Writing",
    "Public Speaking",
    "Student Assessment",
    "Parent Communication",
    "MS PowerPoint",
    "Google Classroom",
    "Teamwork",
    "Patience",
    "Time Management",
  ],
  projects: [
    {
      name: "English Speaking Club",
      role: "Founder and mentor",
      link: "",
      description:
        "A weekly club where students practise speaking English through games and drama.",
    },
    {
      name: "Model Question Bank",
      role: "Solo project",
      link: "",
      description:
        "Wrote 200+ model questions for SSC English with answers.",
    },
    {
      name: "Reading Corner",
      role: "Organiser",
      link: "",
      description:
        "Set up a small English reading corner with 150 books for students.",
    },
    {
      name: "Spelling Bee Competition",
      role: "Organiser",
      link: "",
      description:
        "Organised the school spelling bee for 120 students.",
    },
  ],
  certifications: [
    "BEd — Bachelor of Education, National University, 2021",
    "Teacher Training — NAEM, 2020",
    "English Language Teaching — British Council, 2019",
    "Classroom Management Workshop — Viqarunnisa Noon, 2022",
  ],
  languages: [
    { name: "Bangla", level: "Native" },
    { name: "English", level: "Fluent" },
  ],
  references: [{ name: "Available on request", relation: "", contact: "" }],
};

export const SAMPLE_CV_ACCOUNTANT = {
  personal: {
    fullName: "ARIF HOSSAIN",
    jobTitle: "Accounts Officer",
    email: "arif.sample@example.com",
    phone: "01XXX-XXXXXX",
    address: "Dhaka, Bangladesh",
    linkedin: "linkedin.com/in/arif-hossain-sample",
    github: "",
    website: "",
    photo: "",
  },
  summary:
    "Accounts officer with 4 years of experience in bookkeeping, VAT, tax filing and monthly reporting. Skilled in Tally, MS Excel and payroll processing. Known for accurate records and meeting every deadline. Looking for an accounts role where I can keep clean books and support better financial decisions.",
  education: [
    {
      school: "University of Dhaka",
      degree: "MBA",
      field: "Accounting",
      startYear: "2019",
      endYear: "2020",
      result: "CGPA 3.50 / 4.00",
    },
    {
      school: "University of Dhaka",
      degree: "BBA",
      field: "Accounting",
      startYear: "2015",
      endYear: "2018",
      result: "CGPA 3.58 / 4.00",
    },
    {
      school: "Notre Dame College, Dhaka",
      degree: "HSC",
      field: "Business Studies",
      startYear: "",
      endYear: "2014",
      result: "GPA 4.90 / 5.00",
    },
  ],
  experience: [
    {
      company: "Square Pharmaceuticals",
      role: "Accounts Officer",
      startDate: "February 2022",
      endDate: "Present",
      current: true,
      points:
        "Keeping daily accounts, bank reconciliation and petty cash.\nPreparing monthly reports and VAT returns on time.",
    },
    {
      company: "Beximco",
      role: "Junior Accountant",
      startDate: "January 2020",
      endDate: "January 2022",
      current: false,
      points:
        "Recorded sales and purchase entries in Tally every day.\nHelped prepare the yearly audit file.",
    },
    {
      company: "Renata Pharmaceuticals",
      role: "Accounts Intern",
      startDate: "July 2019",
      endDate: "December 2019",
      current: false,
      points:
        "Filed vouchers and checked bills against purchase orders.\nLearned VAT rules and bank reconciliation.",
    },
  ],
  skills: [
    "Tally Prime",
    "MS Excel",
    "Bookkeeping",
    "VAT & Tax Filing",
    "Payroll Processing",
    "Bank Reconciliation",
    "Financial Reporting",
    "Audit Support",
    "QuickBooks",
    "Data Entry",
    "Attention to Detail",
    "Time Management",
  ],
  projects: [
    {
      name: "Monthly Report Dashboard",
      role: "Solo project",
      link: "",
      description:
        "Built an Excel dashboard that shows sales, costs and profit at a glance.",
    },
    {
      name: "Voucher Filing System",
      role: "Solo project",
      link: "",
      description:
        "Reorganised 2 years of vouchers so any file is found in 1 minute.",
    },
    {
      name: "Payroll Checklist",
      role: "Solo project",
      link: "",
      description:
        "Made a checklist that cut payroll errors to zero for 6 months.",
    },
    {
      name: "VAT Return Calendar",
      role: "Solo project",
      link: "",
      description:
        "A simple calendar that reminds the team of every VAT deadline.",
    },
  ],
  certifications: [
    "CA (Course Completed) — ICAB, 2023",
    "VAT & Tax Training — NBR, 2022",
    "Advanced Excel — Bdjobs Training, 2021",
    "Tally Prime Certification — Tally Solutions, 2020",
  ],
  languages: [
    { name: "Bangla", level: "Native" },
    { name: "English", level: "Fluent" },
  ],
  references: [{ name: "Available on request", relation: "", contact: "" }],
};

export const SAMPLE_CV_DESIGNER = {
  personal: {
    fullName: "MIM AKTER",
    jobTitle: "Graphic Designer",
    email: "mim.sample@example.com",
    phone: "01XXX-XXXXXX",
    address: "Dhaka, Bangladesh",
    linkedin: "linkedin.com/in/mim-akter-sample",
    github: "",
    website: "",
    photo: "",
  },
  summary:
    "Graphic designer with 3 years of experience in social media posts, logos, banners and brand kits. Skilled in Figma, Adobe Illustrator and Photoshop. Known for clean layouts and fast delivery. Looking for a design role where I can build brands that people remember.",
  education: [
    {
      school: "University of Dhaka",
      degree: "BFA",
      field: "Graphic Design",
      startYear: "2017",
      endYear: "2021",
      result: "CGPA 3.48 / 4.00",
    },
    {
      school: "Eden Mohila College, Dhaka",
      degree: "HSC",
      field: "Humanities",
      startYear: "",
      endYear: "2016",
      result: "GPA 4.70 / 5.00",
    },
    {
      school: "Monipur High School, Dhaka",
      degree: "SSC",
      field: "Science",
      startYear: "",
      endYear: "2014",
      result: "GPA 4.85 / 5.00",
    },
  ],
  experience: [
    {
      company: "Magnito Digital",
      role: "Graphic Designer",
      startDate: "March 2022",
      endDate: "Present",
      current: true,
      points:
        "Designing social media posts and ads for 10+ brands.\nMaking logos and brand kits for new clients.",
    },
    {
      company: "Asiatic 3sixty",
      role: "Junior Designer",
      startDate: "July 2021",
      endDate: "February 2022",
      current: false,
      points:
        "Designed banners, flyers and packaging for FMCG brands.\nWorked with the copy team on campaign ideas.",
    },
    {
      company: "Freelance (Fiverr)",
      role: "Freelance Designer",
      startDate: "January 2020",
      endDate: "June 2021",
      current: false,
      points:
        "Completed 30+ logo and poster jobs for small businesses.\nKept a 5-star rating from every client.",
    },
  ],
  skills: [
    "Adobe Illustrator",
    "Adobe Photoshop",
    "Figma",
    "Logo Design",
    "Brand Identity",
    "Social Media Design",
    "Typography",
    "Colour Theory",
    "Canva",
    "Packaging Design",
    "Print Design",
    "Client Communication",
  ],
  projects: [
    {
      name: "Brand Kit for a Tea Shop",
      role: "Designer",
      link: "",
      description:
        "Logo, menu and packaging for a local tea shop in Dhaka.",
    },
    {
      name: "Eid Campaign — 20 Posts",
      role: "Designer",
      link: "",
      description:
        "Designed 20 social media posts for a clothing brand's Eid sale.",
    },
    {
      name: "Logo Collection 2023",
      role: "Designer",
      link: "",
      description:
        "30 logos for startups, small shops and online pages.",
    },
    {
      name: "Event Banner Series",
      role: "Designer",
      link: "",
      description:
        "Banners and tickets for a university cultural fest.",
    },
  ],
  certifications: [
    "UI Design — Coursera (Google UX Design), 2023",
    "Adobe Illustrator — Udemy, 2022",
    "Graphic Design Diploma — Arena Multimedia, 2021",
    "Figma for Beginners — Figma Community, 2022",
  ],
  languages: [
    { name: "Bangla", level: "Native" },
    { name: "English", level: "Fluent" },
  ],
  references: [{ name: "Available on request", relation: "", contact: "" }],
};

export const SAMPLE_CV_CIVIL = {
  personal: {
    fullName: "RAHIM UDDIN",
    jobTitle: "Civil Engineer (Site Engineer)",
    email: "rahim.sample@example.com",
    phone: "01XXX-XXXXXX",
    address: "Dhaka, Bangladesh",
    linkedin: "linkedin.com/in/rahim-uddin-sample",
    github: "",
    website: "",
    photo: "",
  },
  summary:
    "Civil engineer with 4 years of experience in building construction, site supervision and quantity estimation. Skilled in AutoCAD, site management and quality checking. Known for keeping sites safe and work on schedule. Looking for a site engineer role where I can build safe, strong and well-finished buildings.",
  education: [
    {
      school: "BUET — Bangladesh University of Engineering and Technology",
      degree: "BSc",
      field: "Civil Engineering",
      startYear: "2016",
      endYear: "2020",
      result: "CGPA 3.40 / 4.00",
    },
    {
      school: "Dhaka College",
      degree: "HSC",
      field: "Science",
      startYear: "",
      endYear: "2015",
      result: "GPA 5.00 / 5.00",
    },
    {
      school: "Motijheel Ideal School, Dhaka",
      degree: "SSC",
      field: "Science",
      startYear: "",
      endYear: "2013",
      result: "GPA 5.00 / 5.00",
    },
  ],
  experience: [
    {
      company: "Mir Akhter Hossain Ltd.",
      role: "Site Engineer",
      startDate: "February 2022",
      endDate: "Present",
      current: true,
      points:
        "Supervising a 12-storey residential building with 40 workers.\nChecking materials, concrete quality and safety every day.",
    },
    {
      company: "Building Technology & Ideas Ltd.",
      role: "Junior Engineer",
      startDate: "August 2020",
      endDate: "January 2022",
      current: false,
      points:
        "Prepared quantity estimates and bar-bending schedules.\nChecked drawings against site work.",
    },
    {
      company: "LGED — Local Government Engineering Department",
      role: "Engineering Intern",
      startDate: "January 2019",
      endDate: "June 2019",
      current: false,
      points:
        "Assisted in road and culvert construction supervision.\nLearned site measurement and progress reporting.",
    },
  ],
  skills: [
    "AutoCAD",
    "Site Supervision",
    "Quantity Estimation",
    "Concrete Testing",
    "Bar-Bending Schedule",
    "MS Project",
    "Safety Management",
    "Surveying",
    "Report Writing",
    "Team Leadership",
    "Problem Solving",
    "MS Excel",
  ],
  projects: [
    {
      name: "12-Storey Residential Building",
      role: "Site Engineer",
      link: "",
      description:
        "Site engineer for a 12-storey building in Mirpur, Dhaka.",
    },
    {
      name: "School Building Renovation",
      role: "Site Engineer",
      link: "",
      description:
        "Supervised the renovation of a 3-storey school building.",
    },
    {
      name: "Drainage Design — Housing Project",
      role: "Designer",
      link: "",
      description:
        "Designed the drainage layout for a 50-plot housing project.",
    },
    {
      name: "Cost Estimate — Community Centre",
      role: "Estimator",
      link: "",
      description:
        "Prepared the full cost estimate for a community centre.",
    },
  ],
  certifications: [
    "IEB Membership — Institution of Engineers, Bangladesh, 2021",
    "AutoCAD Professional — CADD Centre, 2020",
    "Construction Safety — BUET, 2022",
    "Project Management Basics — PMI, 2023",
  ],
  languages: [
    { name: "Bangla", level: "Native" },
    { name: "English", level: "Fluent" },
  ],
  references: [{ name: "Available on request", relation: "", contact: "" }],
};

export const SAMPLE_CV_HR = {
  personal: {
    fullName: "SADIA ISLAM",
    jobTitle: "HR Officer",
    email: "sadia.sample@example.com",
    phone: "01XXX-XXXXXX",
    address: "Dhaka, Bangladesh",
    linkedin: "linkedin.com/in/sadia-islam-sample",
    github: "",
    website: "",
    photo: "",
  },
  summary:
    "HR officer with 3 years of experience in recruitment, onboarding, attendance and payroll support. Skilled in interview scheduling, employee records and HR software. Known for friendly, fair and organised work. Looking for an HR role where I can help hire good people and keep them happy at work.",
  education: [
    {
      school: "University of Dhaka",
      degree: "MBA",
      field: "Human Resource Management",
      startYear: "2020",
      endYear: "2021",
      result: "CGPA 3.62 / 4.00",
    },
    {
      school: "University of Dhaka",
      degree: "BBA",
      field: "Management",
      startYear: "2016",
      endYear: "2019",
      result: "CGPA 3.55 / 4.00",
    },
    {
      school: "Holy Cross College, Dhaka",
      degree: "HSC",
      field: "Business Studies",
      startYear: "",
      endYear: "2015",
      result: "GPA 4.85 / 5.00",
    },
  ],
  experience: [
    {
      company: "Renata Pharmaceuticals",
      role: "HR Officer",
      startDate: "March 2022",
      endDate: "Present",
      current: true,
      points:
        "Handling recruitment for 20+ posts a year, from CV sorting to joining.\nKeeping employee files and leave records up to date.",
    },
    {
      company: "BRAC Bank",
      role: "HR Executive",
      startDate: "February 2021",
      endDate: "February 2022",
      current: false,
      points:
        "Scheduled interviews and prepared offer letters.\nHelped run the new-joiner orientation programme.",
    },
    {
      company: "Grameenphone",
      role: "HR Intern",
      startDate: "June 2020",
      endDate: "December 2020",
      current: false,
      points:
        "Filed employee documents and helped with attendance reports.\nLearned HR software and payroll basics.",
    },
  ],
  skills: [
    "Recruitment",
    "Interviewing",
    "Onboarding",
    "Payroll Support",
    "Attendance Management",
    "Employee Records",
    "HR Software",
    "Labour Law Basics",
    "MS Excel",
    "Report Writing",
    "Communication",
    "Confidentiality",
  ],
  projects: [
    {
      name: "New-Joiner Welcome Kit",
      role: "Creator",
      link: "",
      description:
        "Made a welcome kit with ID, handbook and first-week plan.",
    },
    {
      name: "Interview Question Bank",
      role: "Writer",
      link: "",
      description:
        "Wrote 100+ interview questions for common roles.",
    },
    {
      name: "Attendance Dashboard",
      role: "Creator",
      link: "",
      description:
        "Built a simple dashboard that shows leave and late days at a glance.",
    },
    {
      name: "Employee Feedback Survey",
      role: "Organiser",
      link: "",
      description:
        "Ran a survey for 300 staff and shared the results with management.",
    },
  ],
  certifications: [
    "HR Management — Bdjobs Training, 2022",
    "Labour Law of Bangladesh — BSHRM, 2021",
    "Payroll Management — BIM, 2022",
    "Recruitment Masterclass — LinkedIn Learning, 2023",
  ],
  languages: [
    { name: "Bangla", level: "Native" },
    { name: "English", level: "Fluent" },
  ],
  references: [{ name: "Available on request", relation: "", contact: "" }],
};

export const SAMPLE_CV_FRESHER_CSE = {
  personal: {
    fullName: "FAHIM AHMED",
    jobTitle: "Computer Science Student",
    email: "fahim.sample@example.com",
    phone: "01XXX-XXXXXX",
    address: "Dhaka, Bangladesh",
    linkedin: "linkedin.com/in/fahim-ahmed-sample",
    github: "github.com/fahim-sample",
    website: "",
    photo: "",
  },
  summary:
    "Final-year Computer Science student with strong skills in web development and a love for building useful apps. Built 4 projects with React, Node.js and Firebase, including a class routine app used by 300 students. Looking for my first job or internship where I can learn fast and build real products with a team.",
  education: [
    {
      school: "Daffodil International University",
      degree: "BSc",
      field: "Computer Science and Engineering",
      startYear: "2022",
      endYear: "Present",
      result: "CGPA 3.80 / 4.00",
    },
    {
      school: "Notre Dame College, Dhaka",
      degree: "HSC",
      field: "Science",
      startYear: "",
      endYear: "2021",
      result: "GPA 5.00 / 5.00",
    },
    {
      school: "Ideal School, Dhaka",
      degree: "SSC",
      field: "Science",
      startYear: "",
      endYear: "2019",
      result: "GPA 5.00 / 5.00",
    },
  ],
  experience: [
    {
      company: "DIU Programming Club",
      role: "Volunteer Web Developer",
      startDate: "January 2023",
      endDate: "Present",
      current: true,
      points:
        "Built the club website and a registration system for 500+ members.\nTaught 20 juniors basic HTML and CSS.",
    },
    {
      company: "CSE Department, DIU",
      role: "Teaching Assistant",
      startDate: "January 2024",
      endDate: "June 2024",
      current: false,
      points:
        "Helped the teacher check lab work for 60 first-year students.\nRan a weekly lab help session for beginners.",
    },
  ],
  skills: [
    "JavaScript",
    "React",
    "Node.js",
    "Firebase",
    "HTML & CSS",
    "Python",
    "Git & GitHub",
    "Tailwind CSS",
    "MySQL",
    "Problem Solving",
    "Teamwork",
    "Fast Learner",
  ],
  projects: [
    {
      name: "Class Routine App",
      role: "Solo project",
      link: "github.com/fahim-sample/routine-app",
      description:
        "A web app that shows the class routine; used by 300 students.",
    },
    {
      name: "Library Book Finder",
      role: "Team of 3",
      link: "github.com/fahim-sample/library-finder",
      description:
        "Search and reserve books from the university library.",
    },
    {
      name: "Expense Splitter",
      role: "Solo project",
      link: "github.com/fahim-sample/expense-splitter",
      description:
        "Split mess bills fairly among roommates.",
    },
    {
      name: "Portfolio Website",
      role: "Solo project",
      link: "github.com/fahim-sample/portfolio",
      description:
        "My own portfolio with projects and skills.",
    },
    {
      name: "Quiz App",
      role: "Solo project",
      link: "github.com/fahim-sample/quiz-app",
      description:
        "A quiz app with timer and score for CSE students.",
    },
  ],
  certifications: [
    "Web Development — Programming Hero, 2023",
    "JavaScript Algorithms — freeCodeCamp, 2023",
    "Firebase Basics — Google, 2024",
  ],
  languages: [
    { name: "Bangla", level: "Native" },
    { name: "English", level: "Fluent" },
  ],
  references: [{ name: "Available on request", relation: "", contact: "" }],
};

export const SAMPLE_CV_AGRICULTURE = {
  personal: {
    fullName: "MEHEDI HASAN",
    jobTitle: "Agriculture Graduate & Research Assistant",
    email: "mehedi.sample@example.com",
    phone: "01XXX-XXXXXX",
    address: "Mymensingh, Bangladesh",
    linkedin: "linkedin.com/in/mehedi-hasan-sample",
    github: "",
    website: "",
    photo: "",
  },
  summary:
    "Agriculture graduate with research experience in rice varieties, soil health and crop trials. Skilled in field experiments, data recording and report writing. Known for careful fieldwork and honest data. Looking for a research or field role where I can help farmers grow more with better methods.",
  education: [
    {
      school: "Bangladesh Agricultural University",
      degree: "MSc",
      field: "Agronomy",
      startYear: "2022",
      endYear: "2023",
      result: "CGPA 3.65 / 4.00",
    },
    {
      school: "Bangladesh Agricultural University",
      degree: "BSc",
      field: "Agriculture",
      startYear: "2017",
      endYear: "2021",
      result: "CGPA 3.58 / 4.00",
    },
    {
      school: "Mymensingh Zilla School",
      degree: "HSC",
      field: "Science",
      startYear: "",
      endYear: "2016",
      result: "GPA 4.90 / 5.00",
    },
  ],
  experience: [
    {
      company: "Bangladesh Rice Research Institute (BRRI)",
      role: "Research Assistant",
      startDate: "January 2023",
      endDate: "Present",
      current: true,
      points:
        "Running field trials on 5 rice varieties in Gazipur.\nRecording growth data and writing monthly trial reports.",
    },
    {
      company: "Department of Agricultural Extension",
      role: "Field Officer (Intern)",
      startDate: "June 2022",
      endDate: "December 2022",
      current: false,
      points:
        "Visited 100+ farmers and taught them seed treatment methods.\nHelped distribute leaflets on pest control.",
    },
    {
      company: "BAU Agronomy Department",
      role: "Research Volunteer",
      startDate: "January 2021",
      endDate: "May 2021",
      current: false,
      points:
        "Helped with a soil fertility survey of 50 fields.\nRecorded soil samples and entered the data in Excel.",
    },
  ],
  skills: [
    "Field Trials",
    "Soil Testing",
    "Crop Management",
    "Data Recording",
    "MS Excel",
    "Report Writing",
    "Seed Treatment",
    "Pest Identification",
    "Farmer Training",
    "Survey Methods",
    "Teamwork",
    "Attention to Detail",
  ],
  projects: [
    {
      name: "Rice Variety Trial",
      role: "Research Assistant",
      link: "",
      description:
        "Compared 5 rice varieties for yield in Gazipur fields.",
    },
    {
      name: "Soil Health Survey",
      role: "Team member",
      link: "",
      description:
        "Tested soil from 50 fields and mapped nutrient levels.",
    },
    {
      name: "Seed Treatment Guide",
      role: "Writer",
      link: "",
      description:
        "A simple Bangla guide for farmers on treating seeds before sowing.",
    },
    {
      name: "Compost Demo Plot",
      role: "Organiser",
      link: "",
      description:
        "Set up a demo compost plot used to train 200 farmers.",
    },
  ],
  certifications: [
    "Research Methodology — BAU, 2022",
    "Soil Testing Training — SRDI, 2023",
    "Good Agricultural Practices — FAO, 2023",
    "Data Analysis with Excel — BAU, 2022",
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

// ---- Fictional sample Resumes (one per Resume template, except
// Resume Modern which keeps Roni's condensed 1-page resume).
// Short by design: every Resume must fit on exactly 1 page. ----
export const SAMPLE_RES_MARKETER = {
  personal: {
    fullName: "FARHANA AKTER",
    jobTitle: "Digital Marketer",
    email: "farhana.sample@example.com",
    phone: "01XXX-XXXXXX",
    address: "Dhaka, Bangladesh",
    linkedin: "linkedin.com/in/farhana-akter-sample",
    github: "",
    website: "",
    photo: "",
  },
  summary:
    "Digital marketer with 3 years of experience in Facebook ads, SEO and content. Grew a clothing brand's sales by 40% in 6 months.",
  education: [
    {
      school: "University of Dhaka",
      degree: "BBA",
      field: "Marketing",
      startYear: "2017",
      endYear: "2020",
      result: "CGPA 3.55 / 4.00",
    },
  ],
  experience: [
    {
      company: "Chaldal",
      role: "Digital Marketing Executive",
      startDate: "March 2022",
      endDate: "Present",
      current: true,
      points: "Running Facebook ads with a 5 lakh taka monthly budget.",
    },
    {
      company: "Brain Station 23",
      role: "SEO Executive",
      startDate: "January 2021",
      endDate: "February 2022",
      current: false,
      points: "Improved 20 pages to Google's first page.",
    },
  ],
  skills: ["Facebook Ads", "SEO", "Google Ads", "Content Writing", "Canva", "Analytics", "Email Marketing"],
  projects: [
    {
      name: "Eid Sale Campaign",
      role: "Lead marketer",
      link: "",
      description: "Facebook campaign that doubled Eid sales.",
    },
    {
      name: "SEO for a Blog",
      role: "SEO lead",
      link: "",
      description: "Took a blog from 1,000 to 15,000 monthly visits.",
    },
    {
      name: "Email Newsletter",
      role: "Writer",
      link: "",
      description: "Weekly newsletter with a 30% open rate.",
    },
  ],
  certifications: [],
  languages: [],
  references: [],
};

export const SAMPLE_RES_ANALYST = {
  personal: {
    fullName: "RASHED KHAN",
    jobTitle: "Data Analyst",
    email: "rashed.sample@example.com",
    phone: "01XXX-XXXXXX",
    address: "Dhaka, Bangladesh",
    linkedin: "linkedin.com/in/rashed-khan-sample",
    github: "",
    website: "",
    photo: "",
  },
  summary:
    "Data analyst with 3 years of experience turning sales data into clear reports. Built dashboards used by 50+ managers every week.",
  education: [
    {
      school: "University of Dhaka",
      degree: "BSc",
      field: "Statistics",
      startYear: "2018",
      endYear: "2021",
      result: "CGPA 3.60 / 4.00",
    },
  ],
  experience: [
    {
      company: "bKash",
      role: "Data Analyst",
      startDate: "February 2022",
      endDate: "Present",
      current: true,
      points: "Building weekly sales dashboards in Power BI.",
    },
    {
      company: "Robi Axiata",
      role: "Junior Analyst",
      startDate: "July 2021",
      endDate: "January 2022",
      current: false,
      points: "Cleaned and checked customer data for reports.",
    },
  ],
  skills: ["Power BI", "Excel", "SQL", "Python", "Statistics", "Data Cleaning", "Reporting"],
  projects: [
    {
      name: "Sales Dashboard",
      role: "Analyst",
      link: "",
      description: "Power BI dashboard for 50+ managers.",
    },
    {
      name: "Customer Churn Report",
      role: "Analyst",
      link: "",
      description: "Found why 5% of customers were leaving.",
    },
    {
      name: "Monthly KPI Tracker",
      role: "Creator",
      link: "",
      description: "Automated KPI tracking in Excel.",
    },
  ],
  certifications: [],
  languages: [],
  references: [],
};

export const SAMPLE_RES_UX = {
  personal: {
    fullName: "PRIYA DAS",
    jobTitle: "UI/UX Designer",
    email: "priya.sample@example.com",
    phone: "01XXX-XXXXXX",
    address: "Dhaka, Bangladesh",
    linkedin: "linkedin.com/in/priya-das-sample",
    github: "",
    website: "",
    photo: "",
  },
  summary:
    "UI/UX designer with 3 years of experience designing apps people enjoy using. Designed 10+ mobile apps, including a food delivery app with 50,000 downloads.",
  education: [
    {
      school: "University of Dhaka",
      degree: "BFA",
      field: "Graphic Design",
      startYear: "2017",
      endYear: "2021",
      result: "CGPA 3.50 / 4.00",
    },
  ],
  experience: [
    {
      company: "Pathao",
      role: "UI/UX Designer",
      startDate: "April 2022",
      endDate: "Present",
      current: true,
      points: "Designing the food delivery app screens in Figma.",
    },
    {
      company: "ShopUp",
      role: "Junior Designer",
      startDate: "August 2021",
      endDate: "March 2022",
      current: false,
      points: "Designed web pages for small shop owners.",
    },
  ],
  skills: ["Figma", "UI Design", "UX Research", "Prototyping", "User Testing", "Wireframing", "Adobe XD"],
  projects: [
    {
      name: "Food Delivery App",
      role: "Lead designer",
      link: "",
      description: "Redesigned the app; orders rose by 25%.",
    },
    {
      name: "Shop Owner Dashboard",
      role: "Designer",
      link: "",
      description: "A simple dashboard for 1,000+ shops.",
    },
    {
      name: "Design System",
      role: "Creator",
      link: "",
      description: "Built a design system with 100+ components.",
    },
  ],
  certifications: [],
  languages: [],
  references: [],
};

export const SAMPLE_RES_ELECTRICAL = {
  personal: {
    fullName: "IMRAN CHOWDHURY",
    jobTitle: "Electrical Engineer",
    email: "imran.sample@example.com",
    phone: "01XXX-XXXXXX",
    address: "Dhaka, Bangladesh",
    linkedin: "linkedin.com/in/imran-chowdhury-sample",
    github: "",
    website: "",
    photo: "",
  },
  summary:
    "Electrical engineer with 4 years of experience in factory maintenance and power systems. Cut machine downtime by 30% at a garments factory.",
  education: [
    {
      school: "BUET — Bangladesh University of Engineering and Technology",
      degree: "BSc",
      field: "Electrical and Electronic Engineering",
      startYear: "2016",
      endYear: "2020",
      result: "CGPA 3.45 / 4.00",
    },
  ],
  experience: [
    {
      company: "Square Textiles",
      role: "Maintenance Engineer",
      startDate: "January 2021",
      endDate: "Present",
      current: true,
      points: "Keeping 200+ machines running with planned maintenance.",
    },
    {
      company: "DESCO",
      role: "Junior Engineer",
      startDate: "August 2020",
      endDate: "December 2020",
      current: false,
      points: "Checked substations and prepared load reports.",
    },
  ],
  skills: ["PLC", "AutoCAD", "Maintenance", "Power Systems", "Safety", "Troubleshooting", "MS Excel"],
  projects: [
    {
      name: "Downtime Tracker",
      role: "Creator",
      link: "",
      description: "A tracker that cut downtime by 30%.",
    },
    {
      name: "Solar Panel Plan",
      role: "Designer",
      link: "",
      description: "Designed a 50 kW rooftop solar plan.",
    },
    {
      name: "Safety Audit",
      role: "Auditor",
      link: "",
      description: "Audited 5 factory floors for electrical safety.",
    },
  ],
  certifications: [],
  languages: [],
  references: [],
};

export const SAMPLE_RES_WRITER = {
  personal: {
    fullName: "LAMIYA SULTANA",
    jobTitle: "Content Writer",
    email: "lamiya.sample@example.com",
    phone: "01XXX-XXXXXX",
    address: "Dhaka, Bangladesh",
    linkedin: "linkedin.com/in/lamiya-sultana-sample",
    github: "",
    website: "",
    photo: "",
  },
  summary:
    "Content writer with 3 years of experience writing blogs, product pages and scripts. Wrote 200+ articles, including 50 that rank on Google's first page.",
  education: [
    {
      school: "University of Dhaka",
      degree: "BA",
      field: "English",
      startYear: "2016",
      endYear: "2020",
      result: "CGPA 3.65 / 4.00",
    },
  ],
  experience: [
    {
      company: "10 Minute School",
      role: "Content Writer",
      startDate: "February 2022",
      endDate: "Present",
      current: true,
      points: "Writing lesson scripts and blog posts for students.",
    },
    {
      company: "Prothom Alo Digital",
      role: "Junior Writer",
      startDate: "March 2021",
      endDate: "January 2022",
      current: false,
      points: "Wrote daily tech and lifestyle articles.",
    },
  ],
  skills: ["Blog Writing", "SEO Writing", "Copywriting", "Research", "Editing", "Storytelling", "WordPress"],
  projects: [
    {
      name: "Study Tips Blog",
      role: "Writer",
      link: "",
      description: "A blog series read by 100,000 students.",
    },
    {
      name: "Product Descriptions",
      role: "Writer",
      link: "",
      description: "Wrote 300 product descriptions for an online shop.",
    },
    {
      name: "YouTube Scripts",
      role: "Scriptwriter",
      link: "",
      description: "Scripts for 20 educational videos.",
    },
  ],
  certifications: [],
  languages: [],
  references: [],
};

export const SAMPLE_RES_MECHANICAL = {
  personal: {
    fullName: "SAKIB RAHMAN",
    jobTitle: "Mechanical Engineer",
    email: "sakib.sample@example.com",
    phone: "01XXX-XXXXXX",
    address: "Dhaka, Bangladesh",
    linkedin: "linkedin.com/in/sakib-rahman-sample",
    github: "",
    website: "",
    photo: "",
  },
  summary:
    "Mechanical engineer with 3 years of experience in machine design and factory automation. Designed a conveyor system that raised output by 20%.",
  education: [
    {
      school: "BUET — Bangladesh University of Engineering and Technology",
      degree: "BSc",
      field: "Mechanical Engineering",
      startYear: "2017",
      endYear: "2021",
      result: "CGPA 3.50 / 4.00",
    },
  ],
  experience: [
    {
      company: "Walton",
      role: "Mechanical Engineer",
      startDate: "February 2022",
      endDate: "Present",
      current: true,
      points: "Designing parts for air conditioners in SolidWorks.",
    },
    {
      company: "Pran-RFL",
      role: "Junior Engineer",
      startDate: "August 2021",
      endDate: "January 2022",
      current: false,
      points: "Maintained packaging machines on the factory floor.",
    },
  ],
  skills: ["SolidWorks", "AutoCAD", "Machine Design", "Maintenance", "Thermodynamics", "Quality Control", "MS Excel"],
  projects: [
    {
      name: "Conveyor System",
      role: "Designer",
      link: "",
      description: "Designed a conveyor that raised output by 20%.",
    },
    {
      name: "Cooling Fan Redesign",
      role: "Designer",
      link: "",
      description: "Redesigned a fan blade, cutting noise by 15%.",
    },
    {
      name: "Spare Parts List",
      role: "Creator",
      link: "",
      description: "Built a digital spare parts list for 500 items.",
    },
  ],
  certifications: [],
  languages: [],
  references: [],
};

export const SAMPLE_RES_PHARMACIST = {
  personal: {
    fullName: "NABILA RAHMAN",
    jobTitle: "Pharmacist",
    email: "nabila.sample@example.com",
    phone: "01XXX-XXXXXX",
    address: "Dhaka, Bangladesh",
    linkedin: "linkedin.com/in/nabila-rahman-sample",
    github: "",
    website: "",
    photo: "",
  },
  summary:
    "Pharmacist with 3 years of experience in hospital pharmacy and patient counselling. Checked 200+ prescriptions a day and taught patients how to take their medicines safely.",
  education: [
    {
      school: "University of Dhaka",
      degree: "BPharm",
      field: "Pharmacy",
      startYear: "2017",
      endYear: "2021",
      result: "CGPA 3.70 / 4.00",
    },
  ],
  experience: [
    {
      company: "Evercare Hospital Dhaka",
      role: "Pharmacist",
      startDate: "March 2022",
      endDate: "Present",
      current: true,
      points: "Checking prescriptions and counselling patients.",
    },
    {
      company: "Square Pharmaceuticals",
      role: "Junior Pharmacist",
      startDate: "August 2021",
      endDate: "February 2022",
      current: false,
      points: "Worked in quality control of tablet production.",
    },
  ],
  skills: ["Dispensing", "Patient Counselling", "Drug Safety", "Inventory", "Prescription Review", "Pharmacology", "Record Keeping"],
  projects: [
    {
      name: "Medicine Safety Leaflet",
      role: "Writer",
      link: "",
      description: "A Bangla leaflet on safe medicine use.",
    },
    {
      name: "Expiry Alert System",
      role: "Creator",
      link: "",
      description: "A register that flags medicines near expiry.",
    },
    {
      name: "Patient Counselling Guide",
      role: "Writer",
      link: "",
      description: "A guide for new pharmacists on counselling.",
    },
  ],
  certifications: [],
  languages: [],
  references: [],
};

export const SAMPLE_RES_FRESHER_BBA = {
  personal: {
    fullName: "HASAN MAHMUD",
    jobTitle: "BBA Student",
    email: "hasan.sample@example.com",
    phone: "01XXX-XXXXXX",
    address: "Dhaka, Bangladesh",
    linkedin: "linkedin.com/in/hasan-mahmud-sample",
    github: "",
    website: "",
    photo: "",
  },
  summary:
    "Final-year BBA student with strong skills in marketing and a love for organising events. Led the business club and ran 5 events for 500+ students. Looking for my first job where I can learn fast and grow.",
  education: [
    {
      school: "North South University",
      degree: "BBA",
      field: "Marketing",
      startYear: "2022",
      endYear: "Present",
      result: "CGPA 3.75 / 4.00",
    },
  ],
  experience: [
    {
      company: "NSU Business Club",
      role: "President",
      startDate: "January 2024",
      endDate: "Present",
      current: true,
      points: "Leading 50 members and running 5 events.",
    },
    {
      company: "NSU Career Fair",
      role: "Volunteer Organiser",
      startDate: "March 2023",
      endDate: "April 2023",
      current: false,
      points: "Helped organise a fair with 30 companies.",
    },
  ],
  skills: ["Marketing", "Event Planning", "Leadership", "MS Excel", "PowerPoint", "Teamwork", "Communication"],
  projects: [
    {
      name: "Business Case Competition",
      role: "Team lead",
      link: "",
      description: "Won 2nd prize in a national case competition.",
    },
    {
      name: "Club Newsletter",
      role: "Editor",
      link: "",
      description: "A monthly newsletter for 500 students.",
    },
    {
      name: "Marketing Plan — Startup",
      role: "Writer",
      link: "",
      description: "Wrote a marketing plan for a student startup.",
    },
  ],
  certifications: [],
  languages: [],
  references: [],
};

export const SAMPLE_RES_NGO = {
  personal: {
    fullName: "KARIM UDDIN",
    jobTitle: "Field Officer, NGO",
    email: "karim.sample@example.com",
    phone: "01XXX-XXXXXX",
    address: "Dhaka, Bangladesh",
    linkedin: "linkedin.com/in/karim-uddin-sample",
    github: "",
    website: "",
    photo: "",
  },
  summary:
    "Field officer with 3 years of experience in microfinance and community work. Managed 500+ group members and kept loan recovery above 98%.",
  education: [
    {
      school: "University of Dhaka",
      degree: "BSS",
      field: "Sociology",
      startYear: "2016",
      endYear: "2020",
      result: "CGPA 3.45 / 4.00",
    },
  ],
  experience: [
    {
      company: "BRAC",
      role: "Field Officer",
      startDate: "February 2021",
      endDate: "Present",
      current: true,
      points: "Managing 25 microfinance groups with 500 members.",
    },
    {
      company: "ASA",
      role: "Field Assistant",
      startDate: "July 2020",
      endDate: "January 2021",
      current: false,
      points: "Collected weekly instalments and kept group records.",
    },
  ],
  skills: ["Community Work", "Microfinance", "Record Keeping", "Communication", "Loan Recovery", "Group Training", "MS Excel"],
  projects: [
    {
      name: "Group Savings Drive",
      role: "Organiser",
      link: "",
      description: "Helped 100 women start savings accounts.",
    },
    {
      name: "Health Awareness Camp",
      role: "Organiser",
      link: "",
      description: "Ran a camp for 300 villagers on clean water.",
    },
    {
      name: "Loan Recovery Plan",
      role: "Creator",
      link: "",
      description: "A plan that lifted recovery from 92% to 98%.",
    },
  ],
  certifications: [],
  languages: [],
  references: [],
};

// One sample person per template — Roni stays on Classic Green
// (CV) and Resume Modern (Resume); the other 18 are fictional.
export const SAMPLES_BY_TEMPLATE = {
  "cv-classic-green": RONI_CV_DATA,
  "cv-modern-blue": SAMPLE_CV_NURSE,
  "cv-bold-navy": SAMPLE_CV_BANKER,
  "cv-elegant-serif": SAMPLE_CV_TEACHER,
  "cv-minimal-slate": SAMPLE_CV_ACCOUNTANT,
  "cv-creative-purple": SAMPLE_CV_DESIGNER,
  "cv-teal-professional": SAMPLE_CV_CIVIL,
  "cv-crimson-formal": SAMPLE_CV_HR,
  "cv-sky-fresh": SAMPLE_CV_FRESHER_CSE,
  "cv-forest-academic": SAMPLE_CV_AGRICULTURE,
  "res-modern-blue": RONI_RESUME_DATA,
  "res-classic-navy": SAMPLE_RES_MARKETER,
  "res-bold-ink": SAMPLE_RES_ANALYST,
  "res-elegant-teal": SAMPLE_RES_UX,
  "res-minimal-grey": SAMPLE_RES_ELECTRICAL,
  "res-creative-pink": SAMPLE_RES_WRITER,
  "res-indigo-clean": SAMPLE_RES_MECHANICAL,
  "res-amber-warm": SAMPLE_RES_PHARMACIST,
  "res-emerald-fresh": SAMPLE_RES_FRESHER_BBA,
  "res-slate-pro": SAMPLE_RES_NGO,
};

// Every sample content, for the "is this still an example?" check in
// the builder — switching templates loads the new template's example
// only while the form still holds an example, never a user's own words.
export const ALL_SAMPLES = [...new Set(Object.values(SAMPLES_BY_TEMPLATE))];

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
