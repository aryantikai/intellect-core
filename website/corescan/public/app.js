import { toPaste, toText, toXlsx } from "./export.js";
import { parseContact, sendLead } from "./lead.js";

const $ = (id) => document.getElementById(id);

// English lives in the HTML; only messages that appear later are listed here.
const EN = {
  copied: "Copied",
  "e.unreadable": "We could not read any text in this photo. Try again from straight above, in good light.",
  "e.not_image": "This file is not a photo we can open. Use a JPG, PNG or WebP.",
  "e.too_big": "This photo is too large. Use one under 5 MB.",
  "e.too_long": "There is too much text in one photo. Photograph the document in parts.",
  "e.used": "You have already used your free scan. Send us a message if you have more documents.",
  "e.limit_ip": "Too many scans came from your network today. Try again tomorrow, or send us a message.",
  "e.limit_day": "Core Scan has reached its limit for today. Try again tomorrow.",
  "e.ai_failed": "Reading the photo did not work this time. Try again in a moment.",
  "e.offline": "No connection. Check your internet and try again.",
  "e.copy": "Copying was blocked by your browser. Use a download instead.",
  "e.name": "Fill in your name.",
  "e.contact": "Fill in a valid email address or phone number.",
  "e.lead": "That did not go through. Try again, or send us a WhatsApp message.",
  sending: "Sending…",
  "used.lead": "You have used your free scan. Do you have more documents like this? We build it for all of them.",
  "used.h": "How many of these documents do you still type over by hand?",
  wa: "Hi Intellect Core, I tried Core Scan and have more documents to process.",
};
const NL = {
  lead: "Maak een foto van een bon, formulier, brief of notitie. U krijgt de inhoud terug als gestructureerde data.",
  drop: "Sleep een foto hierheen, of plak er een",
  pick: "Kies een foto",
  snap: "Maak een foto",
  formats: "Eén gratis scan, zonder account. Voor de download vragen wij uw naam en contactgegevens.",
  privacy: "Uw foto gaat naar Google Gemini om gelezen te worden, en Google kan de foto gebruiken om zijn diensten te verbeteren. Wij bewaren hem niet. Upload geen identiteitsbewijzen, medische gegevens of andere vertrouwelijke documenten.",
  policy: "Privacybeleid",
  busy: "Uw foto wordt gelezen. Dit duurt meestal een paar seconden.",
  check: "Controleer het resultaat met uw foto. U kunt elke waarde aanpassen voordat u downloadt.",
  jump: "Naar Excel of Google Sheets",
  "lead.h": "Ontvang dit in Excel of Google Sheets",
  "lead.p": "Laat uw naam en een e-mailadres of telefoonnummer achter. U kunt daarna direct downloaden.",
  "lead.name": "Naam",
  "lead.contact": "E-mail of telefoon",
  "lead.b": "Download vrijgeven",
  "lead.note": "Wij gebruiken dit alleen om contact met u op te nemen over Core Scan. Geen nieuwsbrief.",
  "files.h": "Uw gegevens staan klaar",
  xlsx: "Download voor Excel",
  sheets: "Kopieer voor Google Sheets",
  copy: "Kopieer als tekst",
  pasted: "Gekopieerd. Klik in een lege sheet op cel A1 en plak (Ctrl+V).",
  open: "Open een nieuwe Google Sheet",
  more: "De rest van de tekst krijgt u bij uw download.",
  json: "Download JSON",
  raw: "Volledige tekst",
  "cta.h": "Dit in uw eigen proces gebruiken?",
  "cta.p": "Wij koppelen het aan uw boekhouding, spreadsheet of Telegram, in uw eigen omgeving.",
  "cta.b": "Boek een gratis gesprek",
  copied: "Gekopieerd",
  "e.unreadable": "Wij konden geen tekst lezen in deze foto. Probeer het opnieuw, recht van boven en met goed licht.",
  "e.not_image": "Dit bestand is geen foto die wij kunnen openen. Gebruik een JPG, PNG of WebP.",
  "e.too_big": "Deze foto is te groot. Gebruik er een onder 5 MB.",
  "e.too_long": "Er staat te veel tekst op één foto. Fotografeer het document in delen.",
  "e.used": "U heeft uw gratis scan al gebruikt. Stuur ons een bericht als u meer documenten heeft.",
  "e.limit_ip": "Er kwamen vandaag te veel scans van uw netwerk. Probeer het morgen weer, of stuur ons een bericht.",
  "e.limit_day": "Core Scan heeft de limiet van vandaag bereikt. Probeer het morgen weer.",
  "e.ai_failed": "Het lezen van de foto lukte nu niet. Probeer het zo nog eens.",
  "e.offline": "Geen verbinding. Controleer uw internet en probeer het opnieuw.",
  "e.copy": "Uw browser blokkeerde het kopiëren. Gebruik een download.",
  "e.name": "Vul uw naam in.",
  "e.contact": "Vul een geldig e-mailadres of telefoonnummer in.",
  "e.lead": "Dat is niet doorgekomen. Probeer het opnieuw, of stuur ons een WhatsApp.",
  sending: "Versturen…",
  "used.lead": "U heeft uw gratis scan gebruikt. Heeft u meer van dit soort documenten? Wij bouwen het voor allemaal.",
  "used.h": "Hoeveel van deze documenten tikt u nog met de hand over?",
  wa: "Hallo Intellect Core, ik heb Core Scan geprobeerd en heb meer documenten om te verwerken.",
};

