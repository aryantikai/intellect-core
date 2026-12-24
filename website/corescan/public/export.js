// Turns a scan result into text or CSV. Shared by the page and the tests.

export function toText(d) {
  const out = [d.title || d.doc_type, ""];
  for (const f of d.fields) out.push(f.label ? `${f.label}: ${f.value}` : f.value);
  for (const t of d.tables) {
    out.push("", t.title, t.columns.join("\t"), ...t.rows.map((r) => r.join("\t")));
  }
  // With no structure found, the literal text is the result.
  if (!d.fields.length && !d.tables.length) out.push(d.text);
  return out.join("\n").trim() + "\n";
}

export function toCsv(d, sep) {
  const cell = (v) => {
    let s = String(v);
    // A photo can contain "=HYPERLINK(...)": stop Excel from running it.
    // Plain negative or signed numbers stay numbers.
    if (/^[=+\-@\t\r]/.test(s) && !/^[+-][\d.,\s]+$/.test(s)) s = `'${s}`;
    return /["\r\n;,\t]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const rows = d.fields.map((f) => [f.label, f.value]);
  for (const t of d.tables) {
    if (rows.length) rows.push([]);
    if (t.title) rows.push([t.title]);
    rows.push(t.columns, ...t.rows);
  }
  if (!rows.length) rows.push(...d.text.split("\n").map((l) => [l]));
  // The BOM makes Excel read accents correctly.
  return "\ufeff" + rows.map((r) => r.map(cell).join(sep)).join("\r\n") + "\r\n";
}
