import { useEffect, useRef, useState } from "react";
import { BrowserRouter, Routes, Route, Link } from "react-router-dom";
import { Sparkles, Sun, Moon, Menu, X, ChevronDown } from "lucide-react";
import {
  onAuthStateChanged,
  signInWithPopup,
  signInWithRedirect,
  getRedirectResult,
  signOut,
} from "firebase/auth";
import { doc, getDoc, setDoc, serverTimestamp } from "firebase/firestore";
import { auth, db, googleProvider, SUPERADMIN_EMAIL } from "./firebase";
import { useProStatus } from "./pro";
import Landing from "./components/Landing";
import Builder from "./components/Builder";
import Dashboard, { Superadmin } from "./components/Dashboard";
import Login from "./components/Login";
import Pro from "./components/Pro";
import ProfileSettings from "./components/ProfileSettings";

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
  const isAdmin = user?.email === SUPERADMIN_EMAIL;
  // The name saved in Profile Settings wins over the Google account name.
  const shownName = profile?.displayName || user?.displayName || user?.email || "U";
  const initial = shownName.trim().charAt(0).toUpperCase();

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
          <Link to="/dashboard" onClick={closeMenus}>My Dashboard</Link>
          {user && <Link to="/profile" onClick={closeMenus}>Profile Settings</Link>}
          {isAdmin && <Link to="/superadmin" onClick={closeMenus}>Superadmin</Link>}
          {!user && <Link to="/login" onClick={closeMenus}>Sign in with Google</Link>}
        </nav>
      )}
    </header>
  );
}

function Footer() {
  return (
    <footer className="footer">
      <div>Developed by Nabinur Islam Roni</div>
    </footer>
  );
}

export default function App() {
  const [user, setUser] = useState(null);
  const [authReady, setAuthReady] = useState(false);
  const [authError, setAuthError] = useState("");
  const [theme, setTheme] = useState(() => localStorage.getItem("cvm-theme") || "light");

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("cvm-theme", theme);
  }, [theme]);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (u) => {
      setUser(u);
      setAuthReady(true);
      if (u) {
        // Upsert the user profile on every sign-in — but NEVER overwrite
        // a display name the user saved in Profile Settings, and never
        // reset createdAt. The saved name wins over the Google name.
        try {
          const ref = doc(db, "users", u.uid);
          const snap = await getDoc(ref);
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
      }
    });
    // Handle the redirect sign-in result (used when the popup was blocked).
    getRedirectResult(auth).catch((e) => setAuthError("Google sign-in failed: " + e.message));
    return unsub;
  }, []);

  const signIn = async () => {
    setAuthError("");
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
    }
  };

  const toggleTheme = () => setTheme((t) => (t === "dark" ? "light" : "dark"));
  // The saved profile (display name, username, Pro) — the navbar shows
  // the saved display name, not the Google account name.
  const { profile } = useProStatus(user);

  return (
    <BrowserRouter>
      <div className="app-shell">
        <Header user={user} profile={profile} theme={theme} toggleTheme={toggleTheme} />
        <main className="app-main">
          {authError && (
            <div className="container"><div className="error-box">{authError}</div></div>
          )}
          {!authReady ? (
            <div className="container section"><p>Loading…</p></div>
          ) : (
            <Routes>
              <Route path="/" element={<Landing user={user} />} />
              <Route path="/login" element={<Login user={user} signIn={signIn} authError={authError} />} />
              <Route path="/builder" element={<Builder user={user} />} />
              <Route path="/pro" element={<Pro user={user} />} />
              <Route path="/dashboard" element={<Dashboard user={user} />} />
              <Route path="/profile" element={<ProfileSettings user={user} theme={theme} toggleTheme={toggleTheme} />} />
              <Route path="/superadmin" element={<Superadmin user={user} />} />
              <Route path="*" element={<Landing user={user} />} />
            </Routes>
          )}
        </main>
        <Footer />
      </div>
    </BrowserRouter>
  );
}
