import { checkRateLimit, generateWorkflowWithGemini } from "./_lib/geminiWorkflow.js";

function readJsonBody(req) {
  if (req.body && typeof req.body === "object") {
    return Promise.resolve(req.body);
  }
  if (typeof req.body === "string") {
    try {
      return Promise.resolve(JSON.parse(req.body));
    } catch {
      return Promise.resolve(null);
    }
  }
  return new Promise((resolve) => {
    let raw = "";
    req.on("data", (chunk) => {
      raw += chunk;
      if (raw.length > 64_000) {
        req.destroy();
        resolve(null);
      }
    });
    req.on("end", () => {
      try {
        resolve(raw ? JSON.parse(raw) : {});
      } catch {
        resolve(null);
      }
    });
    req.on("error", () => resolve(null));
  });
}

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("Content-Type", "application/json; charset=utf-8");

  if (req.method === "OPTIONS") {
    res.statusCode = 204;
    res.end();
    return;
  }

  if (req.method !== "POST") {
    res.statusCode = 405;
    res.end(JSON.stringify({ ok: false, error: "Method not allowed. Use POST." }));
    return;
  }

  const forwarded = req.headers?.["x-forwarded-for"];
  const clientIp =
    (typeof forwarded === "string" ? forwarded.split(",")[0].trim() : "") ||
    req.socket?.remoteAddress ||
    "unknown";

  const limit = checkRateLimit(clientIp);
  if (!limit.allowed) {
    res.setHeader("Retry-After", String(limit.retryAfterSec));
    res.statusCode = 429;
    res.end(
      JSON.stringify({
        ok: false,
        code: "RATE_LIMITED",
        fallback: true,
        error: "Too many workflow generation requests. Please wait a moment and try again.",
      }),
    );
    return;
  }

  const payload = await readJsonBody(req);
  if (!payload || typeof payload !== "object") {
    res.statusCode = 400;
    res.end(JSON.stringify({ ok: false, code: "INVALID_JSON", error: "Invalid JSON request body." }));
    return;
  }

  const result = await generateWorkflowWithGemini(payload);
  res.statusCode = result.status || (result.ok ? 200 : 500);
  res.end(JSON.stringify(result));
}
