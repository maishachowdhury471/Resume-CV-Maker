// Privacy Policy (/privacy) — what is collected, how it is stored,
// who can see it. Plain, honest, and only about the real site:
// Google Sign-In only, Firestore storage, SSLCommerz demo payments.

import { Mail, Phone } from "lucide-react";

export default function Privacy() {
  return (
    <div className="container section info-page fade-up">
      <h1>Privacy Policy</h1>
      <p className="info-lead">
        We collect only what the site needs to work. We never sell your data,
        and we never share it with advertisers.
      </p>
      <p className="info-updated">Last updated: 1 December 2026</p>

      <h2>What we collect</h2>
      <ul className="info-list">
        <li>
          <strong>Your Google account:</strong> when you sign in with Google,
          we receive your name, email address and profile photo from Google.
          We do not receive your Google password.
        </li>
        <li>
          <strong>Your CV and resume content:</strong> everything you type
          into the builder — your name, contact details, education, work
          experience, skills, projects and certifications.
        </li>
        <li>
          <strong>Pro and Humanize payments:</strong> if you pay for
          Pro or Humanize, we store the payment record (transaction ID,
          plan, amount and date) so your plan can be activated and shown
          on your dashboard.
        </li>
        <li>
          <strong>Upload and Humanize on your device:</strong> when you
          upload a CV file or use Humanize, the file and your text are
          processed only in your own browser — they are never uploaded to
          any server.
        </li>
        <li>
          <strong>Your theme choice:</strong> light or dark mode is saved in
          your own browser only.
        </li>
      </ul>

      <h2>How your data is stored</h2>
      <p>
        Your data is stored in Google Firebase (Firestore) in the
        asia-south1 region. Only you can see your own CVs — when you open
        your dashboard, you see only the CVs you created. The site owner
        (superadmin) can see site statistics, such as the total number of
        users and CVs, to keep the site running.
      </p>

      <h2>What we never do</h2>
      <ul className="info-list">
        <li>We never sell your personal data to anyone.</li>
        <li>We never share your CVs or your email address with advertisers or other companies.</li>
        <li>We never ask for your card details, PIN or password, or your Google password.</li>
      </ul>

      <h2>Deleting your data</h2>
      <p>
        You can delete any CV you created from your dashboard at any time.
        If you want your whole account removed, write to us at the email
        below and we will delete it.
      </p>

      <h2>Questions about privacy</h2>
      <p>
        <Mail size={16} className="icon-inline" />{" "}
        <a href="mailto:nabinuri80@gmail.com">nabinuri80@gmail.com</a>
      </p>
      <p>
        <Phone size={16} className="icon-inline" />{" "}
        <a href="tel:+8801727687830">01727687830</a>
      </p>
    </div>
  );
}
