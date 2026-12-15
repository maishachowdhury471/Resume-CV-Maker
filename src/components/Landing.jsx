import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowRight, ArrowDown, BadgeCheck, Lock, LockOpen, Palette, Sparkles,
  FileText, PenLine, Smartphone, Save, CircleCheck, SquareCheck, Plus,
} from "lucide-react";
import { TEMPLATES, TIPS, CHECKLIST, QUIZ_QUESTIONS } from "../data";
import { isFreeTemplate } from "../pro";
import TemplateMini from "./TemplateMini";
import AdSlot from "./AdSlot";

// Home page, divided into full sections like the reference landing page:
// a big dark-green hero with huge bold type, then one clear section after
// another — benefits, quiz, CV vs Resume, templates, how it works, tips,
// FAQ, checklist, Pro banner and a dark-green closing band. All the
// content, links and features that were here before are kept; only the
// layout, section division and colours changed.
const FAQ = [
  {
    q: "Is it really free?",
    a: "Yes. 4 templates are free and fully editable, and you can try the builder and download your PDF without paying anything. Pro (৳199/month) unlocks all 20 templates and all 20 colours.",
  },
  {
    q: "How do I make a CV for a job in Bangladesh?",
    a: "Pick a free template, fill in 8 simple steps with your education, skills and experience, then sign in with Google to download the PDF. For government jobs in Bangladesh, use a CV (2 to 4 pages). For company jobs and internships, use a 1-page Resume.",
  },
  {
    q: "CV or Resume — which one do I need?",
    a: "Use a Resume for your first job, internships and company jobs — it is exactly 1 page. Use a CV for government jobs, teaching or research — it is 2 to 4 pages. Not sure? Take the helper above.",
  },
  {
    q: "What is the best CV format for a fresher in Bangladesh?",
    a: "Keep it simple and honest: your name and contact details at the top, a short career objective, your education, skills, and any projects or internships. A Resume for company jobs is exactly 1 page; a CV for government jobs is 2 to 4 pages. Every template here already follows this format — you just fill in your details.",
  },
  {
    q: "Do I need to sign in?",
    a: "No. You can try the builder without an account. Sign in with Google when you want to download your PDF or save your CVs in your own dashboard.",
  },
  {
    q: "How do I download the PDF?",
    a: "Sign in with Google (free), then one click downloads a clean PDF named after you — ready to send to any employer. A Resume must fit on 1 page and a CV on 2 to 4 pages.",
  },
  {
    q: "What does Pro unlock?",
    a: "Pro (৳199/month) unlocks all 20 templates and all 20 colours for 1 month. Pay online — your plan activates automatically after payment.",
  },
];

const BENEFITS = [
  { icon: BadgeCheck, title: "100% Free to try", text: "Try the builder and the 4 free templates without paying anything." },
  { icon: LockOpen, title: "No login needed to try", text: "Start building right away. Sign in with Google only when you want to save." },
  { icon: Palette, title: "4 free templates", text: "4 templates are free and fully editable. Pick a design you like." },
  { icon: Sparkles, title: "Pro unlocks all 20", text: "Pro (৳199/month) unlocks all 20 templates and all 20 colours." },
  { icon: FileText, title: "PDF download", text: "One click downloads a clean PDF named after you." },
  { icon: Smartphone, title: "Works on phone & computer", text: "Build your CV on your phone or your computer — it works on both." },
];