const nodes = [...document.querySelectorAll("[data-t]")];
for (const n of nodes) EN[n.dataset.t] = n.textContent;

let lang = "en";
let data = null;
let scanId = 0; // a newer scan or a reset makes older answers irrelevant
let errorCode = null;
let leadError = null;
let unlocked = false;
const source = (new URLSearchParams(location.search).get("utm_source") || "").slice(0, 60);
const isUsed = () => document.cookie.split(/;\s*/).includes("cs-used=1");
const t = (key) => (lang === "nl" ? NL : EN)[key];

function setLang(next) {
  lang = next;
  document.documentElement.lang = lang;
  for (const n of nodes) n.textContent = t(n.dataset.t);
  for (const b of document.querySelectorAll("[data-lang]")) b.setAttribute("aria-pressed", b.dataset.lang === lang);
  if (errorCode) $("error").textContent = t(`e.${errorCode}`);
  if (leadError) $("leadError").textContent = t(`e.${leadError}`);
  $("wa").href = `https://wa.me/5978174543?text=${encodeURIComponent(t("wa"))}`;
  showUsed();
}

/** Once the free scan is gone, the page asks for contact instead of a photo. */
function showUsed() {
  const used = isUsed();
  $("drop").hidden = used;
  $("privacy").hidden = used;
  $("lead-text").textContent = t(used ? "used.lead" : "lead");
  $("ctaTitle").textContent = t(used ? "used.h" : "cta.h");
}

/** A reload must not cost someone their only scan: this tab remembers it. */
function save() {
  try { sessionStorage.setItem("cs-result", JSON.stringify({ data, unlocked })); } catch { /* full or blocked */ }
}

function showError(code) {
  errorCode = code;
  $("error").hidden = !code;
  $("error").textContent = code ? t(`e.${code}`) || t("e.ai_failed") : "";
  if (code) $("error").scrollIntoView({ block: "nearest" });
}

function reset() {
  scanId++;
  data = null;
  unlocked = false;
  showError(null);
  showUsed();
  $("work").hidden = true;
  $("start").hidden = false;
  if ($("photo").src) URL.revokeObjectURL($("photo").src);
  $("photo").removeAttribute("src");
}

