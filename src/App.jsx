import { useEffect, useState } from "react";
import { BrowserRouter, Routes, Route, Link } from "react-router-dom";
import {
  onAuthStateChanged,
  signInWithPopup,
  signInWithRedirect,
  getRedirectResult,
  signOut,
} from "firebase/auth";
import { doc, setDoc, serverTimestamp } from "firebase/firestore";
import { auth, db, googleProvider, SUPERADMIN_EMAIL } from "./firebase";
import Landing from "./components/Landing";
import Builder from "./components/Builder";
import Dashboard, { Superadmin } from "./components/Dashboard";
import Login from "./components/Login";
import Pro from "./components/Pro";

function Header({ user, theme, toggleTheme }) {
  return (
    <header className="header">
      <div className="header-inner">
        <Link className="logo" to="/">
          <img src="/favicon.svg" alt="CV & Resume Maker logo" />
          <span>CV <b>&amp;</b> Resume Maker</span>
        </Link>
        <nav className="nav">
          <Link to="/">Home</Link>
          <Link to="/builder">Builder</Link>
          <Link to="/dashboard">My Dashboard</Link>
          <Link className="btn small bkash-btn" to="/pro">⭐ Go Pro</Link>
          {user?.email === SUPERADMIN_EMAIL && <Link to="/superadmin">Superadmin</Link>}
          <button className="btn icon" onClick={toggleTheme} aria-label="Toggle dark mode" title="Light / Dark mode">
            {theme === "dark" ? "☀️ Light" : "🌙 Dark"}
          </button>
          {user ? (
            <>
              <span className="user-chip">
                {user.photoURL && <img src={user.photoURL} alt="" />}
                {user.displayName || user.email}
              </span>
              <button className="btn ghost small" onClick={() => signOut(auth)}>Sign out</button>
            </>
          ) : (
            <Link className="btn small" to="/login">Sign in with Google</Link>
          )}
        </nav>
      </div>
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
        // Upsert the user profile on every sign-in.
        try {
          await setDoc(
            doc(db, "users", u.uid),
            {
              uid: u.uid,
              email: u.email,
              displayName: u.displayName || "",
              photoURL: u.photoURL || "",
              lastSeen: serverTimestamp(),
              createdAt: serverTimestamp(),
            },
            { merge: true }
          );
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

  return (
    <BrowserRouter>
      <Header user={user} theme={theme} toggleTheme={toggleTheme} />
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
          <Route path="/superadmin" element={<Superadmin user={user} />} />
          <Route path="*" element={<Landing user={user} />} />
        </Routes>
      )}
      <Footer />
    </BrowserRouter>
  );
}
