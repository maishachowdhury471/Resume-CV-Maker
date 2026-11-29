import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { TEMPLATES, TIPS, CHECKLIST, QUIZ_QUESTIONS } from "../data";
import { isFreeTemplate } from "../pro";

function TemplateMini({ t }) {
  return (
    <div className="tpl-mini">
      <div className="bar" style={{ background: t.accent }} />
      <div className="lines">
        <i className="short" /><i /><i className="mid" /><i className="short" />
      </div>
    </div>
  );
}

export default function Landing({ user }) {
  const navigate = useNavigate();
  const [qIndex, setQIndex] = useState(0);
  const [scores, setScores] = useState({ cv: 0, resume: 0 });
  const [result, setResult] = useState(null);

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
    <div>
      <section className="hero container fade-up">
        <h1>
          Make a <span className="grad">professional CV or resume</span>
          <br />in minutes — free, forever.
        </h1>
        <p>
          Built for university students and freshers who have never made a CV before.
          Answer a few questions, fill in 8 simple steps, and download a beautiful PDF.
          4 templates are free — Pro (৳199/month) unlocks all 20.
        </p>
        <div className="hero-cta">
          <button className="btn" onClick={() => navigate("/builder?sample=1")}>Start with a sample →</button>
          <button className="btn ghost" onClick={() => navigate("/builder")}>Start from scratch</button>
        </div>
        <div className="badges">
          <span className="badge">100% Free to try</span>
          <span className="badge">No login needed to try</span>
          <span className="badge">4 free templates</span>
          <span className="badge">Pro unlocks all 20</span>
          <span className="badge">PDF download</span>
          <span className="badge">Works on phone &amp; computer</span>
        </div>
      </section>

      <section className="section container" id="helper">
        <h2>Which one do YOU need?</h2>
        <p className="sub">Answer 3 quick questions and we will recommend a CV or a Resume — and pick the right template for you.</p>
        <div className="card quiz fade-up">
          {result ? (
            <div className="quiz-result">
              <div style={{ fontSize: "2.4rem" }}>{result.pick === "CV" ? "📄" : "📝"}</div>
              <h3>You need a {result.pick}!</h3>
              <p style={{ color: "var(--muted)", lineHeight: 1.6 }}>
                {result.pick === "CV"
                  ? "A CV shows your full story — education, skills, projects and everything you have done. It is the right choice for government jobs, teaching and academic roles. A CV is 2 to 4 pages."
                  : "A Resume is short and sharp — exactly one page that shows only what matters for this job. It is the right choice for your first job, internships and company jobs."}
              </p>
              <button className="btn" onClick={() => navigate(`/builder?type=${result.pick}&template=${result.tpl}`)}>
                Build my {result.pick} with the matching template →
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
      </section>

      <section className="section container" id="difference">
        <h2>CV vs Resume — what is the difference?</h2>
        <p className="sub">They look similar, but they are used for different jobs. Here is the simple version.</p>
        <div className="compare">
          <div className="cv-col">
            <h3>📄 CV — Curriculum Vitae</h3>
            <ul>
              <li>Long and detailed — 2 to 4 pages</li>
              <li>Shows everything: all education, jobs, research, awards</li>
              <li>Best for: government jobs, teaching, research, jobs abroad</li>
              <li>Grows with your career — you keep adding to it</li>
            </ul>
          </div>
          <div className="res-col">
            <h3>📝 Resume</h3>
            <ul>
              <li>Short and focused — exactly 1 page</li>
              <li>Shows only what matters for this one job</li>
              <li>Best for: your first job, internships, company jobs</li>
              <li>Changes for every job you apply to</li>
            </ul>
          </div>
        </div>
        <p className="sub" style={{ marginTop: "1.2rem" }}>
          <strong>Simple rule:</strong> applying for your first job or a company job? Use a Resume.
          Applying for a government job, teaching or research? Use a CV. A Resume is exactly 1 page.
          A CV is 2 to 4 pages. Not sure? Take the helper above.
        </p>
      </section>

      <section className="section container" id="templates">
        <h2>20 templates — 4 free, 16 Pro</h2>
        <p className="sub">4 templates are free and fully editable. Pro (৳199/month, pay with bKash) unlocks all 20. Pick a design — the example content loads in, and you edit every word to make it yours. CV templates use a real software engineer CV as the example; Resume templates use its short 1-page version.</p>
        {["CV", "Resume"].map((kind) => (
          <div key={kind}>
            <h3 className="tpl-group-title" style={{ textAlign: "center" }}>
              {kind} Templates (10) <span className="free-badge">2 FREE</span> <span className="pro-badge">8 PRO</span>
            </h3>
            <div className="tpl-grid">
              {TEMPLATES.filter((t) => t.kind === kind).map((t) => (
                <div key={t.id} className={`tpl-card ${isFreeTemplate(t.id) ? "" : "locked"}`} onMouseMove={tilt} onMouseLeave={untilt} onClick={() => navigate(`/builder?template=${t.id}&type=${t.kind}`)}>
                  <TemplateMini t={t} />
                  <span className={`tpl-tag ${t.fresher ? "fresher" : ""}`}>{t.tag}</span>
                  {isFreeTemplate(t.id) ? (
                    <span className="free-badge">FREE</span>
                  ) : (
                    <span className="pro-badge">🔒 PRO</span>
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
      </section>

      <section className="section container">
        <h2>How it works</h2>
        <p className="sub">From blank page to a ready PDF in 4 easy steps.</p>
        <div className="grid-3">
          <div className="card"><div className="num">1️⃣</div><h3>Pick a template</h3><p>Choose one of 4 free designs, or go Pro to unlock all 20 — and pick a colour you like. CV or Resume — your choice.</p></div>
          <div className="card"><div className="num">2️⃣</div><h3>Fill in 8 simple steps</h3><p>Every field has an example, so you always know what to write. Add education, skills and projects.</p></div>
          <div className="card"><div className="num">3️⃣</div><h3>Watch it grow live</h3><p>Your A4 preview updates as you type, with a CV Strength meter that tells you what is missing.</p></div>
          <div className="card"><div className="num">4️⃣</div><h3>Download the PDF</h3><p>One click downloads a clean PDF named after you — ready to send to any employer.</p></div>
          <div className="card"><div className="num">💾</div><h3>Save &amp; come back</h3><p>Sign in with Google and your CVs are saved in your own dashboard. Edit, duplicate or delete anytime.</p></div>
          <div className="card"><div className="num">✅</div><h3>Check before sending</h3><p>Use the pre-send checklist so no spelling mistake or missing phone number slips through.</p></div>
        </div>
      </section>

      <section className="section container">
        <div className="card pro-banner fade-up" style={{ textAlign: "center" }}>
          <h2 style={{ marginTop: 0 }}>⭐ Go Pro — ৳199 / month</h2>
          <p className="sub" style={{ marginBottom: "1.2rem" }}>
            4 templates are free. Pro unlocks all 20 templates and all 20 colours for 1 month.
            Pay with bKash Send Money — no card needed.
          </p>
          <button className="btn bkash-btn" onClick={() => navigate("/pro")}>See Pro &amp; pay with bKash →</button>
        </div>
      </section>

      <section className="section container" id="tips">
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
      </section>

      <section className="section container">
        <h2>Before you send — the checklist</h2>
        <p className="sub">Run through this list every time you send your CV.</p>
        <div className="card" style={{ maxWidth: 640, margin: "0 auto" }}>
          {CHECKLIST.map((c, i) => (
            <p key={i} style={{ margin: "0.6rem 0" }}>☑️ {c}</p>
          ))}
        </div>
        <div style={{ textAlign: "center", marginTop: "2rem" }}>
          <Link className="btn" to="/builder?sample=1">Try the sample CV now →</Link>
          {!user && <p style={{ color: "var(--muted)", fontSize: "0.9rem" }}>No account needed to try. Sign in with Google only when you want to save.</p>}
        </div>
      </section>
    </div>
  );
}