/** Shrinks to 2200px JPEG: sharp enough for small print, quick on mobile data. */
async function shrink(file) {
  const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  const scale = Math.min(1, 2200 / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#fff"; // transparent PNGs would otherwise turn black
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  const blob = await new Promise((done) => canvas.toBlob(done, "image/jpeg", 0.88));
  if (!blob) throw new Error("no blob");
  return blob;
}

async function scan(file) {
  if (!file || !$("work").hidden) return; // one scan: nothing may replace it
  if (isUsed()) { showError("used"); return; }
  reset();
  const id = scanId;
  let blob;
  try {
    blob = await shrink(file);
  } catch {
    if (id === scanId) showError("not_image");
    return;
  }
  if (id !== scanId) return;

  $("photo").src = URL.createObjectURL(blob);
  $("start").hidden = true;
  $("work").hidden = false;
  $("photo").parentElement.hidden = false;
  $("busy").hidden = false;
  $("result").hidden = true;

  let code = null;
  let body;
  try {
    const res = await fetch(`/api/scan?lang=${lang}`, { method: "POST", body: blob });
    body = await res.json().catch(() => ({ error: "ai_failed" }));
    if (!res.ok) code = body.error || "ai_failed";
  } catch {
    code = "offline";
  }
  if (id !== scanId) return;
  if (code) {
    reset();
    showError(code);
    return;
  }
  data = body;
  save();
  render();
}

const el = (tag, props = {}, ...kids) => {
  const n = Object.assign(document.createElement(tag), props);
  n.append(...kids);
  return n;
};

function render() {
  $("type").textContent = data.doc_type;
  $("title").textContent = data.title || data.doc_type;
  $("summary").textContent = data.summary;
  showLock();
  showUsed();
  $("raw").hidden = !data.text;
  $("raw").open = !data.fields.length && !data.tables.length;

  $("fields").replaceChildren(...data.fields.map((f, i) => {
    const input = el("textarea", { id: `f${i}`, rows: Math.min(6, f.value.split("\n").length), value: f.value });
    input.addEventListener("input", () => { f.value = input.value; save(); });
    return el("div", { className: "field" }, el("label", { htmlFor: input.id, textContent: f.label }), input);
  }));
  $("fields").hidden = !data.fields.length;

  $("tables").replaceChildren(...data.tables.flatMap((tb) => {
    const body = tb.rows.map((row) => el("tr", {}, ...row.map((value, c) => {
      const input = el("input", { type: "text", value, ariaLabel: tb.columns[c] || `${c + 1}` });
      input.addEventListener("input", () => { row[c] = input.value; save(); });
      return el("td", {}, input);
    })));
    const head = tb.columns.some(Boolean)
      ? [el("thead", {}, el("tr", {}, ...tb.columns.map((c) => el("th", { scope: "col", textContent: c }))))]
      : [];
    return [
      ...(tb.title ? [el("h3", { textContent: tb.title })] : []),
      el("div", { className: "scroll" }, el("table", {}, ...head, el("tbody", {}, ...body))),
    ];
  }));

  $("busy").hidden = true;
  $("result").hidden = false;
  $("title").focus({ preventScroll: true });
}

/** Before the details are left, the full text is a preview and nothing downloads. */
function showLock() {
  const cut = !unlocked && data.text.length > 280;
  $("text").textContent = cut ? `${data.text.slice(0, 280).trimEnd()} …` : data.text;
  $("more").hidden = !cut;
  $("lead").hidden = unlocked;
  $("files").hidden = !unlocked;
}

function showLeadError(code, input) {
  leadError = code;
  $("leadError").hidden = !code;
  $("leadError").textContent = code ? t(`e.${code}`) : "";
  for (const id of ["name", "contact"]) $(id).toggleAttribute("aria-invalid", id === input);
  if (input) $(input).focus();
}

$("jump").addEventListener("click", () => {
  const box = $(unlocked ? "files" : "lead");
  box.scrollIntoView({ block: "center", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  $(unlocked ? "filesTitle" : "name").focus({ preventScroll: true });
});

$("lead").addEventListener("submit", async (e) => {
  e.preventDefault();
  if ($("unlock").disabled) return;
  const name = $("name").value.trim();
  const contact = parseContact($("contact").value);
  if (!name) return showLeadError("name", "name");
  if (!contact) return showLeadError("contact", "contact");
  showLeadError(null);
  $("unlock").disabled = true;
  $("unlock").textContent = t("sending");
  const sent = await sendLead({ name, contact, lang, source, botcheck: $("botcheck").checked }).catch(() => false);
  $("unlock").disabled = false;
  $("unlock").textContent = t("lead.b");
  if (!sent) return showLeadError("lead");
  unlocked = true;
  save();
  showLock();
  $("filesTitle").focus();
});

function download(content, ext, type) {
  const name = (data.title || data.doc_type || "scan").replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-|-$/g, "").slice(0, 60) || "scan";
  const a = el("a", { href: URL.createObjectURL(new Blob([content], { type })), download: `${name}.${ext}` });
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 10_000);
}

$("pick").addEventListener("click", () => $("file").click());
$("snap").addEventListener("click", () => $("camera").click());
for (const id of ["file", "camera"]) {
  $(id).addEventListener("change", (e) => {
    const file = e.target.files[0];
    e.target.value = ""; // so the same photo can be chosen again
    scan(file);
  });
}
document.addEventListener("dragover", (e) => { e.preventDefault(); $("drop").classList.add("over"); });
document.addEventListener("dragleave", (e) => { if (!e.relatedTarget) $("drop").classList.remove("over"); });
document.addEventListener("drop", (e) => {
  e.preventDefault();
  $("drop").classList.remove("over");
  scan(e.dataTransfer.files[0]);
});
document.addEventListener("paste", (e) => {
  const file = [...e.clipboardData.files].find((f) => f.type.startsWith("image/"));
  if (file) scan(file);
});
$("copy").addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(toText(data));
    showError(null);
    $("copy").textContent = t("copied");
    setTimeout(() => { $("copy").textContent = t("copy"); }, 1800);
  } catch {
    showError("copy");
  }
});
$("xlsx").addEventListener("click", () => download(toXlsx(data), "xlsx", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"));
$("sheets").addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(toPaste(data));
    showError(null);
    $("pastedText").hidden = false;
  } catch {
    showError("copy");
  }
});
$("json").addEventListener("click", () => download(JSON.stringify(data, null, 2), "json", "application/json"));

for (const b of document.querySelectorAll("[data-lang]")) {
  b.addEventListener("click", () => {
    setLang(b.dataset.lang);
    try { localStorage.setItem("ic-lang", lang); } catch { /* private mode */ }
  });
}
let saved = null;
try { saved = localStorage.getItem("ic-lang"); } catch { /* private mode */ }
setLang((saved || navigator.language || "").startsWith("nl") ? "nl" : "en");

try {
  const kept = JSON.parse(sessionStorage.getItem("cs-result"));
  if (kept?.data) {
    ({ data, unlocked } = kept);
    $("start").hidden = true;
    $("work").hidden = false;
    $("photo").parentElement.hidden = true; // the photo itself is not kept
    render();
  }
} catch { /* nothing kept, or storage is blocked */ }
