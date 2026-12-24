// Turns a scan result into text, a spreadsheet paste or an Excel file.
// Shared by the page and the tests.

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

/** One sheet: the fields on top, every table below it. */
function toRows(d) {
  const rows = d.fields.map((f) => ({ cells: [f.label, f.value] }));
  for (const t of d.tables) {
    if (rows.length) rows.push({ cells: [] });
    if (t.title) rows.push({ cells: [t.title], bold: true });
    if (t.columns.some(Boolean)) rows.push({ cells: t.columns, bold: true });
    rows.push(...t.rows.map((cells) => ({ cells })));
  }
  if (!rows.length) rows.push(...d.text.split("\n").map((l) => ({ cells: [l] })));
  return rows;
}

/** Tab-separated, which Google Sheets and Excel split into cells on paste. */
export function toPaste(d) {
  const cell = (v) => {
    const s = String(v).replace(/\s+/g, " ").trim();
    // A photo can contain "=HYPERLINK(...)": a leading quote keeps it text.
    // It also saves "+597 ..." from being read as a broken formula.
    return /^[=+\-@]/.test(s) && !/^-\d[\d.,]*$/.test(s) ? `'${s}` : s;
  };
  return toRows(d).map((r) => r.cells.map(cell).join("\t")).join("\n");
}

/**
 * Only turns a value into a number when it can be read one way: whole numbers,
 * and amounts with two decimals. "1.250" could be 1250 or 1.25, so it stays
 * text, just like codes with leading zeros.
 */
export function toNumber(v) {
  if (/^-?(0|[1-9]\d{0,10})$/.test(v)) return { n: Number(v), style: 0 };
  const m = /^(-?)(\d{1,3}(?:([.,])\d{3}(?:\3\d{3})*)?|\d{1,11})([.,])(\d{2})$/.exec(v);
  if (!m || m[3] === m[4] || /^0\d/.test(m[2])) return null;
  return { n: Number(`${m[1]}${m[2].replace(/[.,]/g, "")}.${m[5]}`), style: m[3] ? 3 : 2 };
}

const xml = (s) => String(s)
  .replace(/[^\t\n\r\u0020-\ud7ff\ue000-\ufffd\u{10000}-\u{10ffff}]/gu, "")
  .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const column = (i) => (i < 26 ? "" : column(Math.floor(i / 26) - 1)) + String.fromCharCode(65 + (i % 26));

const HEAD = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n';
const NS = "http://schemas.openxmlformats.org";
const MAIN = `xmlns="${NS}/spreadsheetml/2006/main"`;
const TYPE = "application/vnd.openxmlformats-officedocument.spreadsheetml";

/** A real .xlsx, so it opens the same in every language of Excel and in Google Sheets. */
export function toXlsx(d) {
  const rows = toRows(d);
  const widths = [];
  const body = rows.map(({ cells, bold }, r) => {
    const out = cells.map((value, c) => {
      if (value === "") return "";
      const ref = `${column(c)}${r + 1}`;
      // A table title may run over the next columns; it should not widen its own.
      if (!(bold && cells.length === 1)) {
        const longest = Math.max(...String(value).split("\n").map((l) => l.length));
        widths[c] = Math.min(60, Math.max(widths[c] || 10, longest + 2));
      }
      const num = bold ? null : toNumber(value);
      if (num) return `<c r="${ref}" s="${num.style}"><v>${num.n}</v></c>`;
      // Inline strings are never run as a formula.
      return `<c r="${ref}" t="inlineStr" s="${bold ? 1 : 4}"><is><t xml:space="preserve">${xml(value)}</t></is></c>`;
    }).join("");
    return `<row r="${r + 1}">${out}</row>`;
  }).join("");
  const cols = Array.from(widths, (w, i) => `<col min="${i + 1}" max="${i + 1}" width="${w || 10}" customWidth="1"/>`).join("");

  return zip({
    "[Content_Types].xml": `${HEAD}<Types xmlns="${NS}/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="${TYPE}.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="${TYPE}.worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="${TYPE}.styles+xml"/></Types>`,
    "_rels/.rels": `${HEAD}<Relationships xmlns="${NS}/package/2006/relationships"><Relationship Id="rId1" Type="${NS}/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>`,
    "xl/workbook.xml": `${HEAD}<workbook ${MAIN} xmlns:r="${NS}/officeDocument/2006/relationships"><sheets><sheet name="Core Scan" sheetId="1" r:id="rId1"/></sheets></workbook>`,
    "xl/_rels/workbook.xml.rels": `${HEAD}<Relationships xmlns="${NS}/package/2006/relationships"><Relationship Id="rId1" Type="${NS}/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="${NS}/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>`,
    // Cell styles: 0 plain, 1 bold, 2 "0.00", 3 "#,##0.00", 4 wrapped text.
    "xl/styles.xml": `${HEAD}<styleSheet ${MAIN}><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font></fonts><fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="5"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1"/><xf numFmtId="2" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/><xf numFmtId="4" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0" applyAlignment="1"><alignment vertical="top" wrapText="1"/></xf></cellXfs></styleSheet>`,
    "xl/worksheets/sheet1.xml": `${HEAD}<worksheet ${MAIN}>${cols ? `<cols>${cols}</cols>` : ""}<sheetData>${body}</sheetData></worksheet>`,
  });
}

const CRC = Uint32Array.from({ length: 256 }, (_, n) => {
  for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1;
  return n;
});

/** A zip without compression: that is all an .xlsx needs, and it stays small. */
function zip(files) {
  const enc = new TextEncoder();
  const parts = [];
  const index = [];
  let offset = 0;
  const record = (size, fields) => {
    const view = new DataView(new ArrayBuffer(size));
    for (const [at, bytes, value] of fields) {
      if (bytes === 2) view.setUint16(at, value, true);
      else view.setUint32(at, value, true);
    }
    return new Uint8Array(view.buffer);
  };
  for (const [path, content] of Object.entries(files)) {
    const name = enc.encode(path);
    const data = enc.encode(content);
    let crc = ~0;
    for (const b of data) crc = CRC[(crc ^ b) & 0xff] ^ (crc >>> 8);
    crc = ~crc >>> 0;
    // The date is fixed at 1 January 1980, the earliest a zip can hold.
    parts.push(record(30, [[0, 4, 0x04034b50], [4, 2, 20], [12, 2, 0x21], [14, 4, crc], [18, 4, data.length], [22, 4, data.length], [26, 2, name.length]]), name, data);
    index.push(record(46, [[0, 4, 0x02014b50], [4, 2, 20], [6, 2, 20], [14, 2, 0x21], [16, 4, crc], [20, 4, data.length], [24, 4, data.length], [28, 2, name.length], [42, 4, offset]]), name);
    offset += 30 + name.length + data.length;
  }
  const count = Object.keys(files).length;
  const size = index.reduce((n, p) => n + p.length, 0);
  const all = [...parts, ...index, record(22, [[0, 4, 0x06054b50], [8, 2, count], [10, 2, count], [12, 4, size], [16, 4, offset]])];
  const out = new Uint8Array(all.reduce((n, p) => n + p.length, 0));
  let at = 0;
  for (const p of all) { out.set(p, at); at += p.length; }
  return out;
}
