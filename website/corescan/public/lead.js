// The details a visitor leaves to unlock the download. Mailed by Web3Forms,
// the same service and public key as the forms on intellectcore.net.

const ENDPOINT = "https://api.web3forms.com/submit";
const KEY = "93cfe86d-241c-46a3-8a6a-00c232220ce1";

/** One input takes either: returns { email } or { phone }, or null for neither. */
export function parseContact(value) {
  const s = value.trim();
  if (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s)) return { email: s };
  const digits = s.replace(/\D/g, "").length;
  if (/^\+?[\d\s().\/-]+$/.test(s) && digits >= 6 && digits <= 15) return { phone: s };
  return null;
}

/** Nothing from the document goes along: the page promises we do not keep it. */
export async function sendLead({ name, contact, lang, source, botcheck }) {
  const form = new FormData();
  const values = {
    access_key: KEY,
    subject: `Core Scan lead: ${name}`,
    from_name: "Core Scan",
    name,
    ...contact,
    language: lang.toUpperCase(),
    source: source || "direct",
    message: "Used the free scan and unlocked the download.",
  };
  for (const [k, v] of Object.entries(values)) form.append(k, v);
  if (botcheck) form.append("botcheck", "on");
  const res = await fetch(ENDPOINT, { method: "POST", headers: { accept: "application/json" }, body: form });
  const body = await res.json();
  return res.ok && body.success === true;
}
