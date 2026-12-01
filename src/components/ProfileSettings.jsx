// Profile Settings — every signed-in user can change their own
// display name and username. The email comes from Google sign-in and
// is shown read-only. The superadmin gate is based on the Google
// sign-in email, never on the editable name or username, so changing
// them can never break Superadmin access.
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Sun, Moon } from "lucide-react";
import { updateProfile } from "firebase/auth";
import {
  doc, getDoc, setDoc, updateDoc, deleteField, writeBatch, serverTimestamp,
} from "firebase/firestore";
import { auth, db } from "../firebase";
import { useProStatus } from "../pro";
import { FormSkeleton } from "./LoadingState";

const USERNAME_RE = /^[a-z0-9_.]{3,20}$/;

export default function ProfileSettings({ user, theme, toggleTheme }) {
  const { profile, loaded } = useProStatus(user);
  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);
  const initialized = useRef(false);

  // Fill the form once from the saved profile (or the Google account).
  useEffect(() => {
    if (!loaded || !user || initialized.current) return;
    initialized.current = true;
    setName(profile?.displayName || user.displayName || "");
    setUsername(profile?.username || "");
  }, [loaded, user, profile]);

  if (!user) {
    return (
      <div className="container section" style={{ textAlign: "center" }}>
        <h2>Profile Settings</h2>
        <p style={{ color: "var(--muted)" }}>Sign in with Google to change your profile settings.</p>
        <Link className="btn" to="/login">Sign in with Google</Link>
      </div>
    );
  }

  // The form must not flash empty and then fill in — show the
  // skeleton until the saved profile has loaded.
  if (!loaded) {
    return (
      <div className="container section">
        <FormSkeleton />
      </div>
    );
  }

  const save = async () => {
    setError("");
    setSaved(false);
    const cleanName = name.trim();
    if (!cleanName) {
      setError("Please enter your name.");
      return;
    }
    if (cleanName.length > 60) {
      setError("Your name must be 60 characters or fewer.");
      return;
    }
    const cleanUsername = username.trim().toLowerCase();
    if (cleanUsername) {
      if (!USERNAME_RE.test(cleanUsername) || cleanUsername.startsWith(".") || cleanUsername.endsWith(".")) {
        setError("Username must be 3–20 characters, letters, numbers, underscore and dot only.");
        return;
      }
    }
    const oldUsername = (profile?.username || "").toLowerCase();
    setSaving(true);
    try {
      // If the username changed, it must be free. The usernames
      // collection holds one document per username, so a taken name
      // already has a document owned by someone else.
      let nameDocExists = false;
      if (cleanUsername && cleanUsername !== oldUsername) {
        const snap = await getDoc(doc(db, "usernames", cleanUsername));
        if (snap.exists() && snap.data().uid !== user.uid) {
          setError("This username is already taken, try another one.");
          setSaving(false);
          return;
        }
        nameDocExists = snap.exists();
      }
      // Reserve / free the username first: if this step fails (the name
      // was just taken), nothing else has changed yet.
      const batch = writeBatch(db);
      if (cleanUsername && cleanUsername !== oldUsername && !nameDocExists) {
        batch.set(doc(db, "usernames", cleanUsername), { uid: user.uid, username: cleanUsername });
      }
      if (oldUsername && oldUsername !== cleanUsername) {
        batch.delete(doc(db, "usernames", oldUsername));
      }
      await batch.commit();
      // Save the name and username on the user's own profile doc.
      const userRef = doc(db, "users", user.uid);
      await setDoc(userRef, {
        uid: user.uid,
        email: user.email,
        displayName: cleanName,
        photoURL: user.photoURL || "",
        lastSeen: serverTimestamp(),
      }, { merge: true });
      if (cleanUsername) {
        await updateDoc(userRef, { username: cleanUsername });
      } else if (oldUsername) {
        await updateDoc(userRef, { username: deleteField() });
      }
      // Keep the Google account's display name in step too (best effort).
      try {
        if (auth.currentUser && auth.currentUser.displayName !== cleanName) {
          await updateProfile(auth.currentUser, { displayName: cleanName });
        }
      } catch (e) {
        console.warn("Could not update account display name:", e.message);
      }
      setSaved(true);
    } catch (e) {
      if (e.code === "permission-denied") {
        setError("This username is already taken, try another one.");
      } else {
        setError("Could not save. " + e.message);
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="container section">
      <div className="card" style={{ maxWidth: "560px", margin: "0 auto" }}>
        <h2 style={{ textAlign: "left", marginTop: 0 }}>Profile Settings</h2>
        {error && <div className="error-box">{error}</div>}
        {saved && <div className="success-box">Saved</div>}
        <label htmlFor="ps-name">Display Name</label>
        <input
          id="ps-name"
          type="text"
          value={name}
          maxLength={60}
          onChange={(e) => { setName(e.target.value); setSaved(false); }}
          placeholder="Your name"
          autoComplete="name"
        />
        <label htmlFor="ps-username">
          Username
          <span className="hint">Letters, numbers, underscore and dot only, 3–20 characters.</span>
        </label>
        <input
          id="ps-username"
          type="text"
          value={username}
          maxLength={20}
          onChange={(e) => { setUsername(e.target.value); setSaved(false); }}
          placeholder="your_username"
          autoComplete="username"
        />
        <label htmlFor="ps-email">Email</label>
        <input id="ps-email" type="email" value={user.email || ""} disabled readOnly />
        <label id="ps-appearance-label">Appearance</label>
        <div className="theme-switch" role="group" aria-labelledby="ps-appearance-label">
          <button
            type="button"
            className={"theme-opt" + (theme === "light" ? " active" : "")}
            aria-pressed={theme === "light"}
            onClick={() => { if (theme !== "light") toggleTheme(); }}
          >
            <Sun size={17} /> Light
          </button>
          <button
            type="button"
            className={"theme-opt" + (theme === "dark" ? " active" : "")}
            aria-pressed={theme === "dark"}
            onClick={() => { if (theme !== "dark") toggleTheme(); }}
          >
            <Moon size={17} /> Dark
          </button>
        </div>
        <div style={{ display: "flex", gap: "0.6rem", flexWrap: "wrap", marginTop: "1.4rem" }}>
          <button className="btn" onClick={save} disabled={saving}>
            {saving ? "Saving…" : "Save"}
          </button>
          <Link className="btn ghost" to="/dashboard">Back to My Dashboard</Link>
        </div>
      </div>
    </div>
  );
}
