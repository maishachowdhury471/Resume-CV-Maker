import { useEffect, useRef, useState } from "react";
import { BrowserRouter, Routes, Route, Link, useLocation } from "react-router-dom";
import { Sparkles, Sun, Moon, Menu, X, ChevronDown, Mail, Phone, Download, Wallet } from "lucide-react";
import { FaGithub, FaLinkedin, FaFacebookF, FaInstagram, FaWhatsapp } from "react-icons/fa";
import {
  onAuthStateChanged,
  signInWithPopup,
  signInWithRedirect,
  getRedirectResult,
  signOut,
} from "firebase/auth";
import { doc, getDoc, setDoc, serverTimestamp, onSnapshot } from "firebase/firestore";
import { auth, db, googleProvider, SUPERADMIN_EMAIL } from "./firebase";
import { useProStatus } from "./pro";
import { applySeo } from "./seo";
import {
  captureReferralCode,
  getPendingReferralCode,
  clearPendingReferralCode,
  claimReferral,
  ensureReferralCode,
} from "./affiliate";
import Landing from "./components/Landing";
import Builder from "./components/Builder";
import Dashboard from "./components/Dashboard";
import { SuperadminOverview, SuperadminUsers, SuperadminPayments, SuperadminCvs } from "./components/Superadmin";
import Login from "./components/Login";
import Pro from "./components/Pro";
import ProfileSettings from "./components/ProfileSettings";
import About from "./components/About";
import Privacy from "./components/Privacy";
import Terms from "./components/Terms";
import Humanize from "./components/Humanize";
import PaymentStatus from "./components/PaymentStatus";
import Maintenance, { formatMaintenanceUntil } from "./components/Maintenance";
import { PageLoader } from "./components/LoadingState";

