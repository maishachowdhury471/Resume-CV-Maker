// Templates, sample data, tips and checklist — all in English.

export const TEMPLATES = [
  {
    id: "fresh-modern",
    name: "Fresh Modern",
    tag: "FRESHER",
    fresher: true,
    desc: "Clean and bright. Education, skills and projects come first — perfect when you have little or no work experience.",
    colors: ["#2563eb", "#0ea5e9", "#7c3aed", "#059669", "#db2777", "#ea580c"],
    accent: "#2563eb",
    layout: "modern",
  },
  {
    id: "fresh-classic",
    name: "Fresh Classic",
    tag: "FRESHER",
    fresher: true,
    desc: "Simple, calm and easy to read. Built for fresh graduates applying to their very first job.",
    colors: ["#1e3a5f", "#334155", "#065f46", "#7c2d12", "#4c1d95", "#0f766e"],
    accent: "#1e3a5f",
    layout: "classic",
  },
  {
    id: "pro-bold",
    name: "Pro Bold",
    tag: "PROFESSIONAL",
    fresher: false,
    desc: "Strong headings and a bold sidebar. For people with work experience who want to stand out.",
    colors: ["#111827", "#1d4ed8", "#b45309", "#be123c", "#0f766e", "#6d28d9"],
    accent: "#111827",
    layout: "sidebar",
  },
  {
    id: "pro-elegant",
    name: "Pro Elegant",
    tag: "PROFESSIONAL",
    fresher: false,
    desc: "Elegant serif headings with generous space. A premium look for corporate and office roles.",
    colors: ["#78350f", "#1e293b", "#134e4a", "#581c87", "#7f1d1d", "#1e40af"],
    accent: "#78350f",
    layout: "elegant",
  },
  {
    id: "pro-minimal",
    name: "Pro Minimal",
    tag: "PROFESSIONAL",
    fresher: false,
    desc: "Less is more. Thin lines, lots of white space, and your achievements doing the talking.",
    colors: ["#0f172a", "#475569", "#0369a1", "#15803d", "#9d174d", "#92400e"],
    accent: "#0f172a",
    layout: "minimal",
  },
  {
    id: "pro-creative",
    name: "Pro Creative",
    tag: "PROFESSIONAL",
    fresher: false,
    desc: "Colourful and confident. For designers, developers and creative roles where personality helps.",
    colors: ["#7c3aed", "#db2777", "#ea580c", "#0891b2", "#16a34a", "#2563eb"],
    accent: "#7c3aed",
    layout: "creative",
  },
];

export const emptyData = () => ({
  personal: {
    fullName: "",
    jobTitle: "",
    email: "",
    phone: "",
    address: "",
    linkedin: "",
    website: "",
    photo: "",
  },
  summary: "",
  education: [{ school: "", degree: "", field: "", startYear: "", endYear: "", result: "" }],
  experience: [{ company: "", role: "", startDate: "", endDate: "", current: false, points: "" }],
  skills: [],
  projects: [{ name: "", role: "", link: "", description: "" }],
  languages: [{ name: "", level: "" }],
  references: [{ name: "", relation: "", contact: "" }],
});

export const SAMPLE_DATA = {
  personal: {
    fullName: "Ayesha Rahman",
    jobTitle: "Computer Science Graduate",
    email: "ayesha.rahman@example.com",
    phone: "+880 1712-345678",
    address: "Dhaka, Bangladesh",
    linkedin: "linkedin.com/in/ayesharahman",
    website: "ayesharahman.dev",
    photo: "",
  },
  summary:
    "Motivated Computer Science graduate with strong skills in web development and problem solving. Built several academic and personal projects using React and Node.js. Looking for a first job where I can learn fast, work hard and grow with the team.",
  education: [
    {
      school: "University of Dhaka",
      degree: "BSc",
      field: "Computer Science and Engineering",
      startYear: "2021",
      endYear: "2025",
      result: "CGPA 3.75 / 4.00",
    },
    {
      school: "Dhaka College",
      degree: "HSC",
      field: "Science",
      startYear: "2019",
      endYear: "2021",
      result: "GPA 5.00 / 5.00",
    },
  ],
  experience: [
    {
      company: "Campus Tech Club",
      role: "Web Development Volunteer",
      startDate: "Jan 2024",
      endDate: "Dec 2024",
      current: false,
      points: "Built the club website with React\nOrganised a coding workshop for 60 students",
    },
  ],
  skills: ["JavaScript", "React", "Node.js", "HTML & CSS", "Python", "Git & GitHub", "Communication", "Teamwork"],
  projects: [
    {
      name: "Student Result Manager",
      role: "Solo Project",
      link: "github.com/ayesha/result-manager",
      description: "A web app for teachers to record marks and generate report cards. Used React, Node.js and MongoDB.",
    },
    {
      name: "Daily Expense Tracker",
      role: "Team of 3",
      link: "github.com/ayesha/expense-tracker",
      description: "Mobile-friendly tracker with charts and monthly summaries. My part: frontend and charts.",
    },
  ],
  languages: [
    { name: "Bangla", level: "Native" },
    { name: "English", level: "Fluent" },
  ],
  references: [{ name: "Available on request", relation: "", contact: "" }],
};

export const TIPS = [
  {
    title: "One page is enough for freshers",
    text: "If you are a fresher, keep your CV to one page. Recruiters spend only a few seconds on the first look.",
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
  "My CV fits on one page (two at most)",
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
