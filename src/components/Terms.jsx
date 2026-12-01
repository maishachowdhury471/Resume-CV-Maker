// Terms & Conditions (/terms) — free use, Pro rules (online demo
// payment, ৳199/month, 30 days from payment, no refunds after
// activation), ownership of user content, fair use. Only the real
// site rules.

import { Link } from "react-router-dom";
import { Mail, Phone } from "lucide-react";

export default function Terms() {
  return (
    <div className="container section info-page fade-up">
      <h1>Terms &amp; Conditions</h1>
      <p className="info-lead">
        By using Resume CV Maker BD, you agree to these terms. They are
        written in plain words — please read them once.
      </p>
      <p className="info-updated">Last updated: 1 December 2026</p>

      <h2>Free use</h2>
      <p>
        The site is free to use. The free plan includes 4 templates
        (Classic Green, Modern Blue, Resume Modern and Resume Classic) and
        you can build, save and download as many CVs as you like with them.
        Sign-in is with Google only.
      </p>

      <h2>Pro — ৳199 / month</h2>
      <ul className="info-list">
        <li>Pro unlocks all 20 templates and all 20 template colours.</li>
        <li>
          Payment is online: pay ৳199 on the SSLCommerz demo payment page
          (card, mobile banking or internet banking) from the{" "}
          <Link to="/pro">Go Pro</Link> page. Demo / test mode: no real
          money moves.
        </li>
        <li>
          The payment is verified automatically. Your account becomes Pro
          for <strong>30 days from payment</strong>.
        </li>
        <li>
          There is no auto-renew — Pro simply ends after 30 days unless you
          pay again.
        </li>
        <li>
          No refunds after activation: once your Pro account is active,
          the payment cannot be refunded.
        </li>
        <li>
          Payments are made only on the secure SSLCommerz payment page —
          we never ask for your card details, PIN or password on this site.
        </li>
      </ul>

      <h2>Humanize — ৳49 / 10 days and ৳99 / 1 month</h2>
      <ul className="info-list">
        <li>
          Humanize rewrites your CV text to sound natural and human-written.
          It runs on your own device — your text is never uploaded to any
          server. It changes style only, never your name, dates, numbers or
          job titles.
        </li>
        <li>
          Two plans: <strong>৳49 for 10 days</strong> and{" "}
          <strong>৳99 for 1 month</strong>.
        </li>
        <li>
          Payment is online: pay the plan amount on the SSLCommerz demo
          payment page (card, mobile banking or internet banking)
          from the <Link to="/humanize">Humanize</Link> page. Demo / test
          mode: no real money moves.
        </li>
        <li>
          The payment is verified automatically. Your account gets
          Humanize for <strong>10 days (৳49 plan) or 30 days (৳99
          plan) from payment</strong>.
        </li>
        <li>
          There is no auto-renew — Humanize simply ends when the days run
          out unless you pay again.
        </li>
        <li>
          No refunds after activation: once your Humanize plan is active,
          the payment cannot be refunded.
        </li>
        <li>
          Humanize does not promise a &ldquo;100% human&rdquo; result and
          does not guarantee passing any AI detector.
        </li>
        <li>
          Payments are made only on the secure SSLCommerz payment page —
          we never ask for your card details, PIN or password on this site.
        </li>
      </ul>

      <h2>Your content</h2>
      <p>
        The CVs and resumes you create belong to you. You are responsible
        for the information in them — it must be true and it must be yours.
        Do not upload false information, and do not upload someone
        else&apos;s personal data without their permission.
      </p>

      <h2>Fair use</h2>
      <p>
        Do not misuse the site — do not try to break it or abuse the
        payment system. Accounts that abuse the site may be blocked.
      </p>

      <h2>The service</h2>
      <p>
        The site is provided as-is. We work to keep it running and free of
        errors, but we cannot promise it will never be down or that every
        feature will always work. Features and prices may change; the terms
        on this page will be updated when they do.
      </p>

      <h2>Contact</h2>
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
