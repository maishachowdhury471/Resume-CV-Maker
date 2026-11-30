// About Us (/about) — what the site is, who it is for, how it works.

import { Link } from "react-router-dom";
import { Mail, Phone } from "lucide-react";

export default function About() {
  return (
    <div className="container section info-page fade-up">
      <h1>About Us</h1>
      <p className="info-lead">
        Resume CV Maker BD is a free CV and resume maker for university
        students and freshers in Bangladesh.
      </p>

      <h2>Why this site exists</h2>
      <p>
        Many students and freshers do not know when a CV is needed and when a
        resume is needed — and a wrong choice can get an application rejected
        before anyone reads it. This site was built to fix that: it explains
        the difference in simple words, then helps you build the right one,
        step by step, and download it as a PDF.
      </p>
      <p>
        A <strong>resume is exactly 1 page</strong> — short, for freshers
        and quick applications. A <strong>CV is 2 to 4 pages</strong> — for
        detailed academic and work history. The builder keeps you inside
        those limits, so the file you send is always the right size.
      </p>

      <h2>How it works</h2>
      <ol className="info-list">
        <li>Pick one of the 20 templates — 10 CV and 10 Resume designs, each with its own example person to start from.</li>
        <li>Fill in the 8 simple steps — every field has an example, so a fresher can finish alone on the first try.</li>
        <li>See your CV live on an A4 preview, check the CV Strength meter and the pre-send checklist.</li>
        <li>Download the PDF, named after you, and send it to the employer.</li>
      </ol>
      <p>
        4 templates are free for everyone. The Pro package (৳199/month)
        unlocks all 20 templates and all 20 template colours — see the{" "}
        <Link to="/pro">Go Pro</Link> page for the rules.
      </p>

      <h2>Who built it</h2>
      <p>
        Resume CV Maker BD is developed by{" "}
        <strong>Nabinur Islam Roni</strong>, a Computer / Software Engineer
        from Bangladesh. The site is free to use — sign in with Google, build
        your CV, and download it.
      </p>

      <div className="card info-contact">
        <h3>Contact us</h3>
        <p>
          Questions, problems, or ideas for the site? Write to us — we read
          every message.
        </p>
        <p>
          <Mail size={16} className="icon-inline" />{" "}
          <a href="mailto:nabinuri80@gmail.com">nabinuri80@gmail.com</a>
        </p>
        <p>
          <Phone size={16} className="icon-inline" />{" "}
          <a href="tel:+8801727687830">01727687830</a>
        </p>
      </div>
    </div>
  );
}
