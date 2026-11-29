# CV + Resume Maker — Free for Students & Freshers

A free, professional CV and Resume maker website for university students and
freshers who are not sure when they need a CV and when they need a Resume —
and who get rejected from jobs because of it.

**Live site:** https://resume-cv-maker-bd.web.app
**Firebase project:** `resume-cv-maker-bd` (Firestore in `asia-south1`, Hosting, Google Auth)
**100% free — no payment, no paywall.**

## What it does

- **"Which one do YOU need?" helper** — 3 quick questions recommend a CV or a
  Resume and pick the right template.
- **CV vs Resume explained** in simple English: what is different, when to use
  which one.
- **20 free templates** — 10 for CV + 10 for Resume, all fully editable.
  Picking a template loads its example content into the builder — edit every
  word to make it yours. CV templates use a real software engineer CV
  (Md. Nabinur Islam Roni's updated CV) as the example; Resume templates use
  its condensed 1-page version. Each template has its own design (colours,
  fonts, header and heading style) and its own accent colour — 20 template
  colours in total. The builder's colour picker offers all 20 colours, so
  any template can be recoloured with any of the 20 colours.
- **Step-by-step builder (Steps 1–8)** — every field has an example, so a
  first-timer knows exactly what to write.
- **Live A4 preview** that updates as you type, plus a **CV Strength meter**
  (0–100) with tips. The preview is paginated into real A4 pages, and the
  page count is shown next to it: **a Resume is exactly 1 page, a CV is
  2 to 4 pages**. If the content would be longer, the builder warns in plain
  English and the PDF download stays off until it is shortened.
- **6 mistakes that get CVs rejected** + a **pre-send checklist**.
- **One-click PDF download**, named after the user (e.g. `Ayesha-Rahman-CV.pdf`).
- **Google Sign-In** — every user gets their **own dashboard** with only their
  own saved CVs/resumes. Create, edit, duplicate, delete and download PDF.
  Guests can try the builder with a sample without signing in.
- **Superadmin dashboard** for Maisha (maishachowdhury471@gmail.com): total
  users, total CVs, CVs per template, users list, recent CVs.
- **Light / Dark mode**, premium modern look with smooth animations and light
  3D tilt, fully responsive (phone, tablet, laptop, desktop, no sideways scroll).
- Full site in English. Footer: only "Developed by Nabinur Islam Roni".
- **Dedicated login page** at `/login` — Google Sign In only, one big button.

## Tech

- Vite + React (JavaScript) — static build, deployed to Firebase Hosting.
- Firebase Auth (Google sign-in only), Cloud Firestore, Firebase Hosting.
- PDF via `html2pdf.js` (bundled, generated in the visitor's browser).

## Run it locally

```bash
npm install
cp .env.example .env   # fill in the Firebase values locally; never commit .env
npm run dev        # development server
npm run build      # builds to dist/
```

## Deploy (GitHub + Firebase together)

Every code update goes to GitHub **and** Firebase Hosting at the same time:

```bash
# 1. Push to GitHub (this repo)
# 2. Deploy to Firebase Hosting + Firestore rules:
firebase deploy --only hosting,firestore:rules --project resume-cv-maker-bd
```

Live URL after deploy: https://resume-cv-maker-bd.web.app

## Firestore security rules

See `firestore.rules` — users can read/write only their own `users/{uid}` doc
and only `cvs` documents where `ownerUid` is their own uid. The superadmin
(`maishachowdhury471@gmail.com`) can **read** all users and CVs for management
but cannot write anyone else's data. Everything else is denied.

## Firebase config

Firebase config is **not** stored in the code. `src/firebaseConfig.js`
reads everything from build-time environment variables
(`VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`,
`VITE_FIREBASE_PROJECT_ID`, `VITE_FIREBASE_STORAGE_BUCKET`,
`VITE_FIREBASE_MESSAGING_SENDER_ID`, `VITE_FIREBASE_APP_ID`).
Copy `.env.example` to `.env` locally and fill it in — `.env` is ignored
by git and must never be committed. Real access control is done by
Firestore rules and Firebase Auth.

## Note on Google sign-in

Google sign-in must be enabled once in the Firebase console for the project:
Firebase console → Build → Authentication → Get started → Sign-in method →
Google → Enable → Save. Until that one step is done, the Sign in with Google
button will show an error (the rest of the site, including the guest builder
and PDF download, works without it).
