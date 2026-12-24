import test from "node:test";
import assert from "node:assert/strict";
import { clean, imageType, readPhoto, toBase64 } from "../src/scan.js";
import worker, { Quota } from "../src/index.js";
import { toCsv, toText } from "../public/export.js";

const JPEG = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 1, 2, 3]);
const GOOD = { readable: true, doc_type: "Bon", title: "Choi", summary: "", text: "Choi",
  fields: [{ label: "Totaal", value: "SRD 182,50" }], tables: [] };

function fakeQuota(vars = {}) {
  const map = new Map();
  const storage = {
    get: async (k) => map.get(k),
    put: async (k, v) => { if (typeof k === "object") Object.entries(k).forEach(([a, b]) => map.set(a, b)); else map.set(k, v); },
    deleteAll: async () => map.clear(),
    setAlarm: async () => {},
  };
  const env = { GEMINI_API_KEY: "k", GEMINI_MODEL: "m", SCANS_PER_VISITOR: 2, SCANS_PER_DAY: 3, ...vars };
  const q = new Quota({ storage }, env);
  env.QUOTA = { idFromName: (n) => n, get: () => ({ fetch: (u, i) => q.fetch(new Request(u, i)) }) };
  return { env, map };
}
const post = (body, headers = {}) => new Request("https://x.test/api/scan", { method: "POST", body,
  headers: { origin: "https://x.test", "content-length": String(body.length), ...headers } });
function gemini(t, body, status = 200) {
  const calls = [];
  t.mock.method(globalThis, "fetch", async (u, i) => { calls.push(i); return Response.json(body, { status }); });
  t.mock.method(console, "error", () => {});
  return calls;
}
const answer = (d, finishReason = "STOP") => ({ candidates: [{ finishReason, content: { parts: [{ text: JSON.stringify(d) }] } }] });

test("image type comes from the bytes", () => {
  assert.equal(imageType(JPEG), "image/jpeg");
  assert.equal(imageType(new TextEncoder().encode("RIFF1234WEBP")), "image/webp");
  assert.equal(imageType(new TextEncoder().encode("<html>")), null);
});

test("base64 survives chunk borders", () => {
  const b = new Uint8Array(100_000).map((_, i) => i % 256);
  assert.equal(toBase64(b), Buffer.from(b).toString("base64"));
});

test("clean makes tables rectangular and drops empties", () => {
  const d = clean({ ...GOOD, fields: [{ label: "a", value: null }, { label: "b", value: 0 }],
    tables: [{ title: "T", columns: ["x"], rows: [["1", "2"], [null], ["3"]] }] });
  assert.deepEqual(d.fields, [{ label: "b", value: "0" }]);
  assert.deepEqual(d.tables[0].columns, ["x", ""]);
  assert.deepEqual(d.tables[0].rows, [["1", "2"], ["3", ""]]);
});

test("unreadable or empty is an error, not an empty result", () => {
  assert.throws(() => clean({ readable: false, text: "x" }), { code: "unreadable" });
  assert.throws(() => clean({ readable: true }), { code: "unreadable" });
});

test("a cut-off answer is reported as too long", async (t) => {
  gemini(t, answer(GOOD, "MAX_TOKENS"));
  await assert.rejects(readPhoto({}, JPEG, "image/jpeg", "en"), { code: "too_long" });
});

test("a photo comes back structured", async (t) => {
  const calls = gemini(t, answer(GOOD));
  const res = await worker.fetch(post(JPEG), fakeQuota().env);
  assert.equal(res.status, 200);
  assert.deepEqual((await res.json()).fields, GOOD.fields);
  assert.equal(JSON.parse(calls[0].body).contents[0].parts[0].inline_data.mime_type, "image/jpeg");
});

test("other origins, non-images and big files never reach the AI", async (t) => {
  const calls = gemini(t, answer(GOOD));
  const { env } = fakeQuota();
  assert.equal((await worker.fetch(post(JPEG, { origin: "https://evil.test" }), env)).status, 403);
  assert.equal((await worker.fetch(post(new TextEncoder().encode("hello")), env)).status, 415);
  assert.equal((await worker.fetch(post(JPEG, { "content-length": "9999999" }), env)).status, 413);
  assert.equal(calls.length, 0);
});

test("limits per visitor and per day hold, and reset the next day", async (t) => {
  gemini(t, answer(GOOD));
  const { env, map } = fakeQuota();
  const go = async (ip) => { const r = await worker.fetch(post(JPEG, { "cf-connecting-ip": ip }), env); return (await r.json()).error || r.status; };
  assert.deepEqual([await go("a"), await go("a"), await go("a")], [200, 200, "limit_visitor"]);
  assert.deepEqual([await go("b"), await go("c")], [200, "limit_day"]);
  map.set("day", "2000-01-01");
  assert.equal(await go("a"), 200);
});

test("AI failure gives 502 without leaking details", async (t) => {
  gemini(t, { secret: "detail" }, 500);
  const res = await worker.fetch(post(JPEG), fakeQuota().env);
  assert.equal(res.status, 502);
  assert.deepEqual(await res.json(), { error: "ai_failed" });
});

test("CSV quotes, and neutralises formulas but not numbers", () => {
  const csv = toCsv({ fields: [{ label: "a;b", value: '=HYPERLINK("x")' }, { label: "saldo", value: "-12,50" }], tables: [], text: "" }, ";");
  assert.equal(csv, `\ufeff"a;b";"'=HYPERLINK(""x"")"\r\nsaldo;"-12,50"\r\n`);
});

test("plain text falls back to the literal text", () => {
  assert.equal(toText({ title: "Note", doc_type: "", fields: [], tables: [], text: "hi\nthere" }), "Note\n\nhi\nthere\n");
});
