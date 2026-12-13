import express from "express";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { fileURLToPath } from "node:url";

const app = express();
const PORT = process.env.PORT || 3000;
const API = "https://api.animedoc.cloud";
const KEY = process.env.ANIMEDOC_API_KEY || "";
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dist = path.join(__dirname, "dist");
const playbackTokens = new Map();

app.use(express.json({ limit: "30kb" }));

async function animeFetch(endpoint, options = {}) {
  if (!KEY) {
    const error = new Error("AnimeDoc API key is missing. Add ANIMEDOC_API_KEY in Render Environment.");
    error.status = 503;
    throw error;
  }
  const response = await fetch(`${API}${endpoint}`, {
    ...options,
    headers: { "X-API-Key": KEY, ...(options.headers || {}) }
  });
  const raw = await response.text();
  let data;
  try { data = raw ? JSON.parse(raw) : {}; } catch { data = { detail: raw }; }
  if (!response.ok) {
    const error = new Error(data.detail || data.error || `AnimeDoc returned HTTP ${response.status}`);
    error.status = response.status;
    throw error;
  }
  return data;
}

app.get("/api/health", (_req, res) => res.json({ ok: true, animeDocConfigured: Boolean(KEY) }));

app.get("/api/anime/search", async (req, res) => {
  try {
    const keyword = String(req.query.q || "").trim().slice(0, 100);
    if (!keyword) return res.status(400).json({ error: "Enter an anime title to search." });
    const result = await animeFetch("/api/v2/anime/search/", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ keyword, page: 1, perPage: 8, subjectType: 2 })
    });
    res.json(result.data || {});
  } catch (e) { res.status(e.status || 502).json({ error: e.message }); }
});

app.get("/api/anime/sources", async (req, res) => {
  try {
    const subjectId = String(req.query.subjectId || "");
    const detailPath = String(req.query.detailPath || "");
    const se = Math.max(0, Math.min(999, Number(req.query.se ?? 1)));
    const ep = Math.max(0, Math.min(9999, Number(req.query.ep ?? 1)));
    if (!subjectId || !detailPath || !/^[\w-]+$/.test(detailPath)) return res.status(400).json({ error: "Missing or invalid anime identifiers." });
    const params = new URLSearchParams({ subjectId, detailPath, se: String(se), ep: String(ep) });
    const result = await animeFetch(`/api/v2/anime/media-sources/?${params}`);
    const data = result.data || {};
    const sources = (data.downloads || []).filter(x => x.url && !x.vipLocked).map(x => {
      const token = randomUUID();
      playbackTokens.set(token, x.url);
      return { resolution: x.resolution || null, token };
    });
    res.json({ playable: Boolean(data.playable), hasResource: Boolean(data.hasResource), resolved: data.resolved || null, sources, hint: data.hint || null, captions: (data.captions || []).map(c => ({ lan: c.lan, lanName: c.lanName })) });
  } catch (e) { res.status(e.status || 502).json({ error: e.message }); }
});

// The video URL is kept server-side. The browser receives only a short-lived token.
app.get("/api/anime/play/:token", async (req, res) => {
  const videoUrl = playbackTokens.get(req.params.token);
  if (!videoUrl) return res.status(404).json({ error: "Playback link expired. Load the episode again." });
  try {
    const headers = {};
    if (req.headers.range) headers.Range = req.headers.range;
    const upstream = await fetch(`${API}/api/v2/anime/stream-file/?${new URLSearchParams({ video_url: videoUrl })}`, {
      headers: { "X-API-Key": KEY, ...headers }
    });
    if (!upstream.ok) {
      const body = await upstream.text();
      return res.status(upstream.status).json({ error: body || "AnimeDoc playback request failed." });
    }
    res.status(upstream.status);
    for (const name of ["content-type", "content-length", "content-range", "accept-ranges"]) {
      const value = upstream.headers.get(name); if (value) res.setHeader(name, value);
    }
    res.setHeader("Cache-Control", "no-store");
    if (upstream.body) {
      const reader = upstream.body.getReader();
      res.on("close", () => reader.cancel().catch(() => {}));
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        if (!res.write(Buffer.from(value))) await new Promise(resolve => res.once("drain", resolve));
      }
      res.end();
    } else res.end();
  } catch (e) { if (!res.headersSent) res.status(502).json({ error: e.message }); }
});

app.use(express.static(dist));
app.get("*", (_req, res) => res.sendFile(path.join(dist, "index.html")));
app.listen(PORT, () => console.log(`Killua Anime running on ${PORT}`));
