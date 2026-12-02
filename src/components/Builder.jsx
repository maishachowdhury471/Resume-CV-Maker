import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { doc, getDoc, setDoc, updateDoc, serverTimestamp } from "firebase/firestore";
import html2canvas from "html2canvas";
import { jsPDF } from "jspdf";
import { Check, Lock, ArrowLeft, ArrowRight, Upload, Sparkles, X } from "lucide-react";
import { db } from "../firebase";
import { TEMPLATES, TEMPLATE_COLOURS, emptyData, SAMPLE_DATA, RONI_CV_DATA, ALL_SAMPLES, sampleForTemplate, cloneData, strengthScore, fileNameFor, CHECKLIST } from "../data";
import TemplateMini from "./TemplateMini";
import { useProStatus, isFreeTemplate } from "../pro";
import { extractTextFromFile, parseCvText } from "../cvParse";
import { humanizeText, describeCounts, useHumanizeStatus, formatHumanizeUntil } from "../humanize";
import { pageStatus, pageLabel, MAX_PAGES } from "../pagination";
import Preview from "./Preview";
import AdSlot from "./AdSlot";
import { PageLoader } from "./LoadingState";

const STEPS = [
  "Personal Info",
  "Summary",
  "Education",
  "Experience",
  "Skills",
  "Projects",
  "Languages",
  "References & Links",
];

const STEP_FIELDS = [
  (d) => !!d.personal.fullName,
  (d) => (d.summary || "").trim().length > 10,
  (d) => (d.education || []).some((e) => e.school),
  (d) => (d.experience || []).some((e) => e.company),
  (d) => (d.skills || []).length > 0,
  (d) => (d.projects || []).some((x) => x.name),
  (d) => (d.languages || []).some((x) => x.name),
  (d) => (d.references || []).some((x) => x.name),
];

function Field({ label, hint, placeholder, value, onChange, type = "text", textarea = false }) {
  return (
    <label>
      {label}
      {hint && <span className="hint">{hint}</span>}
      {textarea ? (
        <textarea placeholder={placeholder} value={value} onChange={(e) => onChange(e.target.value)} />
      ) : (
        <input type={type} placeholder={placeholder} value={value} onChange={(e) => onChange(e.target.value)} />
      )}
    </label>
  );
}