// Premium navbar: one clean row, sticky. Desktop shows the links inline.
// On phones the links move into a hamburger menu, so the bar never wraps
// into a messy second row. The signed-in user gets a profile dropdown
// (avatar + name) with My Dashboard, Superadmin (Maisha only), Profile
// Settings and Sign out inside it — there is no separate Sign out button
// and no standalone theme button for signed-in users: the dark/light
// switch lives on the Profile Settings page instead. Guests have no
// profile dropdown and no Profile Settings page, so they keep the
// icon-only theme toggle in the header (a Moon icon in light mode,
// a Sun icon in dark mode).
function Header({ user, profile, theme, toggleTheme }) {
  const [profileOpen, setProfileOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const profileRef = useRef(null);
  // PWA install (Maisha, 2026-12-01): Chrome fires beforeinstallprompt when
  // the site is installable. We stash the event and only then show the
  // "Install app" button — never before, and never after a successful
  // install (appinstalled). The button is hidden again once installed.
  const [installPrompt, setInstallPrompt] = useState(null);
  const [isInstalled, setIsInstalled] = useState(false);
  useEffect(() => {
    const onBeforeInstall = (e) => {
      e.preventDefault();
      setInstallPrompt(e);
    };
    const onInstalled = () => {
      setIsInstalled(true);
      setInstallPrompt(null);
    };
    window.addEventListener("beforeinstallprompt", onBeforeInstall);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onBeforeInstall);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);
  const canInstall = Boolean(installPrompt) && !isInstalled;
  const promptInstall = () => {
    if (!installPrompt) return;
    installPrompt.prompt();
    installPrompt.userChoice.then((choice) => {
      if (choice?.outcome === "accepted") setInstallPrompt(null);
    });
  };
  const isAdmin = user?.email === SUPERADMIN_EMAIL;
  // The name saved in Profile Settings wins over the Google account name.
  const shownName = profile?.displayName || user?.displayName || user?.email || "U";
  const initial = shownName.trim().charAt(0).toUpperCase();
  // Wallet balance chip (Maisha, 2026-12-02): the profile snapshot
  // already live-listens to users/{uid}, so the balance updates
  // without a refresh. Signed-in users always see a number,
  // including ৳0 before their first referral reward.
  const balance = Number(profile?.walletBalance || 0);

  // Close the profile dropdown when the user clicks anywhere else, or
  // presses Escape.
  useEffect(() => {
    if (!profileOpen) return undefined;
    const onDown = (e) => {
      if (profileRef.current && !profileRef.current.contains(e.target)) setProfileOpen(false);
    };
    const onKey = (e) => {
      if (e.key === "Escape") setProfileOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [profileOpen]);

  const closeMenus = () => {
    setProfileOpen(false);
    setMenuOpen(false);
  };

  return (
    <header className="header">
      <div className="header-inner">
        <Link className="logo" to="/" onClick={closeMenus}>
          <img src="/favicon.svg" alt="CV & Resume Maker logo" />
          <span>CV <b>&amp;</b> Resume Maker</span>
        </Link>
        <nav className="nav-desktop" aria-label="Main">
          <Link to="/">Home</Link>
          <Link to="/builder">Builder</Link>
          <Link to="/dashboard">My Dashboard</Link>
          {isAdmin && <Link to="/superadmin">Superadmin</Link>}
        </nav>
        <div className="nav-actions">
          <Link className="btn small bkash-btn" to="/pro" onClick={closeMenus}><Sparkles size={16} /> Go Pro</Link>
          {canInstall && (
            <button className="btn small install-btn" onClick={promptInstall}>
              <Download size={16} /> Install app
            </button>
          )}
          {!user && (
            <button
              className="btn icon theme-btn"
              onClick={toggleTheme}
              aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
              title={theme === "dark" ? "Light mode" : "Dark mode"}
            >
              {theme === "dark" ? <Sun size={19} /> : <Moon size={19} />}
            </button>
          )}
          {user && (
            <Link className="wallet-chip" to="/dashboard" onClick={closeMenus} aria-label={`Wallet balance ৳${balance}`} title="Wallet balance — open My Dashboard">
              <Wallet size={15} /> ৳{balance}
            </Link>
          )}
          {user ? (
            <div className="profile" ref={profileRef}>
              <button
                className="profile-btn"
                onClick={() => setProfileOpen((o) => !o)}
                aria-haspopup="menu"
                aria-expanded={profileOpen}
                aria-label="Profile menu"
              >
                {user.photoURL ? (
                  <img src={user.photoURL} alt="" />
                ) : (
                  <span className="avatar-fallback">{initial}</span>
                )}
                <span className="profile-name">{shownName}</span>
                <ChevronDown size={14} className="caret" />
              </button>
              {profileOpen && (
                <div className="profile-menu" role="menu">
                  <div className="profile-menu-head">
                    <strong>{shownName}</strong>
                    <span>{user.email}</span>
                  </div>
                  <Link to="/dashboard" onClick={closeMenus}>My Dashboard</Link>
                  <Link to="/profile" onClick={closeMenus}>Profile Settings</Link>
                  {isAdmin && <Link to="/superadmin" onClick={closeMenus}>Superadmin</Link>}
                  <button
                    className="profile-signout"
                    onClick={() => {
                      closeMenus();
                      signOut(auth);
                    }}
                  >
                    Sign out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <Link className="btn small signin-btn" to="/login">
              <span className="signin-full">Sign in with Google</span>
              <span className="signin-short">Sign in</span>
            </Link>
          )}
          <button
            className="hamburger"
            onClick={() => setMenuOpen((o) => !o)}
            aria-label="Menu"
            aria-expanded={menuOpen}
          >
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>
      {menuOpen && (
        <nav className="mobile-menu" aria-label="Mobile">
          <Link to="/" onClick={closeMenus}>Home</Link>
          <Link to="/builder" onClick={closeMenus}>Builder</Link>
          {canInstall && (
            <button
              className="mobile-install-btn"
              onClick={() => {
                promptInstall();
                closeMenus();
              }}
            >
              <Download size={18} /> Install app
            </button>
          )}
          {user && (
            <Link to="/dashboard" onClick={closeMenus} className="mobile-wallet-chip">
              <Wallet size={18} /> Wallet balance: <strong>৳{balance}</strong>
            </Link>
          )}
          {!user && <Link to="/login" onClick={closeMenus}>Sign in with Google</Link>}
        </nav>
      )}
    </header>
  );
}

// Floating WhatsApp button (Maisha, 2026-11-30): hidden at the very top
// of the page; floats up once the user scrolls down (>100px) and hides
// again at the top. Exact WhatsApp logo (FaWhatsapp from react-icons),
// official WhatsApp green #25D366, resting opacity 0.5 as asked (full
// opacity on hover/focus). Opens a WhatsApp chat to 01727687830
// (wa.me/8801727687830) in a new tab — nothing else happens on click.
function WhatsAppButton() {
  const [visible, setVisible] = useState(false);
  // No-transition flag: set only for the instant Home-key hide, so that
  // one hide happens at once (no 0.3s fade). Cleared ~50ms later, so the
  // normal fade still works for wheel/touch scrolling.
  const [instant, setInstant] = useState(false);
  // True while a Home-key smooth scroll to the top is in flight. The
  // destination is known (the top), so the button must stay hidden for
  // the whole animation — scroll events fired mid-flight still see
  // scrollY > 100 and would otherwise show it again.
  const homeJump = useRef(false);
  useEffect(() => {
    // Read the live scroll position directly on every check — no
    // throttling/debounce, so the final state of any scroll is never lost.
    const update = () => {
      if (homeJump.current) {
        // Home jump in flight: stay hidden until the scroll actually
        // reaches the top, then the flag clears and normal checks resume.
        setVisible(false);
        if (window.scrollY <= 100) homeJump.current = false;
        return;
      }
      setVisible(window.scrollY > 100);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    // "scrollend" fires when a scroll finishes — including a smooth
    // keyboard scroll (Home key) whose intermediate scroll events the
    // browser may coalesce or drop. It re-checks the final position.
    window.addEventListener("scrollend", update);
    // A wheel or touch scroll by the user cancels any smooth keyboard
    // scroll in flight, so the Home jump is over — clear the flag and
    // let the normal position check take over.
    const onUserScroll = () => { homeJump.current = false; };
    window.addEventListener("wheel", onUserScroll, { passive: true });
    window.addEventListener("touchmove", onUserScroll, { passive: true });
    // Keys that move the page start a smooth scroll (html has
    // scroll-behavior: smooth), so the jump to the top takes a few
    // hundred ms. Home is special: hide the button synchronously right
    // in the handler (destination is known — the top) with no fade, so
    // it is gone at once instead of lingering ~2s. Other keys clear the
    // Home-jump flag (the user steered elsewhere) and re-check.
    let timer = 0;
    let instantTimer = 0;
    const onKey = (e) => {
      if (!["Home", "End", "PageUp", "PageDown", " ", "ArrowUp", "ArrowDown"].includes(e.key)) return;
      if (e.key === "Home") {
        homeJump.current = true;
        setVisible(false);
        setInstant(true);
        window.clearTimeout(instantTimer);
        instantTimer = window.setTimeout(() => setInstant(false), 50);
      } else {
        homeJump.current = false;
        setInstant(false);
      }
      window.clearTimeout(timer);
      requestAnimationFrame(update);
      timer = window.setTimeout(update, 400);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("scrollend", update);
      window.removeEventListener("wheel", onUserScroll);
      window.removeEventListener("touchmove", onUserScroll);
      window.removeEventListener("keydown", onKey);
      window.clearTimeout(timer);
      window.clearTimeout(instantTimer);
    };
  }, []);
  return (
    <a
      className={"whatsapp-float" + (visible ? " visible" : "") + (instant ? " no-transition" : "")}
      href="https://wa.me/8801727687830"
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat on WhatsApp"
      tabIndex={visible ? 0 : -1}
      aria-hidden={!visible}
    >
      <FaWhatsapp size={30} />
    </a>
  );
}

// Scenic footer (Maisha, 2026-11-30): dark-green mountain + pine-forest
// landscape with a watchtower, like the TrafficBot reference — drawn
// fresh as inline SVG (no copied image), with the site's own links,
// social icons and contact details over it. The bottom bar stays dark.
// The footer is a normal flex child (sticky footer), never fixed.
function Footer() {
  return (
    <footer className="footer">
      <div className="footer-scene">
        <svg className="footer-svg" viewBox="0 0 1440 340" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
          <defs>
            <g id="pine">
              <path d="M0 -70 L9 -48 L4 -48 L12 -26 L6 -26 L16 0 L-16 0 L-6 -26 L-12 -26 L-4 -48 L-9 -48 Z" />
              <rect x="-2.5" y="0" width="5" height="12" />
            </g>
          </defs>
          <rect x="0" y="0" width="1440" height="340" fill="#eaf3ec" />
          <path d="M0 150 L120 95 L260 140 L400 80 L560 135 L720 70 L880 130 L1020 85 L1180 140 L1300 95 L1440 135 V340 H0 Z" fill="#a9c2b2" />
          <path d="M0 185 L140 130 L300 180 L470 120 L640 175 L820 125 L1000 180 L1160 135 L1300 175 L1440 140 V340 H0 Z" fill="#7ba58b" />
          <path d="M0 220 L180 165 L360 210 L560 160 L760 215 L960 165 L1160 210 L1330 170 L1440 200 V340 H0 Z" fill="#4c7d60" />
          <path d="M0 242 Q 720 226 1440 242 V340 H0 Z" fill="#16301f" />
          <g stroke="#0d2115" strokeWidth="3.5" fill="none" strokeLinecap="round">
            <path d="M548 252 L560 150 M600 252 L588 150" />
            <path d="M552 225 L596 225 M556 198 L592 198 M560 172 L588 172" />
            <path d="M548 252 L600 150 M600 252 L548 150" />
          </g>
          <g fill="#0d2115">
            <rect x="546" y="118" width="56" height="34" rx="2" />
            <path d="M542 118 L574 92 L606 118 Z" />
            <rect x="556" y="126" width="8" height="10" />
            <rect x="584" y="126" width="8" height="10" />
          </g>
          <path d="M600 130 Q 720 160 820 140" stroke="#0d2115" strokeWidth="1.5" fill="none" />
          <g stroke="#1d3a28" strokeWidth="2" fill="none" strokeLinecap="round">
            <path d="M660 78 q5 -5 10 0 q5 -5 10 0" />
            <path d="M700 62 q4 -4 8 0 q4 -4 8 0" />
            <path d="M740 88 q4 -4 8 0 q4 -4 8 0" />
          </g>
          <g fill="#1d4a2c">
            <use href="#pine" transform="translate(40,268) scale(0.8)" />
            <use href="#pine" transform="translate(180,262) scale(0.65)" />
            <use href="#pine" transform="translate(330,266) scale(0.9)" />
            <use href="#pine" transform="translate(470,260) scale(0.7)" />
            <use href="#pine" transform="translate(700,264) scale(0.85)" />
            <use href="#pine" transform="translate(880,260) scale(0.7)" />
            <use href="#pine" transform="translate(1050,266) scale(0.9)" />
            <use href="#pine" transform="translate(1230,262) scale(0.75)" />
            <use href="#pine" transform="translate(1390,266) scale(0.85)" />
          </g>
          <g fill="#0d2115">
            <use href="#pine" transform="translate(110,318) scale(1.3)" />
            <use href="#pine" transform="translate(250,322) scale(1.05)" />
            <use href="#pine" transform="translate(400,315) scale(1.45)" />
            <use href="#pine" transform="translate(660,320) scale(1.2)" />
            <use href="#pine" transform="translate(800,316) scale(1.5)" />
            <use href="#pine" transform="translate(960,322) scale(1.1)" />
            <use href="#pine" transform="translate(1120,318) scale(1.4)" />
            <use href="#pine" transform="translate(1300,320) scale(1.2)" />
            <use href="#pine" transform="translate(1420,318) scale(1.35)" />
            <use href="#pine" transform="translate(20,322) scale(1.2)" />
            <use href="#pine" transform="translate(520,326) scale(1.0)" />
          </g>
        </svg>
        <div className="footer-inner container">
          <div className="footer-cols">
            <div className="footer-col footer-brand">
              <Link className="footer-logo" to="/">
                <img src="/favicon.svg" alt="CV &amp; Resume Maker logo" />
                <span>CV <b>&amp;</b> Resume Maker</span>
              </Link>
              <p>Free CV &amp; Resume Maker for university students and freshers in Bangladesh — build a professional CV or resume in minutes, and download it as PDF.</p>
              <div className="footer-social">
                <a href="https://github.com/2210alphAroni/" target="_blank" rel="noreferrer" aria-label="GitHub"><FaGithub size={18} /></a>
                <a href="https://www.linkedin.com/in/md-nabinur-islam-roni-46b894373" target="_blank" rel="noreferrer" aria-label="LinkedIn"><FaLinkedin size={18} /></a>
                <a href="https://www.facebook.com/share/1B7qd9eyLP/" target="_blank" rel="noreferrer" aria-label="Facebook"><FaFacebookF size={18} /></a>
                <a href="https://www.instagram.com/ronistorys" target="_blank" rel="noreferrer" aria-label="Instagram"><FaInstagram size={18} /></a>
              </div>
            </div>
            <div className="footer-col">
              <h4>Links</h4>
              <ul>
                <li><Link to="/">Home</Link></li>
                <li><Link to="/builder">Builder</Link></li>
                <li><Link to="/dashboard">My Dashboard</Link></li>
                <li><Link to="/pro">Go Pro</Link></li>
                <li><Link to="/humanize">Humanize</Link></li>
              </ul>
            </div>
            <div className="footer-col">
              <h4>Legal</h4>
              <ul>
                <li><Link to="/about">About Us</Link></li>
                <li><Link to="/privacy">Privacy Policy</Link></li>
                <li><Link to="/terms">Terms &amp; Conditions</Link></li>
                <li><Link to="/pro">Pro Rules</Link></li>
              </ul>
            </div>
            <div className="footer-col">
              <h4>Contact</h4>
              <ul className="footer-contact">
                <li><Mail size={16} className="icon-inline" /> <a href="mailto:nabinuri80@gmail.com">nabinuri80@gmail.com</a></li>
                <li><Phone size={16} className="icon-inline" /> <a href="tel:+8801727687830">01727687830</a></li>
              </ul>
            </div>
          </div>
        </div>
      </div>
      <div className="footer-bar">
        <div className="container footer-bar-inner">
          <span>© 2026 Resume CV Maker BD. All rights reserved.</span>
          <span>Developed by <strong>Nabinur Islam Roni</strong></span>
        </div>
      </div>
    </footer>
  );
}

export default function App() {
  const [user, setUser] = useState(null);
  const [authReady, setAuthReady] = useState(false);
  const [authError, setAuthError] = useState("");
  const [signingIn, setSigningIn] = useState(false);
  const [theme, setTheme] = useState(() => localStorage.getItem("cvm-theme") || "light");
  // Affiliate reward notice, e.g. "You and Roni both earned ৳5!" —
  // shown once after a referral reward lands, dismissible.
  const [referralNotice, setReferralNotice] = useState("");
  // Affiliate link for everyone (Maisha, 2026-12-02): the referral
  // code is created right after sign-in for users who do not have
  // one yet. This remembers which user it already tried, so the
  // call runs at most once per user per session.
  const ensureCodeTriedFor = useRef("");

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("cvm-theme", theme);
  }, [theme]);

  // Affiliate link (?ref=CODE on any route): remember it now, before
  // the auth listener below runs, so the reward can be claimed as
  // soon as the visitor signs in. Last click wins.
  useEffect(() => {
    captureReferralCode();
  }, []);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (u) => {
      setUser(u);
      setAuthReady(true);
      if (u) {
        // Upsert the user profile on every sign-in — but NEVER overwrite
        // a display name the user saved in Profile Settings, and never
        // reset createdAt. The saved name wins over the Google name.
        let hadReferralCode = false;
        try {
          const ref = doc(db, "users", u.uid);
          const snap = await getDoc(ref);
          hadReferralCode = Boolean(snap.exists() && snap.data().referralCode);
          const data = {
            uid: u.uid,
            email: u.email,
            photoURL: u.photoURL || "",
            lastSeen: serverTimestamp(),
          };
          if (!snap.exists()) {
            data.displayName = u.displayName || "";
            data.createdAt = serverTimestamp();
          } else if (!snap.data().displayName) {
            data.displayName = u.displayName || "";
          }
          await setDoc(ref, data, { merge: true });
        } catch (e) {
          // Profile upsert must never break sign-in; it is retried next sign-in.
          console.warn("User profile upsert failed:", e.message);
        }
        // Affiliate link for everyone: if this user has no referral
        // code yet, ask the server to create one now, so the link
        // exists even before the user opens the Dashboard (which
        // still ensures it as a fallback). Fire-and-forget — it never
        // blocks sign-in, and it runs once per user per session.
        if (!hadReferralCode && ensureCodeTriedFor.current !== u.uid) {
          ensureCodeTriedFor.current = u.uid;
          ensureReferralCode().catch((e) => console.warn("Referral code setup failed:", e.message));
        }
        // Affiliate referral (Maisha, 2026-12-02): if the user arrived
        // through someone's link, the SERVER decides the reward —
        // both users get ৳5 on a first signup, or on a revisit after
        // 90 days. The pending code is cleared on any definitive
        // server answer; on a network failure it stays, so the claim
        // retries at the next sign-in. This never blocks sign-in.
        try {
          const pending = getPendingReferralCode();
          if (pending) {
            const res = await claimReferral(pending);
            clearPendingReferralCode();
            if (res.rewarded) {
              setReferralNotice(
                `You and ${res.referrerName || "your friend"} both earned ৳5!`
              );
            }
          }
        } catch (e) {
          console.warn("Referral claim failed:", e.message);
        }
      }
    });
    // Handle the redirect sign-in result (used when the popup was blocked).
    getRedirectResult(auth).catch((e) => setAuthError("Google sign-in failed: " + e.message));
    return unsub;
  }, []);

  const signIn = async () => {
    setAuthError("");
    setSigningIn(true);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (e) {
      if (e.code === "auth/popup-blocked" || e.code === "auth/popup-closed-by-user" || e.code === "auth/cancelled-popup-request") {
        try {
          await signInWithRedirect(auth, googleProvider);
        } catch (e2) {
          setAuthError("Google sign-in failed: " + e2.message);
        }
      } else {
        setAuthError("Google sign-in failed: " + e.message);
      }
    } finally {
      setSigningIn(false);
    }
  };

  const toggleTheme = () => setTheme((t) => (t === "dark" ? "light" : "dark"));
  // The saved profile (display name, username, Pro) — the navbar shows
  // the saved display name, not the Google account name.
  const { profile } = useProStatus(user);

  return (
    <BrowserRouter>
      <AppShell
        user={user}
        profile={profile}
        theme={theme}
        toggleTheme={toggleTheme}
        authReady={authReady}
        authError={authError}
        signIn={signIn}
        signingIn={signingIn}
        referralNotice={referralNotice}
        onDismissReferralNotice={() => setReferralNotice("")}
      />
    </BrowserRouter>
  );
}

// Slim banner the superadmin sees on every page while maintenance
// mode is on — with a working "Turn off" button, so it can be
// switched off from anywhere without opening the dashboard.
function MaintenanceBanner({ user, until }) {
  const [busy, setBusy] = useState(false);
  const turnOff = async () => {
    setBusy(true);
    try {
      await setDoc(doc(db, "config", "maintenance"), {
        enabled: false,
        until: null,
        updatedAt: serverTimestamp(),
        updatedBy: user.email,
      });
    } catch (e) {
      console.warn("Could not turn off maintenance:", e.message);
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="maintenance-banner">
      <span>
        Maintenance mode is ON
        {until ? ` — back ${formatMaintenanceUntil(until)} (Dhaka time)` : ""}
      </span>
      <button type="button" className="btn small" onClick={turnOff} disabled={busy}>
        {busy ? "Turning off…" : "Turn off"}
      </button>
    </div>
  );
}

// The shell lives inside <BrowserRouter> so it can read the route.
// Maisha (2026-12-01): the sign-in page (/login) has NO header and NO
// footer — just the sign-in card plus a Home link in the top-left corner
// (that link lives in Login.jsx). Every other page keeps header + footer.
function AppShell({ user, profile, theme, toggleTheme, authReady, authError, signIn, signingIn, referralNotice, onDismissReferralNotice }) {
  const { pathname } = useLocation();
  const isLoginPage = pathname === "/login";
  const isSuperadmin = user?.email === SUPERADMIN_EMAIL;

  // Per-route title + meta description (src/seo.js). Runs on every
  // navigation, so going back restores the right title too.
  useEffect(() => { applySeo(pathname); }, [pathname]);

  // Maintenance mode (config/maintenance in Firestore), live via
  // onSnapshot — the site switches the moment the superadmin turns
  // it on or off, with no refresh. Maintenance is ACTIVE when
  // enabled is true and the end time (if any) is still ahead; the
  // 30-second clock re-checks expiry because the document itself
  // does not change when the time runs out. Until both the auth
  // state and the maintenance document have loaded, the shell shows
  // "Loading…" — the maintenance page is never flashed before we
  // know who the user is.
  const [maintenance, setMaintenance] = useState(null);
  const [maintLoaded, setMaintLoaded] = useState(false);
  const [maintNow, setMaintNow] = useState(Date.now());
  useEffect(() => {
    const unsub = onSnapshot(
      doc(db, "config", "maintenance"),
      (snap) => { setMaintenance(snap.exists() ? snap.data() : null); setMaintLoaded(true); },
      () => { setMaintenance(null); setMaintLoaded(true); }
    );
    const timer = window.setInterval(() => setMaintNow(Date.now()), 30000);
    return () => { unsub(); window.clearInterval(timer); };
  }, []);
  const maintUntil = maintenance?.until
    ? (typeof maintenance.until.toDate === "function" ? maintenance.until.toDate() : new Date(maintenance.until))
    : null;
  const maintenanceActive = maintLoaded && maintenance?.enabled === true
    && (!maintUntil || maintUntil.getTime() > maintNow);
  // Everyone except the superadmin sees the maintenance page, on
  // every route except /login — the sign-in page must stay reachable
  // so the superadmin can sign in and turn maintenance off.
  const showMaintenance = maintenanceActive && !isSuperadmin;

  return (
    <div className="app-shell">
      {isSuperadmin && maintenanceActive && (
        <MaintenanceBanner user={user} until={maintUntil} />
      )}
      {!isLoginPage && <Header user={user} profile={profile} theme={theme} toggleTheme={toggleTheme} />}
      <main className="app-main">
        {authError && (
          <div className="container"><div className="error-box">{authError}</div></div>
        )}
        {referralNotice && (
          <div className="container">
            <div className="notice" style={{ display: "flex", gap: "0.6rem", alignItems: "center", justifyContent: "space-between" }}>
              <span>{referralNotice}</span>
              <button type="button" className="btn ghost small" onClick={onDismissReferralNotice}>Dismiss</button>
            </div>
          </div>
        )}
        {!authReady || !maintLoaded ? (
          <PageLoader />
        ) : showMaintenance && !isLoginPage ? (
          <Maintenance until={maintUntil} signedIn={!!user} />
        ) : (
          <Routes>
            <Route path="/" element={<Landing user={user} />} />
            <Route path="/login" element={<Login user={user} signIn={signIn} signingIn={signingIn} authError={authError} />} />
            <Route path="/builder" element={<Builder user={user} />} />
            <Route path="/pro" element={<Pro user={user} />} />
            <Route path="/humanize" element={<Humanize user={user} />} />
            <Route path="/payment-status" element={<PaymentStatus />} />
            <Route path="/dashboard" element={<Dashboard user={user} />} />
            <Route path="/profile" element={<ProfileSettings user={user} theme={theme} toggleTheme={toggleTheme} />} />
            <Route path="/about" element={<About />} />
            <Route path="/privacy" element={<Privacy />} />
            <Route path="/terms" element={<Terms />} />
            <Route path="/superadmin" element={<SuperadminOverview user={user} />} />
            <Route path="/superadmin/users" element={<SuperadminUsers user={user} />} />
            <Route path="/superadmin/payments" element={<SuperadminPayments user={user} />} />
            <Route path="/superadmin/cvs" element={<SuperadminCvs user={user} />} />
            <Route path="*" element={<Landing user={user} />} />
          </Routes>
        )}
      </main>
      {!isLoginPage && <Footer />}
      <WhatsAppButton />
    </div>
  );
}
