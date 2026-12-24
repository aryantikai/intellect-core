// Core Scan: POST /api/scan takes a photo (raw bytes) and returns structured data.
// Everything else is a static file, served by Cloudflare from public/.
import { MAX_BYTES, ScanError, imageType, readPhoto } from "./scan.js";

// Set after a scan that worked, so a failed photo does not cost the free scan.
// The page reads this cookie too. Clearing it gives another scan; the counters
// per IP address and per day below are what protects the AI bill.
const USED = "cs-used=1";
const USED_COOKIE = `${USED}; Path=/; Max-Age=31536000; Secure; SameSite=Strict`;

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname !== "/api/scan") return json({ error: "not_found" }, 404);
    if (request.method !== "POST") return json({ error: "method" }, 405);
    // Keeps other websites from using this endpoint through their visitors.
    if (request.headers.get("origin") !== url.origin) return json({ error: "forbidden" }, 403);

    try {
      return json(await scan(request, env, url), 200, { "set-cookie": USED_COOKIE });
    } catch (err) {
      if (!(err instanceof ScanError)) console.error("Unexpected:", err);
      else if (err.status >= 500) console.error("Scan failed:", err.message);
      return json({ error: err.code || "ai_failed" }, err.status || 500);
    }
  },
};

async function scan(request, env, url) {
  const cookies = (request.headers.get("cookie") || "").split(/;\s*/);
  if (cookies.includes(USED)) throw new ScanError("used", 403);
  if (!env.GEMINI_API_KEY) throw new ScanError("ai_failed", 503, "GEMINI_API_KEY is not set");

  const length = Number(request.headers.get("content-length"));
  if (!length) throw new ScanError("not_image", 400);
  if (length > MAX_BYTES) throw new ScanError("too_big", 413);
  const bytes = new Uint8Array(await request.arrayBuffer());
  const type = imageType(bytes);
  if (!type) throw new ScanError("not_image", 415);

  const ip = request.headers.get("cf-connecting-ip") || "local";
  const quota = env.QUOTA.get(env.QUOTA.idFromName("global"));
  const res = await quota.fetch("https://quota/", { method: "POST", body: ip });
  const { blocked } = await res.json();
  if (blocked) throw new ScanError(blocked, 429);

  return readPhoto(env, bytes, type, url.searchParams.get("lang") === "nl" ? "nl" : "en");
}

/**
 * Daily counters in one place, so the limit is exact. The counters, including
 * the IP addresses, are wiped when the first scan of a new day (UTC) comes in
 * and by an alarm a day after the last reset.
 */
export class Quota {
  constructor(state, env) {
    this.storage = state.storage;
    this.env = env;
  }

  async fetch(request) {
    const key = `ip:${await request.text()}`;
    const today = new Date().toISOString().slice(0, 10);
    if ((await this.storage.get("day")) !== today) {
      await this.storage.deleteAll();
      await this.storage.put("day", today);
      await this.storage.setAlarm(Date.now() + 24 * 60 * 60 * 1000);
    }
    const total = (await this.storage.get("total")) || 0;
    const mine = (await this.storage.get(key)) || 0;
    if (mine >= Number(this.env.SCANS_PER_IP)) return Response.json({ blocked: "limit_ip" });
    if (total >= Number(this.env.SCANS_PER_DAY)) return Response.json({ blocked: "limit_day" });
    await this.storage.put({ total: total + 1, [key]: mine + 1 });
    return Response.json({ blocked: null });
  }

  async alarm() {
    await this.storage.deleteAll();
  }
}

function json(data, status = 200, headers = {}) {
  return Response.json(data, {
    status,
    headers: { "cache-control": "no-store", "x-content-type-options": "nosniff", ...headers },
  });
}
