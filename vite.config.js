import react from "@vitejs/plugin-react";
import { defineConfig, loadEnv } from "vite";
import tailwindcss from "@tailwindcss/vite";
import { generateWorkflowWithGemini } from "./api/_lib/geminiWorkflow.js";

function createStudioAiApiMiddleware(env) {
  return async function studioAiApiMiddleware(req, res, next) {
    const pathname = (req.url || "").split("?")[0];
    if (pathname !== "/api/generate-workflow") {
      next();
      return;
    }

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

    let raw = "";
    req.on("data", (chunk) => {
      raw += chunk;
    });
    req.on("end", async () => {
      let payload = null;
      try {
        payload = raw ? JSON.parse(raw) : {};
      } catch {
        res.statusCode = 400;
        res.end(JSON.stringify({ ok: false, code: "INVALID_JSON", error: "Invalid JSON body." }));
        return;
      }

      const result = await generateWorkflowWithGemini(payload, {
        apiKey: env.GEMINI_API_KEY || process.env.GEMINI_API_KEY || "",
        model: env.GEMINI_MODEL || process.env.GEMINI_MODEL || "",
      });

      res.statusCode = result.status || (result.ok ? 200 : 500);
      res.end(JSON.stringify(result));
    });
  };
}

function studioAiApiPlugin(env) {
  return {
    name: "innoinventive-studio-ai-api",
    configureServer(server) {
      server.middlewares.use(createStudioAiApiMiddleware(env));
    },
    configurePreviewServer(server) {
      server.middlewares.use(createStudioAiApiMiddleware(env));
    },
  };
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  // Server-only env load ("" prefix) keeps GEMINI_API_KEY strictly in Node middleware, never exposed to browser bundle.
  const serverEnv = loadEnv(mode, process.cwd(), "");

  return {
    plugins: [react(), tailwindcss(), studioAiApiPlugin(serverEnv)],
  };
});