export default function Landing({ user }) {
  const navigate = useNavigate();
  const [qIndex, setQIndex] = useState(0);
  const [scores, setScores] = useState({ cv: 0, resume: 0 });
  const [result, setResult] = useState(null);
  const [faqOpen, setFaqOpen] = useState(0);

  const answer = (opt) => {
    const next = { cv: scores.cv + opt.cv, resume: scores.resume + opt.resume };
    setScores(next);
    if (qIndex + 1 < QUIZ_QUESTIONS.length) {
      setQIndex(qIndex + 1);
    } else {
      const pick = next.cv >= next.resume ? "CV" : "Resume";
      const tpl = pick === "CV" ? "cv-classic-green" : "res-modern-blue";
      setResult({ pick, tpl });
    }
  };

  const restartQuiz = () => { setQIndex(0); setScores({ cv: 0, resume: 0 }); setResult(null); };

  const tilt = (e) => {
    const card = e.currentTarget;
    const r = card.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    card.style.transform = `perspective(800px) rotateY(${x * 7}deg) rotateX(${-y * 7}deg) translateY(-4px)`;
  };
  const untilt = (e) => { e.currentTarget.style.transform = ""; };

  return (
    <div className="landing">
      {/* Ad slot at the very top of the home page, above the hero (Maisha, 2026-12-02) */}
      <AdSlot placement="home-top" />
      {/* (a) Hero — dark green panel, huge bold type, like the reference */}
      <div className="container ld-hero-wrap fade-up">
        <section className="ld-hero">
          <p className="ld-eyebrow">CV &amp; Resume Maker — for students &amp; freshers in Bangladesh</p>
          <h1>
            Make a <span className="ld-highlight">professional CV or resume</span> online
            <br />in minutes — free, forever.
          </h1>
          <p className="ld-hero-sub">
            Built for university students and freshers in Bangladesh who have never made a CV before.
            Answer a few questions, fill in 8 simple steps, and download a beautiful PDF.
            4 templates are free — Pro (৳199/month) unlocks all 20.
          </p>
          <div className="hero-cta ld-hero-cta">
            <button className="ld-btn ld-btn-primary" onClick={() => navigate("/builder?sample=1")}>Start with a sample <ArrowRight size={18} className="icon-inline" /></button>
            <button className="ld-btn ld-btn-ghost" onClick={() => navigate("/builder")}>Start from scratch</button>
          </div>
          <div className="ld-stats">
            <div className="ld-stat"><strong>20</strong><span>templates</span></div>
            <div className="ld-stat"><strong>4</strong><span>free templates</span></div>
            <div className="ld-stat"><strong>8</strong><span>simple steps</span></div>
          </div>
          <div className="badges ld-badges">
            <span className="badge">100% Free to try</span>
            <span className="badge">No login needed to try</span>
            <span className="badge">4 free templates</span>
            <span className="badge">Pro unlocks all 20</span>
            <span className="badge">PDF download</span>
            <span className="badge">Works on phone &amp; computer</span>
          </div>
          <a className="ld-scroll" href="#why" aria-label="Scroll down to see more"><ArrowDown size={20} /></a>
        </section>
      </div>

      {/* (b) Benefits — why use it */}
      <section className="ld-band ld-band--cream" id="why">
        <div className="section container">
          <h2>Why use it?</h2>
          <p className="sub">Everything a student or fresher in Bangladesh needs to make a first CV — nothing confusing.</p>
          <div className="ld-benefits">
            {BENEFITS.map((b) => (
              <div className="card ld-benefit" key={b.title}>
                <div className="num"><b.icon size={30} /></div>
                <h3>{b.title}</h3>
                <p>{b.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* (c) Quiz — which one do YOU need? */}
      <section className="ld-band" id="helper">
        <div className="section container">
          <h2>Which one do YOU need?</h2>
          <p className="sub">Answer 3 quick questions and we will recommend a CV or a Resume — and pick the right template for you.</p>
          <div className="card quiz fade-up">
            {result ? (
              <div className="quiz-result">
                <div style={{ color: "var(--accent)", lineHeight: 1 }}>{result.pick === "CV" ? <FileText size={38} /> : <PenLine size={38} />}</div>
                <h3>You need a {result.pick}!</h3>
                <p style={{ color: "var(--muted)", lineHeight: 1.6 }}>
                  {result.pick === "CV"
                    ? "A CV shows your full story — education, skills, projects and everything you have done. It is the right choice for government jobs, teaching and academic roles. A CV is 2 to 4 pages."
                    : "A Resume is short and sharp — exactly one page that shows only what matters for this job. It is the right choice for your first job, internships and company jobs."}
                </p>
                <button className="ld-btn ld-btn-green" onClick={() => navigate(`/builder?type=${result.pick}&template=${result.tpl}`)}>
                  Build my {result.pick} with the matching template <ArrowRight size={18} className="icon-inline" />
                </button>
                <div style={{ marginTop: "0.8rem" }}>
                  <button className="btn ghost small" onClick={restartQuiz}>Answer again</button>
                </div>
              </div>
            ) : (
              <div>
                <p style={{ fontWeight: 700 }}>Question {qIndex + 1} of {QUIZ_QUESTIONS.length}</p>
                <h3>{QUIZ_QUESTIONS[qIndex].q}</h3>
                {QUIZ_QUESTIONS[qIndex].options.map((o, i) => (
                  <button key={i} className="opt" onClick={() => answer(o)}>{o.label}</button>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* (d) CV vs Resume comparison */}
      <section className="ld-band ld-band--cream" id="difference">
        <div className="section container">
          <h2>CV vs Resume — what is the difference?</h2>
          <p className="sub">They look similar, but they are used for different jobs. Here is the simple version.</p>
          <div className="compare">
            <div className="cv-col">
              <h3><FileText size={20} className="icon-inline" /> CV — Curriculum Vitae</h3>
              <ul>
                <li>Long and detailed — 2 to 4 pages</li>
                <li>Shows everything: all education, jobs, research, awards</li>
                <li>Best for: government jobs, teaching, research, jobs abroad</li>
                <li>Grows with your career — you keep adding to it</li>
              </ul>
            </div>
            <div className="res-col">
              <h3><PenLine size={20} className="icon-inline" /> Resume</h3>
              <ul>
                <li>Short and focused — exactly 1 page</li>
                <li>Shows only what matters for this one job</li>
                <li>Best for: your first job, internships, company jobs</li>
                <li>Changes for every job you apply to</li>
              </ul>
            </div>
          </div>
          <p className="sub ld-rule">
            <strong>Simple rule:</strong> applying for your first job or a company job? Use a Resume.
            Applying for a government job, teaching or research? Use a CV. A Resume is exactly 1 page.
            A CV is 2 to 4 pages. Not sure? Take the helper above.
          </p>
        </div>
      </section>

      {/* (e) The 20 templates */}
      <section className="ld-band" id="templates">
        <div className="section container">
          <h2>20 CV &amp; resume templates — 4 free, 16 Pro</h2>
          <p className="sub">4 templates are free and fully editable. Pro (৳199/month) unlocks all 20. Pick a design — the example content loads in, and you edit every word to make it yours. Every template has its own example person — a nurse, a teacher, a banker, a designer, an engineer, a fresher and more — so you can see how a real CV looks for that kind of job.</p>
          <div className="ld-pills">
            <a className="ld-pill ld-pill--active" href="#templates">All templates</a>
            <a className="ld-pill" href="#tpl-cv">CV Templates</a>
            <a className="ld-pill" href="#tpl-resume">Resume Templates</a>
          </div>
          {["CV", "Resume"].map((kind) => (
            <div key={kind} id={kind === "CV" ? "tpl-cv" : "tpl-resume"}>
              <h3 className="tpl-group-title" style={{ textAlign: "center" }}>
                {kind} Templates (10) <span className="free-badge">2 FREE</span> <span className="pro-badge">8 PRO</span>
              </h3>
              <div className="tpl-grid">
                {TEMPLATES.filter((t) => t.kind === kind).map((t) => (
                  <div key={t.id} className={`tpl-card ${isFreeTemplate(t.id) ? "" : "locked"}`} onMouseMove={tilt} onMouseLeave={untilt} onClick={() => navigate(`/builder?template=${t.id}&type=${t.kind}`)}>
                    <TemplateMini t={t} locked={!isFreeTemplate(t.id)} />
                    <span className={`tpl-tag ${t.fresher ? "fresher" : ""}`}>{t.tag}</span>
                    {isFreeTemplate(t.id) ? (
                      <span className="free-badge">FREE</span>
                    ) : (
                      <span className="pro-badge"><Lock size={12} /> PRO</span>
                    )}
                    <h3>{t.name}</h3>
                    <p>{t.desc}</p>
                    <div className="swatches">
                      {t.colors.slice(0, 4).map((c) => (
                        <span key={c} className="swatch" style={{ background: c, cursor: "default" }} />
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Ads (Maisha, 2026-12-01): one superadmin ad banner below the
          templates section — the only ad on the home page. It renders
          nothing at all while no ad is active for this slot. */}
      <div className="container">
        <AdSlot placement="home" />
      </div>

      {/* How it works — kept exactly as before */}
      <section className="ld-band ld-band--cream">
        <div className="section container">
          <h2>How to make your CV online</h2>
          <p className="sub">From blank page to a ready PDF in 4 easy steps.</p>
          <div className="grid-3">
            <div className="card"><div className="num">1</div><h3>Pick a template</h3><p>Choose one of 4 free designs, or go Pro to unlock all 20 — and pick a colour you like. CV or Resume — your choice.</p></div>
            <div className="card"><div className="num">2</div><h3>Fill in 8 simple steps</h3><p>Every field has an example, so you always know what to write. Add education, skills and projects.</p></div>
            <div className="card"><div className="num">3</div><h3>Watch it grow live</h3><p>Your A4 preview updates as you type, with a CV Strength meter that tells you what is missing.</p></div>
            <div className="card"><div className="num">4</div><h3>Download the PDF</h3><p>One click downloads a clean PDF named after you — ready to send to any employer.</p></div>
            <div className="card"><div className="num"><Save size={28} /></div><h3>Save &amp; come back</h3><p>Sign in with Google and your CVs are saved in your own dashboard. Edit, duplicate or delete anytime.</p></div>
            <div className="card"><div className="num"><CircleCheck size={28} /></div><h3>Check before sending</h3><p>Use the pre-send checklist so no spelling mistake or missing phone number slips through.</p></div>
          </div>
        </div>
      </section>

      {/* (f) 6 mistakes that get CVs rejected */}
      <section className="ld-band" id="tips">
        <div className="section container">
          <h2>6 mistakes that get CVs rejected</h2>
          <p className="sub">Avoid these and your CV already stands out.</p>
          <div className="grid-2">
            {TIPS.map((t, i) => (
              <div className="card" key={i}>
                <h3>{i + 1}. {t.title}</h3>
                <p>{t.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* (g) FAQ — accordion, in the reference's style */}
      <section className="ld-band ld-band--cream" id="faq">
        <div className="section container">
          <h2>Questions? Answered.</h2>
          <p className="sub">The things students and freshers ask most — tap a question to see the answer.</p>
          <div className="ld-faq">
            {FAQ.map((f, i) => (
              <div className={`ld-faq-item ${faqOpen === i ? "open" : ""}`} key={i}>
                <button
                  className="ld-faq-q"
                  onClick={() => setFaqOpen(faqOpen === i ? -1 : i)}
                  aria-expanded={faqOpen === i}
                >
                  <span>{f.q}</span>
                  <span className="ld-faq-arrow" aria-hidden="true"><Plus size={18} /></span>
                </button>
                {faqOpen === i && <p className="ld-faq-a">{f.a}</p>}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Before you send — the checklist, kept exactly as before */}
      <section className="ld-band">
        <div className="section container">
          <h2>Before you send — the checklist</h2>
          <p className="sub">Run through this list every time you send your CV.</p>
          <div className="card" style={{ maxWidth: 640, margin: "0 auto" }}>
            {CHECKLIST.map((c, i) => (
              <p key={i} style={{ margin: "0.6rem 0" }}><SquareCheck size={18} color="var(--accent)" className="icon-inline" /> {c}</p>
            ))}
          </div>
          <div style={{ textAlign: "center", marginTop: "2rem" }}>
            <Link className="ld-btn ld-btn-green" to="/builder?sample=1">Try the sample CV now <ArrowRight size={18} className="icon-inline" /></Link>
            {!user && <p style={{ color: "var(--muted)", fontSize: "0.9rem" }}>No account needed to try. Sign in with Google only when you want to save.</p>}
          </div>
        </div>
      </section>

      {/* (h) Pro banner */}
      <section className="ld-band ld-band--cream">
        <div className="section container">
          <div className="card pro-banner ld-pro fade-up" style={{ textAlign: "center" }}>
            <h2 style={{ marginTop: 0 }}><Sparkles size={22} className="icon-inline" /> Go Pro — ৳199 / month</h2>
            <p className="sub" style={{ marginBottom: "1.2rem" }}>
              4 templates are free. Pro unlocks all 20 templates and all 20 colours for 1 month.
              Pay online — Pro activates automatically after payment.
            </p>
            <button className="btn bkash-btn" onClick={() => navigate("/pro")}>See Pro &amp; pay online <ArrowRight size={18} className="icon-inline" /></button>
          </div>
        </div>
      </section>

      {/* Closing band — dark green, like the reference's "Join the community!" */}
      <div className="container ld-cta-wrap">
        <section className="ld-cta">
          <h2>Ready to build your CV?</h2>
          <p>Pick a template, fill in 8 simple steps, and download your PDF — free to try.</p>
          <div className="hero-cta ld-hero-cta">
            <button className="ld-btn ld-btn-primary" onClick={() => navigate("/builder?sample=1")}>Start with a sample <ArrowRight size={18} className="icon-inline" /></button>
            <button className="ld-btn ld-btn-ghost" onClick={() => navigate("/builder")}>Start from scratch</button>
          </div>
        </section>
      </div>
    </div>
  );
}
