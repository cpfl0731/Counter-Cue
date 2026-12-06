/**
 * Counter Cue local proxy — keeps GEMINI_API_KEY on the server only.
 * Run from project root: node src/server.mjs
 * Open: http://localhost:8791
 */
import http from "http";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
/** Project root (one level above src/) — serves the app and reads the private .env */
const ROOT = path.resolve(__dirname, "..");

function loadEnv(filePath) {
  const env = {};
  if (!fs.existsSync(filePath)) return env;
  const text = fs.readFileSync(filePath, "utf8");
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim();
    if (!line || line.startsWith("#")) continue;
    const i = line.indexOf("=");
    if (i < 0) continue;
    const key = line.slice(0, i).trim();
    let val = line.slice(i + 1).trim();
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1);
    }
    env[key] = val;
  }
  return env;
}

const env = { ...loadEnv(path.join(ROOT, ".env")), ...process.env };
const PORT = Number(env.PORT) || 8791;
const API_KEY = (env.GEMINI_API_KEY || "").trim();
const DEFAULT_MODEL = "gemini-3.5-flash-lite";
const MODEL = (env.GEMINI_MODEL || "").trim() || DEFAULT_MODEL;
const FALLBACK_MODEL = MODEL === DEFAULT_MODEL ? "gemini-3.1-flash-lite" : DEFAULT_MODEL;

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
  ".txt": "text/plain; charset=utf-8",
  ".woff2": "font/woff2",
};

function send(res, status, body, type = "application/json; charset=utf-8") {
  const buf = Buffer.isBuffer(body) ? body : Buffer.from(body);
  res.writeHead(status, {
    "Content-Type": type,
    "Content-Length": buf.length,
    "Cache-Control": "no-store",
  });
  res.end(buf);
}

function sendJson(res, status, obj) {
  send(res, status, JSON.stringify(obj));
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    req.on("data", (c) => chunks.push(c));
    req.on("end", () => resolve(Buffer.concat(chunks).toString("utf8")));
    req.on("error", reject);
  });
}

function safeJoin(root, urlPath) {
  const decoded = decodeURIComponent((urlPath || "/").split("?")[0]);
  const rel = decoded.replace(/^\/+/, "") || "index.html";
  if (rel.includes("\0") || rel.split(/[/\\]/).some((p) => p.startsWith("."))) return null;
  const full = path.normalize(path.join(root, rel));
  if (!full.startsWith(path.normalize(root + path.sep)) && full !== path.normalize(root)) {
    return null;
  }
  return full;
}

async function callGemini(payload) {
  if (!API_KEY) {
    const err = new Error("GEMINI_API_KEY가 .env에 없습니다.");
    err.status = 503;
    throw err;
  }

  try {
    return await generateWithGemini(MODEL, payload);
  } catch (error) {
    if (error.status !== 503) throw error;
    return generateWithGemini(FALLBACK_MODEL, payload);
  }
}

async function generateWithGemini(model, { prompt, systemInstruction, responseJson }) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;

  const body = {
    contents: [{ role: "user", parts: [{ text: prompt }] }],
    generationConfig: {
      maxOutputTokens: 1024,
    },
  };
  if (systemInstruction) {
    body.systemInstruction = { parts: [{ text: systemInstruction }] };
  }
  if (responseJson) {
    body.generationConfig.responseMimeType = "application/json";
  }

  const signal = AbortSignal.timeout(20000);
  const r = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-goog-api-key": API_KEY },
    body: JSON.stringify(body),
    signal,
  });
  const data = await r.json().catch(() => ({}));
  signal.throwIfAborted();
  if (!r.ok) {
    const msg =
      (data.error && data.error.message) ||
      `Gemini HTTP ${r.status}`;
    const err = new Error(msg.replaceAll(API_KEY, "[redacted]"));
    err.status = r.status;
    throw err;
  }
  const text =
    data.candidates?.[0]?.content?.parts?.map((p) => p.text || "").join("") ||
    "";
  return { text, model };
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url || "/", `http://${req.headers.host || "localhost"}`);

  if (req.method === "OPTIONS" && url.pathname.startsWith("/api/")) {
    res.writeHead(204, {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
    });
    res.end();
    return;
  }

  if (req.method === "GET" && url.pathname === "/api/health") {
    sendJson(res, 200, {
      ok: true,
      geminiKeyConfigured: Boolean(API_KEY),
      model: MODEL,
    });
    return;
  }

  if (req.method === "POST" && url.pathname === "/api/gemini") {
    try {
      const raw = await readBody(req);
      const payload = raw ? JSON.parse(raw) : {};
      const prompt = String(payload.prompt || "").trim();
      if (!prompt) {
        sendJson(res, 400, { ok: false, error: "prompt가 비어 있습니다." });
        return;
      }
      const result = await callGemini({
        prompt,
        systemInstruction: payload.systemInstruction || "",
        responseJson: Boolean(payload.responseJson),
      });
      sendJson(res, 200, { ok: true, text: result.text, model: result.model });
    } catch (e) {
      const status = e.name === "TimeoutError" ? 504 : e.status || 500;
      sendJson(res, status, {
        ok: false,
        error: e.message || "Gemini 호출 실패",
      });
    }
    return;
  }

  if (req.method !== "GET" && req.method !== "HEAD") {
    sendJson(res, 405, { ok: false, error: "Method not allowed" });
    return;
  }

  let filePath = safeJoin(ROOT, url.pathname);
  if (!filePath) {
    send(res, 403, "Forbidden", "text/plain; charset=utf-8");
    return;
  }
  if (fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()) {
    filePath = path.join(filePath, "index.html");
  }
  if (!fs.existsSync(filePath) || !fs.statSync(filePath).isFile()) {
    send(res, 404, "Not found", "text/plain; charset=utf-8");
    return;
  }
  const ext = path.extname(filePath).toLowerCase();
  const type = MIME[ext] || "application/octet-stream";
  send(res, 200, fs.readFileSync(filePath), type);
});

server.listen(PORT, "localhost", () => {
  console.log(`Counter Cue proxy running at http://localhost:${PORT}`);
  console.log(
    API_KEY
      ? `Gemini model: ${MODEL}`
      : "WARNING: GEMINI_API_KEY missing in .env — AI calls will fail until you add it."
  );
});