export default function Builder({ user }) {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const docId = params.get("id");
  // Opening from the home page / helper with ?template= loads that template
  // together with its example content, so the user can edit it right away.
  const paramTemplate = TEMPLATES.find((t) => t.id === params.get("template"));
  const initialTemplate =
    paramTemplate ||
    (params.get("type") === "Resume" ? TEMPLATES.find((t) => t.kind === "Resume") : TEMPLATES[0]);
  // "Start from scratch" opens the builder with no params at all: a
  // truly blank form (the example loads with one tap from the notice
  // below). Any param (?template=, ?type=, ?sample=, ?id=) still loads
  // its example or document as before.
  const startsBlank =
    !docId && !params.get("template") && !params.get("sample") && !params.get("type");
  const [data, setData] = useState(() => {
    if (params.get("sample") === "1") return cloneData(RONI_CV_DATA);
    const t = TEMPLATES.find((x) => x.id === params.get("template"));
    if (t) return cloneData(sampleForTemplate(t));
    if (docId) return emptyData(); // editing a saved doc: content loads from Firestore below
    if (startsBlank) return emptyData(); // "Start from scratch": a blank form
    // First load with a template already pre-selected (e.g. Classic Green):
    // load that template's example content right away, so the form and the
    // live preview are never empty. Only the pre-selected template's
    // example loads here — a user's own typed content is never touched,
    // because this runs once, before anything is typed.
    return cloneData(sampleForTemplate(initialTemplate));
  });
  const [templateId, setTemplateId] = useState(initialTemplate.id);
  const [color, setColor] = useState("");
  const [docType, setDocType] = useState(
    params.get("type") === "Resume" ? "Resume" : params.get("type") === "CV" ? "CV" : initialTemplate.kind
  );
  const [title, setTitle] = useState(params.get("template") ? (initialTemplate.kind === "Resume" ? "My Resume" : "My CV") : "My CV");
  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(!!docId);
  const [saveStatus, setSaveStatus] = useState("");
  const [error, setError] = useState("");
  const [downloading, setDownloading] = useState(false);
  const [skillInput, setSkillInput] = useState("");
  const [showChecklist, setShowChecklist] = useState(false);
  const [checked, setChecked] = useState({});
  const [showLoadSample, setShowLoadSample] = useState(false);
  const [proPrompt, setProPrompt] = useState(null); // Pro template the user tried to open
  const { isPro, loaded: proLoaded } = useProStatus(user);
  // Humanize — login-gated, paid. The profile here is the same user
  // doc the Pro hook reads; it carries humanizeUntil / humanizePlan.
  const { profile: humanizeProfile, isHumanize, loaded: humanizeLoaded } = useHumanizeStatus(user);
  // Upload an existing CV file from the user's device.
  const fileInputRef = useRef(null);
  const [uploadNotice, setUploadNotice] = useState("");
  const [uploadBusy, setUploadBusy] = useState(false);
  // Humanize review panel.
  const [humanizePrompt, setHumanizePrompt] = useState(false);
  const [humanizeOpen, setHumanizeOpen] = useState(false);
  const [humanizeItems, setHumanizeItems] = useState([]);
  const [humanizeSnapshot, setHumanizeSnapshot] = useState(null);
  const sheetRef = useRef(null);
  const saveTimer = useRef(null);

  const template = TEMPLATES.find((t) => t.id === templateId) || TEMPLATES[0];
  const accent = color || template.accent;
  const strength = useMemo(() => strengthScore(data), [data]);

  // Page rule (Maisha): a Resume is exactly 1 page, a CV is 2 to 4 pages.
  // The preview measures the real page count and reports it here.
  const maxPages = MAX_PAGES[docType] || 4;
  const [pageInfo, setPageInfo] = useState({ total: 1, shown: 1 });
  const status = pageStatus(docType, pageInfo.total);
  const overLimit = status === "over";
  // A 1-page CV is only worth mentioning once there is real content.
  const underMin = status === "under" && !!data.personal.fullName;

  // Is the form still blank, or still exactly one of the example contents?
  // In those cases picking a template can safely load its example content.
  const dataIsBlank = !data.personal.fullName && !(data.summary || "").trim() && !(data.skills || []).length;
  const dataIsSample = ALL_SAMPLES.some((s) => JSON.stringify(data) === JSON.stringify(s));

  // Picking a template switches the design AND loads its own example
  // person (each template has a different sample CV or Resume) —
  // unless the user already typed their own content into a new
  // document, which we never wipe without asking.
  const applyTemplate = (t) => {
    // Pro templates are locked for free users and guests: show the
    // upgrade prompt instead of loading the template.
    if (!isFreeTemplate(t.id) && !isPro) {
      setProPrompt(t);
      return;
    }
    setProPrompt(null);
    setTemplateId(t.id);
    setColor("");
    setDocType(t.kind);
    if (docId) return; // editing a saved doc: design only, keep its content
    if (dataIsBlank || dataIsSample) {
      setData(cloneData(sampleForTemplate(t)));
      setTitle(t.kind === "Resume" ? "My Resume" : "My CV");
      setShowLoadSample(false);
    } else {
      setShowLoadSample(true);
    }
  };

  // A Pro template opened by link (?template=...) while not Pro: fall
  // back to the first free template of the same kind once we know the
  // plan, so a locked template can never be used through a link.
  useEffect(() => {
    if (!proLoaded || isPro || docId) return;
    if (isFreeTemplate(templateId)) return;
    const fallback =
      TEMPLATES.find((t) => t.kind === template.kind && isFreeTemplate(t.id)) ||
      TEMPLATES.find((t) => isFreeTemplate(t.id));
    if (fallback && fallback.id !== templateId) {
      setTemplateId(fallback.id);
      setColor("");
      setDocType(fallback.kind);
      setData(cloneData(sampleForTemplate(fallback)));
      setTitle(fallback.kind === "Resume" ? "My Resume" : "My CV");
      setProPrompt(template);
    }
    // Runs once, when the plan is known — not on every template change.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [proLoaded]);

  // Load an existing doc for editing.
  useEffect(() => {
    if (!docId) return;
    // A guest opening a saved-doc link must not sit on "Loading..."
    // forever: without a signed-in user there is no document to load.
    if (!user) {
      setError("Sign in with Google to open your saved document.");
      setLoading(false);
      return;
    }
    (async () => {
      try {
        const snap = await getDoc(doc(db, "cvs", docId));
        if (snap.exists() && snap.data().ownerUid === user.uid) {
          const d = snap.data();
          setData(d.data || emptyData());
          setTemplateId(d.templateId || "cv-classic-green");
          setColor(d.color || "");
          setDocType(d.docType || "CV");
          setTitle(d.title || "My CV");
        } else {
          setError("This document was not found, or it does not belong to you.");
        }
      } catch (e) {
        setError("Could not load this document. " + e.message);
      } finally {
        setLoading(false);
      }
    })();
  }, [docId, user]);

  // Load the sample for signed-out visitors, or when ?sample=1.
  useEffect(() => {
    if (!docId && params.get("sample") === "1") {
      setData(cloneData(SAMPLE_DATA));
    }
  }, [docId, params]);

  const update = (patch) => setData((d) => ({ ...d, ...patch }));
  const setPersonal = (key, value) => setData((d) => ({ ...d, personal: { ...d.personal, [key]: value } }));
  const setList = (key, list) => setData((d) => ({ ...d, [key]: list }));
  const editItem = (key, i, field, value) =>
    setList(key, data[key].map((it, j) => (j === i ? { ...it, [field]: value } : it)));
  const addItem = (key, blank) => setList(key, [...data[key], blank]);
  const removeItem = (key, i) => setList(key, data[key].filter((_, j) => j !== i));

  const handlePhoto = (file) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setPersonal("photo", reader.result);
    reader.readAsDataURL(file);
  };

  // Upload an existing CV/resume file from the user's device and edit
  // it here. Login-gated: guests only get a sign-in prompt. The file
  // is read in the browser only — nothing is uploaded anywhere.
  const handleUploadClick = () => {
    if (!user) {
      setError("Sign in with Google to upload and edit your CV. Your file stays on your device until then.");
      return;
    }
    fileInputRef.current?.click();
  };

  const handleUploadFile = async (file) => {
    if (!file) return;
    if (!dataIsBlank && !dataIsSample) {
      const ok = window.confirm(`This will replace the content in the builder with the content from "${file.name}". Continue?`);
      if (!ok) return;
    }
    setUploadBusy(true);
    setUploadNotice("");
    setError("");
    try {
      const text = await extractTextFromFile(file);
      if (!text.trim()) {
        setError(`Could not read any text from "${file.name}". Please try a different file.`);
        return;
      }
      const { data: parsed, filled } = parseCvText(text);
      setData(parsed);
      setStep(0);
      setUploadNotice(`Loaded "${file.name}" — ${filled} field${filled === 1 ? "" : "s"} filled. Please review every field: reading a file is best-effort, so check your name, dates and descriptions before you download.`);
    } catch (e) {
      setError("Could not read this file. " + e.message);
    } finally {
      setUploadBusy(false);
    }
  };

  // Humanize — login-gated and paid. Builds the before/after list
  // from the long text fields and opens the review panel.
  const openHumanize = () => {
    if (!user) {
      setError("Sign in with Google to use Humanize.");
      return;
    }
    if (!humanizeLoaded) {
      setError("Checking your Humanize plan — please try again in a moment.");
      return;
    }
    if (!isHumanize) {
      setHumanizePrompt(true);
      return;
    }
    setHumanizePrompt(false);
    const fields = [];
    if ((data.summary || "").trim()) fields.push({ key: "summary", label: "Professional Summary", before: data.summary });
    (data.experience || []).forEach((e, i) => {
      if ((e.points || "").trim()) fields.push({ key: `experience:${i}`, label: `Experience ${i + 1} — ${e.role || e.company || "description"}`, before: e.points });
    });
    (data.projects || []).forEach((x, i) => {
      if ((x.description || "").trim()) fields.push({ key: `projects:${i}`, label: `Project ${i + 1} — ${x.name || "description"}`, before: x.description });
    });
    if (!fields.length) {
      setError("Add a summary or a description first — there is nothing to humanize yet.");
      return;
    }
    const items = fields.map((f) => {
      const r = humanizeText(f.before);
      return { ...f, after: r.text, counts: r.counts, status: "pending" };
    });
    setHumanizeSnapshot(cloneData(data));
    setHumanizeItems(items);
    setHumanizeOpen(true);
  };

  // Functional update, so "Apply all" can change several fields in a
  // row without losing earlier changes to the same list.
  const applyHumanized = (key, text) => {
    setData((d) => {
      if (key === "summary") return { ...d, summary: text };
      if (key.startsWith("experience:")) {
        const i = parseInt(key.split(":")[1], 10);
        return { ...d, experience: d.experience.map((it, j) => (j === i ? { ...it, points: text } : it)) };
      }
      if (key.startsWith("projects:")) {
        const i = parseInt(key.split(":")[1], 10);
        return { ...d, projects: d.projects.map((it, j) => (j === i ? { ...it, description: text } : it)) };
      }
      return d;
    });
  };

  const acceptHumanizeItem = (key) => {
    const item = humanizeItems.find((it) => it.key === key);
    if (!item) return;
    applyHumanized(key, item.after);
    setHumanizeItems((items) => items.map((it) => (it.key === key ? { ...it, status: "accepted" } : it)));
  };
  const rejectHumanizeItem = (key) => {
    setHumanizeItems((items) => items.map((it) => (it.key === key ? { ...it, status: "rejected" } : it)));
  };
  const applyAllHumanize = () => {
    humanizeItems.forEach((it) => { if (it.status === "pending") applyHumanized(it.key, it.after); });
    setHumanizeItems((items) => items.map((it) => (it.status === "pending" ? { ...it, status: "accepted" } : it)));
  };
  const undoHumanize = () => {
    if (humanizeSnapshot) setData(cloneData(humanizeSnapshot));
    setHumanizeItems((items) => items.map((it) => ({ ...it, status: "pending" })));
  };
  const humanizeTotal = humanizeItems.reduce(
    (acc, it) => ({
      replaced: acc.replaced + it.counts.replaced,
      contractions: acc.contractions + it.counts.contractions,
      split: acc.split + it.counts.split,
      removed: acc.removed + it.counts.removed,
    }),
    { replaced: 0, contractions: 0, split: 0, removed: 0 }
  );

  // Save (explicit button). Creates the doc if it does not exist yet.
  const saveNow = async () => {
    if (!user) {
      setError("Sign in with Google to save your CV. Your work stays on this page until then.");
      return null;
    }
    setSaveStatus("Saving…");
    try {
      const payload = {
        ownerUid: user.uid,
        ownerEmail: user.email,
        title: title || "Untitled",
        docType,
        templateId,
        color: accent,
        data,
        updatedAt: serverTimestamp(),
      };
      let id = docId;
      if (id) {
        await updateDoc(doc(db, "cvs", id), payload);
      } else {
        const ref = doc(db, "cvs", `${user.uid}_${Date.now()}`);
        await setDoc(ref, { ...payload, createdAt: serverTimestamp() });
        id = ref.id;
        navigate(`/builder?id=${id}`, { replace: true });
      }
      setSaveStatus("Saved " + new Date().toLocaleTimeString());
      return id;
    } catch (e) {
      setSaveStatus("");
      setError("Could not save. " + e.message);
      return null;
    }
  };

  // Debounced autosave while signed in and editing an existing doc.
  useEffect(() => {
    if (!user || !docId) return;
    setSaveStatus("Editing…");
    clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(async () => {
      try {
        await updateDoc(doc(db, "cvs", docId), {
          title: title || "Untitled",
          docType,
          templateId,
          color: accent,
          data,
          updatedAt: serverTimestamp(),
        });
        setSaveStatus("Autosaved " + new Date().toLocaleTimeString());
      } catch {
        setSaveStatus("Autosave failed — press Save.");
      }
    }, 2000);
    return () => clearTimeout(saveTimer.current);
  }, [data, templateId, color, docType, title, user, docId]);

  const downloadPdf = async () => {
    const el = sheetRef.current;
    if (!el) return;
    // Guests can edit and preview for free, but downloading the PDF
    // needs Google sign-in — nothing is generated for a guest.
    if (!user) {
      setError("Sign in with Google to download your PDF.");
      return;
    }
    // A Pro template cannot be downloaded by a free user or guest.
    if (!isFreeTemplate(templateId) && !isPro) {
      setProPrompt(template);
      setError("This template is Pro. Upgrade to Pro (৳199/month) to download it.");
      return;
    }
    // Never silently produce a PDF with the wrong number of pages.
    if (overLimit) {
      setError(
        docType === "Resume"
          ? `Your resume is ${pageInfo.total} pages long. A resume must fit on 1 page — please shorten your summary, skills or experience, then download again.`
          : `Your CV is ${pageInfo.total} pages long. A CV must be 4 pages or less — please shorten it, then download again.`
      );
      return;
    }
    setDownloading(true);
    // The export renders CLONES of the sheets in an off-screen
    // container, so the live preview never flickers or goes blank
    // while the PDF is being made. The clones are removed afterwards,
    // even if rendering fails.
    let exportRoot = null;
    try {
      // Clone the sheets exactly as the preview shows them — one clone
      // per page, so the PDF has exactly the preview's page count.
      exportRoot = document.createElement("div");
      exportRoot.style.cssText = "position:fixed;left:-10000px;top:0;width:794px;pointer-events:none;";
      const clones = [];
      el.querySelectorAll(".sheet").forEach((sheet) => {
        const clone = sheet.cloneNode(true);
        clone.style.boxShadow = "none";
        clone.style.borderRadius = "0";
        exportRoot.appendChild(clone);
        clones.push(clone);
      });
      document.body.appendChild(exportRoot);
      // Hide, in each clone, the blocks that belong to another page.
      // html2canvas renders a translated flow inside a capped clip
      // with the headings at the clip's edges cut in half (verified:
      // pages 2+ of a 4-page CV), so the clip cap is removed on the
      // clones and the sheet's own edge does the clipping instead —
      // but without hiding, the next page's blocks would flow into
      // this page's empty space below its last block. Hidden blocks
      // keep their layout space (visibility, not display), so nothing
      // shifts and headings render whole. A block taller than one page
      // straddles the break and stays visible on both pages, cut at
      // the page edge exactly like the preview.
      clones.forEach((clone) => {
        const clip = clone.querySelector(".page-clip");
        if (clip) {
          clip.style.maxHeight = "none";
          clip.style.overflow = "visible";
        }
        const flow = clone.querySelector(".page-flow");
        if (!flow) return;
        const start = parseFloat(flow.dataset.pageStart || "0");
        const end = flow.dataset.pageEnd ? parseFloat(flow.dataset.pageEnd) : Infinity;
        flow.querySelectorAll("[data-block]").forEach((b) => {
          const top = b.offsetTop;
          const bottom = top + b.offsetHeight;
          if (bottom <= start + 1 || top >= end - 1) {
            b.style.visibility = "hidden";
          }
        });
      });
      // One canvas per sheet, one PDF page per canvas — no slicing of
      // a tall image, so page boundaries can never drift.
      const pdf = new jsPDF({ unit: "mm", format: "a4", orientation: "portrait" });
      for (let i = 0; i < clones.length; i++) {
        const canvas = await html2canvas(clones[i], {
          scale: 2,
          useCORS: true,
          backgroundColor: "#ffffff",
        });
        if (i > 0) pdf.addPage();
        pdf.addImage(canvas.toDataURL("image/jpeg", 0.98), "JPEG", 0, 0, 210, 297);
      }
      pdf.save(fileNameFor(data, docType));
    } catch (e) {
      setError("PDF download failed. " + e.message);
    } finally {
      if (exportRoot) exportRoot.remove();
      setDownloading(false);
    }
  };

  const tilt = (e) => {
    const card = e.currentTarget;
    const r = card.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    card.style.transform = `perspective(800px) rotateY(${x * 8}deg) rotateX(${-y * 8}deg) translateY(-4px)`;
  };
  const untilt = (e) => {
    e.currentTarget.style.transform = "";
  };

  if (loading) return <PageLoader label="Loading your document…" />;

  return (
    <div className="container">
      <div className="builder">
        <div>
          <div className="builder-panel fade-up">
            <div style={{ display: "flex", gap: "0.6rem", alignItems: "center", flexWrap: "wrap" }}>
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Document title, e.g. My First CV"
                style={{ flex: 1, minWidth: 180 }}
                aria-label="Document title"
              />
              <select value={docType} onChange={(e) => setDocType(e.target.value)} style={{ width: "auto" }} aria-label="Document type">
                <option value="CV">CV</option>
                <option value="Resume">Resume</option>
              </select>
            </div>

            <h3 style={{ marginTop: "1.2rem" }}>Choose a template — 4 free, 16 Pro</h3>
            <p className="hint" style={{ marginTop: "0.2rem" }}>
              4 templates are free for everyone. Pro (৳199/month) unlocks all 20.
              Pick any design. The example content loads into the form — edit every word to make it yours.
            </p>
            {["CV", "Resume"].map((kind) => (
              <div key={kind}>
                <h4 className="tpl-group-title">
                  {kind} Templates (10) <span className="free-badge">2 FREE</span> <span className="pro-badge">8 PRO</span>
                </h4>
                <div className="tpl-grid tpl-grid-builder">
                  {TEMPLATES.filter((t) => t.kind === kind).map((t) => {
                    const locked = !isFreeTemplate(t.id) && !isPro;
                    return (
                    <div
                      key={t.id}
                      className={`tpl-card ${t.id === templateId ? "selected" : ""} ${locked ? "locked" : ""}`}
                      onClick={() => (locked ? setProPrompt(t) : applyTemplate(t))}
                      onMouseMove={tilt}
                      onMouseLeave={untilt}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => { if (e.key === "Enter") { locked ? setProPrompt(t) : applyTemplate(t); } }}
                    >
                      <TemplateMini t={t} locked={locked} />
                      <span className={`tpl-tag ${t.fresher ? "fresher" : ""}`}>{t.tag}</span>
                      {locked && <span className="pro-badge">PRO</span>}
                      <strong style={{ display: "block", fontSize: "0.9rem" }}>{t.name}</strong>
                    </div>
                    );
                  })}
                </div>
              </div>
            ))}
            {proPrompt && (
              <div className="notice pro-prompt" style={{ marginTop: "0.8rem" }}>
                <Lock size={16} className="icon-inline" /> <strong>{proPrompt.name}</strong> is a Pro template.
                Upgrade to Pro — ৳199/month — to use all 20 templates.
                <div style={{ marginTop: "0.6rem", display: "flex", gap: "0.6rem", flexWrap: "wrap" }}>
                  <button className="btn small bkash-btn" onClick={() => navigate("/pro")}>See Pro — ৳199/month</button>
                  <button className="btn ghost small" onClick={() => setProPrompt(null)}>Not now</button>
                </div>
              </div>
            )}
            {startsBlank && dataIsBlank && (
              <div className="notice" style={{ marginTop: "0.8rem" }}>
                Starting from scratch — the form is blank.
                <br />
                <button
                  className="btn small"
                  style={{ marginTop: "0.6rem" }}
                  onClick={() => { setData(cloneData(sampleForTemplate(template))); setTitle(template.kind === "Resume" ? "My Resume" : "My CV"); }}
                >
                  Load the example content for {template.name}
                </button>
              </div>
            )}
            {showLoadSample && (
              <div className="notice" style={{ marginTop: "0.8rem" }}>
                Template design changed — your own content is kept.
                <br />
                <button
                  className="btn small"
                  style={{ marginTop: "0.6rem" }}
                  onClick={() => { setData(cloneData(sampleForTemplate(template))); setTitle(template.kind === "Resume" ? "My Resume" : "My CV"); setShowLoadSample(false); }}
                >
                  Load the example content for {template.name} instead
                </button>
              </div>
            )}
            <label>
              Template colour — 20 colours
              <span className="hint">Pick any of the 20 colours for headings and accents. Works with every template.</span>
            </label>
            <div className="swatches">
              {TEMPLATE_COLOURS.map((c) => (
                <button
                  key={c.hex}
                  className={`swatch ${accent === c.hex ? "selected" : ""}`}
                  style={{ background: c.hex }}
                  onClick={() => setColor(c.hex)}
                  aria-label={`Colour ${c.name} ${c.hex}`}
                  title={`${c.name} (${c.hex})`}
                />
              ))}
            </div>
            <p style={{ color: "var(--muted)", fontSize: "0.85rem", marginTop: "0.4rem" }}>
              Selected colour: {(TEMPLATE_COLOURS.find((c) => c.hex === accent) || {}).name || "Template colour"}
            </p>

            <div className="meter">
              <div style={{ display: "flex", justifyContent: "space-between", fontWeight: 700 }}>
                <span>CV Strength</span>
                <span>{strength.score} / 100</span>
              </div>
              <div className="meter-bar"><div className="meter-fill" style={{ width: `${strength.score}%` }} /></div>
              <div className="meter-tips">
                {strength.tips.map((t, i) => <div key={i}>• {t}</div>)}
              </div>
            </div>

            <div className="steps">
              {STEPS.map((s, i) => (
                <button
                  key={s}
                  className={`step-dot ${i === step ? "active" : ""} ${STEP_FIELDS[i](data) ? "done" : ""}`}
                  onClick={() => setStep(i)}
                >
                  {i + 1}. {s}
                </button>
              ))}
            </div>

            {step === 0 && (
              <div>
                <h3>Step 1 — Personal Info</h3>
                <Field label="Full name" placeholder="e.g. Ayesha Rahman" value={data.personal.fullName} onChange={(v) => setPersonal("fullName", v)} />
                <Field label="Job title / target role" placeholder="e.g. Computer Science Graduate" value={data.personal.jobTitle} onChange={(v) => setPersonal("jobTitle", v)} />
                <div className="row-2">
                  <Field label="Email" placeholder="e.g. ayesha@example.com" type="email" value={data.personal.email} onChange={(v) => setPersonal("email", v)} />
                  <Field label="Phone" placeholder="e.g. +880 1712-345678" type="tel" value={data.personal.phone} onChange={(v) => setPersonal("phone", v)} />
                </div>
                <Field label="Address" placeholder="e.g. Dhaka, Bangladesh" value={data.personal.address} onChange={(v) => setPersonal("address", v)} />
                <Field label="LinkedIn" placeholder="e.g. linkedin.com/in/ayesharahman" value={data.personal.linkedin} onChange={(v) => setPersonal("linkedin", v)} />
                <Field label="GitHub" placeholder="e.g. github.com/yourname" value={data.personal.github || ""} onChange={(v) => setPersonal("github", v)} />
                <Field label="Website / portfolio" placeholder="e.g. ayesharahman.dev" value={data.personal.website} onChange={(v) => setPersonal("website", v)} />
                <label>
                  Photo (optional)
                  <span className="hint">A clear headshot. It is stored only inside your CV.</span>
                  <input type="file" accept="image/*" onChange={(e) => handlePhoto(e.target.files?.[0])} />
                </label>
                {data.personal.photo && (
                  <div style={{ marginTop: "0.6rem" }}>
                    <img src={data.personal.photo} alt="Your uploaded" style={{ width: 80, height: 80, borderRadius: "50%", objectFit: "cover" }} />
                    <button className="btn ghost small" style={{ marginLeft: "0.6rem" }} onClick={() => setPersonal("photo", "")}>Remove photo</button>
                  </div>
                )}
              </div>
            )}

            {step === 1 && (
              <div>
                <h3>Step 2 — Professional Summary</h3>
                <Field
                  label="Summary"
                  hint="2–3 lines: who you are, what you can do, what you are looking for."
                  placeholder="e.g. Motivated Computer Science graduate with strong skills in web development. Built several projects with React and Node.js. Looking for a first job where I can learn fast and grow with the team."
                  textarea
                  value={data.summary}
                  onChange={(v) => update({ summary: v })}
                />
              </div>
            )}

            {step === 2 && (
              <div>
                <h3>Step 3 — Education</h3>
                {data.education.map((e, i) => (
                  <div className="repeat-item" key={i}>
                    <div className="row-head"><strong>Education {i + 1}</strong>{data.education.length > 1 && <button className="btn icon" onClick={() => removeItem("education", i)}>Remove</button>}</div>
                    <Field label="School / University" placeholder="e.g. University of Dhaka" value={e.school} onChange={(v) => editItem("education", i, "school", v)} />
                    <div className="row-2">
                      <Field label="Degree" placeholder="e.g. BSc" value={e.degree} onChange={(v) => editItem("education", i, "degree", v)} />
                      <Field label="Subject / field" placeholder="e.g. Computer Science and Engineering" value={e.field} onChange={(v) => editItem("education", i, "field", v)} />
                    </div>
                    <div className="row-2">
                      <Field label="Start year" placeholder="e.g. 2021" value={e.startYear} onChange={(v) => editItem("education", i, "startYear", v)} />
                      <Field label="End year" placeholder="e.g. 2025 (or Present)" value={e.endYear} onChange={(v) => editItem("education", i, "endYear", v)} />
                    </div>
                    <Field label="Result" placeholder="e.g. CGPA 3.75 / 4.00" value={e.result} onChange={(v) => editItem("education", i, "result", v)} />
                  </div>
                ))}
                <button className="btn ghost small" onClick={() => addItem("education", { school: "", degree: "", field: "", startYear: "", endYear: "", result: "" })}>+ Add education</button>
              </div>
            )}

            {step === 3 && (
              <div>
                <h3>Step 4 — Experience</h3>
                <p style={{ color: "var(--muted)", fontSize: "0.9rem" }}>Jobs, internships, part-time work or volunteer work all count.</p>
                {data.experience.map((e, i) => (
                  <div className="repeat-item" key={i}>
                    <div className="row-head"><strong>Experience {i + 1}</strong>{data.experience.length > 1 && <button className="btn icon" onClick={() => removeItem("experience", i)}>Remove</button>}</div>
                    <Field label="Company / organisation" placeholder="e.g. Campus Tech Club" value={e.company} onChange={(v) => editItem("experience", i, "company", v)} />
                    <Field label="Your role" placeholder="e.g. Web Development Volunteer" value={e.role} onChange={(v) => editItem("experience", i, "role", v)} />
                    <div className="row-2">
                      <Field label="Start date" placeholder="e.g. Jan 2024" value={e.startDate} onChange={(v) => editItem("experience", i, "startDate", v)} />
                      <Field label="End date" placeholder="e.g. Dec 2024 (or Present)" value={e.endDate} onChange={(v) => editItem("experience", i, "endDate", v)} />
                    </div>
                    <Field
                      label="What did you do? (one achievement per line)"
                      placeholder={"e.g. Built the club website with React\nOrganised a coding workshop for 60 students"}
                      textarea
                      value={e.points}
                      onChange={(v) => editItem("experience", i, "points", v)}
                    />
                  </div>
                ))}
                <button className="btn ghost small" onClick={() => addItem("experience", { company: "", role: "", startDate: "", endDate: "", current: false, points: "" })}>+ Add experience</button>
              </div>
            )}

            {step === 4 && (
              <div>
                <h3>Step 5 — Skills</h3>
                <label>
                  Add a skill
                  <span className="hint">Type a skill and press Enter. Add at least 5.</span>
                  <input
                    placeholder="e.g. JavaScript, then press Enter"
                    value={skillInput}
                    onChange={(e) => setSkillInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && skillInput.trim()) {
                        e.preventDefault();
                        if (!data.skills.includes(skillInput.trim())) update({ skills: [...data.skills, skillInput.trim()] });
                        setSkillInput("");
                      }
                    }}
                  />
                </label>
                <div className="chip-row">
                  {data.skills.map((s, i) => (
                    <span className="chip" key={i}>{s}<button onClick={() => update({ skills: data.skills.filter((_, j) => j !== i) })} aria-label={`Remove ${s}`}>×</button></span>
                  ))}
                </div>
              </div>
            )}

            {step === 5 && (
              <div>
                <h3>Step 6 — Projects</h3>
                {data.projects.map((x, i) => (
                  <div className="repeat-item" key={i}>
                    <div className="row-head"><strong>Project {i + 1}</strong>{data.projects.length > 1 && <button className="btn icon" onClick={() => removeItem("projects", i)}>Remove</button>}</div>
                    <Field label="Project name" placeholder="e.g. Student Result Manager" value={x.name} onChange={(v) => editItem("projects", i, "name", v)} />
                    <div className="row-2">
                      <Field label="Your role" placeholder="e.g. Solo Project / Team of 3" value={x.role} onChange={(v) => editItem("projects", i, "role", v)} />
                      <Field label="Link" placeholder="e.g. github.com/ayesha/result-manager" value={x.link} onChange={(v) => editItem("projects", i, "link", v)} />
                    </div>
                    <Field label="What does it do?" placeholder="e.g. A web app for teachers to record marks and generate report cards. Used React, Node.js and MongoDB." textarea value={x.description} onChange={(v) => editItem("projects", i, "description", v)} />
                  </div>
                ))}
                <button className="btn ghost small" onClick={() => addItem("projects", { name: "", role: "", link: "", description: "" })}>+ Add project</button>
              </div>
            )}

            {step === 6 && (
              <div>
                <h3>Step 7 — Languages</h3>
                {data.languages.map((l, i) => (
                  <div className="repeat-item" key={i}>
                    <div className="row-head"><strong>Language {i + 1}</strong>{data.languages.length > 1 && <button className="btn icon" onClick={() => removeItem("languages", i)}>Remove</button>}</div>
                    <div className="row-2">
                      <Field label="Language" placeholder="e.g. English" value={l.name} onChange={(v) => editItem("languages", i, "name", v)} />
                      <Field label="Level" placeholder="e.g. Native / Fluent / Basic" value={l.level} onChange={(v) => editItem("languages", i, "level", v)} />
                    </div>
                  </div>
                ))}
                <button className="btn ghost small" onClick={() => addItem("languages", { name: "", level: "" })}>+ Add language</button>
              </div>
            )}

            {step === 7 && (
              <div>
                <h3>Step 8 — References &amp; Links</h3>
                <h4 style={{ marginTop: "1rem" }}>Certifications (optional)</h4>
                <p style={{ color: "var(--muted)", fontSize: "0.9rem" }}>Courses, certificates and awards — one per line.</p>
                {(data.certifications || []).map((c, i) => (
                  <div className="repeat-item" key={i}>
                    <div className="row-head"><strong>Certification {i + 1}</strong><button className="btn icon" onClick={() => setList("certifications", data.certifications.filter((_, j) => j !== i))}>Remove</button></div>
                    <Field
                      label="Certification"
                      placeholder="e.g. Python (Django) — ICT Division, Jul 2025"
                      value={c}
                      onChange={(v) => setList("certifications", data.certifications.map((x, j) => (j === i ? v : x)))}
                    />
                  </div>
                ))}
                <button className="btn ghost small" onClick={() => addItem("certifications", "")}>+ Add certification</button>
                <h4 style={{ marginTop: "1.4rem" }}>References</h4>
                {data.references.map((r, i) => (
                  <div className="repeat-item" key={i}>
                    <div className="row-head"><strong>Reference {i + 1}</strong>{data.references.length > 1 && <button className="btn icon" onClick={() => removeItem("references", i)}>Remove</button>}</div>
                    <Field label="Name" placeholder="e.g. Available on request" value={r.name} onChange={(v) => editItem("references", i, "name", v)} />
                    <div className="row-2">
                      <Field label="Relation" placeholder="e.g. University Teacher" value={r.relation} onChange={(v) => editItem("references", i, "relation", v)} />
                      <Field label="Contact" placeholder="e.g. teacher@university.edu" value={r.contact} onChange={(v) => editItem("references", i, "contact", v)} />
                    </div>
                  </div>
                ))}
                <button className="btn ghost small" onClick={() => addItem("references", { name: "", relation: "", contact: "" })}>+ Add reference</button>
              </div>
            )}

            <div className="step-nav">
              <button className="btn ghost" disabled={step === 0} onClick={() => setStep(step - 1)}><ArrowLeft size={16} className="icon-inline" /> Back</button>
              {step < STEPS.length - 1 ? (
                <button className="btn" onClick={() => setStep(step + 1)}>Next <ArrowRight size={16} className="icon-inline" /></button>
              ) : (
                <button className="btn" onClick={() => setShowChecklist(true)}>Finish — check before sending <Check size={16} className="icon-inline" /></button>
              )}
            </div>

            {showChecklist && (
              <div className="notice" style={{ marginTop: "1.2rem" }}>
                <strong>Pre-send checklist</strong>
                {CHECKLIST.map((c, i) => (
                  <label key={i} style={{ display: "flex", gap: "0.5rem", alignItems: "center", fontWeight: 400, margin: "0.5rem 0" }}>
                    <input type="checkbox" style={{ width: "auto" }} checked={!!checked[i]} onChange={(e) => setChecked({ ...checked, [i]: e.target.checked })} />
                    {c}
                  </label>
                ))}
                <button className="btn small" onClick={() => setShowChecklist(false)}>Done</button>
              </div>
            )}

            {error && <div className="error-box">{error}</div>}
            {!user && (
              <div className="notice">
                You are trying the builder as a guest. Your work is saved only on this device. Downloading the PDF needs sign-in.
                <br />
                <button className="btn small" style={{ marginTop: "0.6rem" }} onClick={() => navigate("/login")}>Sign in with Google to save</button>
              </div>
            )}
          </div>
        </div>

        <div className="preview-wrap">
          <div style={{ display: "flex", gap: "0.6rem", alignItems: "center", flexWrap: "wrap", marginBottom: "0.8rem" }}>
            <strong>Live preview — {docType} (A4)</strong>
            <span className={`page-count ${overLimit ? "over" : ""}`}>{pageLabel(docType, pageInfo.total)}</span>
            <span className="save-status">
              {(saveStatus.startsWith("Saved") || saveStatus.startsWith("Autosaved")) && (
                <Check size={14} className="icon-inline" />
              )}{" "}
              {saveStatus}
            </span>
            <span style={{ marginLeft: "auto", display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
              <button className="btn ghost small" onClick={handleUploadClick} disabled={uploadBusy}>
                <Upload size={14} className="icon-inline" /> {uploadBusy ? "Reading…" : "Upload CV"}
              </button>
              <button className="btn ghost small" onClick={openHumanize}>
                <Sparkles size={14} className="icon-inline" /> Humanize
              </button>
              <button className="btn ghost small" onClick={saveNow}>Save</button>
              {!user ? (
                <button className="btn small" onClick={() => navigate("/login")}>Sign in to download PDF</button>
              ) : (
                <button className="btn small" onClick={downloadPdf} disabled={downloading || overLimit}>
                  {downloading ? "Making PDF…" : "Download PDF"}
                </button>
              )}
            </span>
          </div>
          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,.docx,.txt"
            style={{ display: "none" }}
            aria-label="Upload a CV file"
            onChange={(e) => { handleUploadFile(e.target.files?.[0]); e.target.value = ""; }}
          />
          {uploadNotice && (
            <div className="notice" style={{ marginTop: 0 }}>
              {uploadNotice}
              <button className="btn ghost small" style={{ marginLeft: "0.6rem" }} onClick={() => setUploadNotice("")}>Got it</button>
            </div>
          )}
          {humanizePrompt && (
            <div className="notice pro-prompt" style={{ marginTop: 0 }}>
              <Lock size={16} className="icon-inline" /> <strong>Humanize is a paid feature.</strong> Rewrite
              your CV text to sound natural, like a person wrote it — ৳49 for 10 days or ৳99 for 1 month.
              <div style={{ marginTop: "0.6rem", display: "flex", gap: "0.6rem", flexWrap: "wrap" }}>
                <button className="btn small bkash-btn" onClick={() => navigate("/humanize")}>See Humanize plans</button>
                <button className="btn ghost small" onClick={() => setHumanizePrompt(false)}>Not now</button>
              </div>
            </div>
          )}
          {overLimit && docType === "Resume" && (
            <div className="error-box" style={{ marginTop: 0 }}>
              Your resume is {pageInfo.total} pages long. A resume must fit on 1 page — please shorten your summary, skills or experience, then download again.
            </div>
          )}
          {overLimit && docType === "CV" && (
            <div className="error-box" style={{ marginTop: 0 }}>
              Your CV is {pageInfo.total} pages long. A CV must be 4 pages or less — please shorten it, then download again.
            </div>
          )}
          {underMin && (
            <div className="warn-box" style={{ marginTop: 0 }}>
              Your CV is only 1 page. A CV is 2 to 4 pages — add more experience, projects or skills to show your full story.
            </div>
          )}
          <Preview ref={sheetRef} data={data} template={template} color={accent} docType={docType} maxPages={maxPages} onPageCount={setPageInfo} />
          <p style={{ color: "var(--muted)", fontSize: "0.85rem", textAlign: "center" }}>
            The file will be named {fileNameFor(data, docType)}
          </p>
        </div>
      </div>

      {/* Ads (Maisha, 2026-12-01): one slim superadmin ad at the very
          bottom of the builder — below the preview and the PDF button,
          never inside the form, the preview or the PDF itself. It
          renders nothing at all while no ad is active for this slot. */}
      <AdSlot placement="builder" />

      {humanizeOpen && (
        <div className="modal-overlay" role="dialog" aria-modal="true" aria-label="Humanize your CV text">
          <div className="modal">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "0.6rem" }}>
              <h3 style={{ margin: 0 }}>Humanize your text</h3>
              <button className="btn icon" onClick={() => setHumanizeOpen(false)} aria-label="Close"><X size={18} /></button>
            </div>
            <p style={{ color: "var(--muted)" }}>
              Humanize is active until {formatHumanizeUntil(humanizeProfile)}. Every change below is
              shown before and after — accept the ones you like, reject the rest. Nothing is
              uploaded anywhere: this runs on your device. It changes style only, never your facts.
            </p>
            <p><strong>Total changes: {describeCounts(humanizeTotal)}</strong></p>
            {humanizeItems.map((it) => (
              <div className="humanize-item" key={it.key}>
                <div style={{ display: "flex", justifyContent: "space-between", gap: "0.6rem", alignItems: "center", flexWrap: "wrap" }}>
                  <strong>{it.label}</strong>
                  <span style={{ color: "var(--muted)", fontSize: "0.85rem" }}>{describeCounts(it.counts)}</span>
                </div>
                <div className="humanize-cols">
                  <div>
                    <span className="humanize-tag">Before</span>
                    <p className="humanize-text">{it.before}</p>
                  </div>
                  <div>
                    <span className="humanize-tag">After</span>
                    <p className="humanize-text">{it.after}</p>
                  </div>
                </div>
                <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap", alignItems: "center" }}>
                  {it.status === "accepted" ? (
                    <span className="status-chip approved">Accepted</span>
                  ) : it.status === "rejected" ? (
                    <span className="status-chip rejected">Rejected</span>
                  ) : (
                    <>
                      <button className="btn small" onClick={() => acceptHumanizeItem(it.key)}>Accept</button>
                      <button className="btn ghost small" onClick={() => rejectHumanizeItem(it.key)}>Reject</button>
                    </>
                  )}
                </div>
              </div>
            ))}
            <div style={{ display: "flex", gap: "0.6rem", flexWrap: "wrap", marginTop: "1rem" }}>
              <button className="btn" onClick={applyAllHumanize}>Apply all</button>
              <button className="btn ghost" onClick={undoHumanize}>Undo all changes</button>
              <button className="btn ghost" onClick={() => setHumanizeOpen(false)}>Done</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
