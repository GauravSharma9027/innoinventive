const APPROVED_NODE_TYPES = [
  "trigger",
  "input",
  "validation",
  "classification",
  "decision",
  "transformation",
  "routing",
  "notification",
  "output",
];

const DEFAULT_GEMINI_MODEL = "gemini-2.5-flash";
const FALLBACK_GEMINI_MODELS = ["gemini-2.5-flash", "gemini-2.0-flash"];
const REQUEST_TIMEOUT_MS = 28000;

// Lightweight per-process rate limiter (best-effort protection against bursts on serverless instances)
const RATE_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX = 20;
const rateBuckets = new Map();

export function checkRateLimit(clientKey = "anonymous") {
  const now = Date.now();
  const entry = rateBuckets.get(clientKey);
  if (!entry || now > entry.resetAt) {
    rateBuckets.set(clientKey, { count: 1, resetAt: now + RATE_WINDOW_MS });
    return { allowed: true, remaining: RATE_LIMIT_MAX - 1 };
  }
  if (entry.count >= RATE_LIMIT_MAX) {
    return {
      allowed: false,
      remaining: 0,
      retryAfterSec: Math.max(1, Math.ceil((entry.resetAt - now) / 1000)),
    };
  }
  entry.count += 1;
  return { allowed: true, remaining: RATE_LIMIT_MAX - entry.count };
}

function cleanInput(value, maxLen = 600) {
  if (typeof value !== "string") return "";
  return value.replace(/[<>]/g, "").replace(/\s+/g, " ").trim().slice(0, maxLen);
}

const SYSTEM_INSTRUCTION = `You are InnoInventive's Principal Automation Architect.
Your job is to design a complete, realistic, end-to-end business automation workflow tailored specifically to the user's requirement — running strictly in a SAFE DUMMY SIMULATION SANDBOX.

CRITICAL RULES:
1. Dynamic Node Count: Choose the exact right number of steps (between 4 and 10 nodes) that genuinely solves the user's request end-to-end. Simple flows should use 4–6 nodes; rich multi-system workflows (with validation, AI analysis, approvals, database/CRM sync, billing, alerts, or reporting) should use 7–10 nodes.
2. Strict Approved Node Types ONLY: Every node's "type" MUST be one of:
   "trigger", "input", "validation", "classification", "decision", "transformation", "routing", "notification", "output".
   - The first node MUST be "trigger".
   - The final node MUST be "output".
3. 100% Dummy / Synthetic Data ONLY:
   - Invent realistic fake sample data matching the user's exact business domain (e.g., fake customer names like "Aarav Mehta", fake emails like "sample.client@example.com", fake IDs like "INV-2026-0412").
   - NEVER use real personal info, real API keys, real passwords, or real webhook URLs.
   - Data MUST flow logically from step 1 to the final step: each step's "inputPreview" should reflect what arrives from the previous step, and its "outputPreview" should show the enriched/transformed data it produces.
   - Keep "inputPreview" and "outputPreview" as concise JSON objects with 2–6 clear flat or lightly nested fields so they read cleanly in a UI inspector.
4. Realistic Dummy Automation Code per Step:
   - For EVERY node, generate a clean, concise "codeSnippet" (6–14 lines of readable JavaScript) illustrating how that step processes the payload using mock/simulated helpers (e.g., async function stepName(input, sandbox) { ... return output; }).
   - Mark clearly that it uses simulated adapters only (no live fetch/SMTP/DB calls).
5. Plain-English Clarity:
   - Write crisp, human-friendly node labels (2–4 words), concise 1-sentence "purpose", short 1–2 word "edgeLabel" (for the arrow to the next step), 2–3 clear "rules", and a 1-sentence "logMessage" describing what happened during the simulated run.
6. Return ONLY valid JSON matching the exact requested schema — no markdown fences, no commentary.`;

function buildUserPrompt(payload) {
  const prompt = cleanInput(payload?.prompt, 800);
  const category = cleanInput(payload?.category, 80);
  const dataTypes = Array.isArray(payload?.dataTypes)
    ? payload.dataTypes.map((item) => cleanInput(String(item), 60)).filter(Boolean)
    : [];
  const sourceInput = cleanInput(payload?.sourceInput, 200);
  const processingGoal = cleanInput(payload?.processingGoal, 240);
  const desiredOutput = cleanInput(payload?.desiredOutput, 240);

  return `Design a complete simulated automation workflow for this business requirement:

USER REQUIREMENT:
"${prompt || "Automate our core incoming business workflow with validation, smart classification, routing, and final summary output."}"

OPTIONAL CONTEXT:
- Preferred Category: ${category || "Auto-detect from requirement"}
- Selected Data Types: ${dataTypes.length > 0 ? dataTypes.join(", ") : "Auto-select relevant dummy fields"}
- Starting Trigger / Input: ${sourceInput || "Auto-infer from requirement"}
- Processing Goal: ${processingGoal || "Auto-infer from requirement"}
- Desired Final Output: ${desiredOutput || "Auto-infer from requirement"}

Return a SINGLE JSON object with this exact structure:
{
  "title": "Short descriptive workflow title (max 55 chars)",
  "categoryLabel": "Domain label e.g. E-Commerce & Orders",
  "domain": "kebab-case-slug",
  "requirementSummary": "1-sentence plain-English summary of what this automation does",
  "triggerSummary": "1-sentence description of what starts this flow",
  "decisionLogic": "1-sentence summary of the key branching or scoring logic",
  "outputSummary": "1-sentence summary of the final simulated outcome",
  "manualTasksSimplified": ["Task 1 eliminated", "Task 2 eliminated", "Task 3 eliminated"],
  "sampleInput": { "exampleField": "realistic dummy value" },
  "nodes": [
    {
      "id": "node-1",
      "type": "trigger",
      "label": "Short Step Name",
      "shortLabel": "1-2 words",
      "purpose": "Clear 1-sentence plain-English explanation of what this step does.",
      "edgeLabel": "1-2 word arrow label",
      "rules": ["Clear rule 1", "Clear rule 2"],
      "inputPreview": { "key": "value" },
      "outputPreview": { "key": "value" },
      "logMessage": "1-sentence simulated execution log message.",
      "codeSnippet": "// Safe sandbox handler (dummy data only)\\nexport async function runStep(input, sandbox) {\\n  return sandbox.mockResult(input);\\n}"
    }
  ]
}`;
}

function extractJsonObject(rawText) {
  if (typeof rawText !== "string" || !rawText.trim()) {
    throw new Error("Empty response from AI model.");
  }
  const trimmed = rawText.trim();

  // Direct parse first
  try {
    return JSON.parse(trimmed);
  } catch {
    // Strip markdown code fences if the model wrapped its JSON
    const fenceMatch = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
    if (fenceMatch?.[1]) {
      return JSON.parse(fenceMatch[1].trim());
    }
    const firstBrace = trimmed.indexOf("{");
    const lastBrace = trimmed.lastIndexOf("}");
    if (firstBrace !== -1 && lastBrace > firstBrace) {
      return JSON.parse(trimmed.slice(firstBrace, lastBrace + 1));
    }
    throw new Error("AI returned non-JSON output.");
  }
}

async function callGeminiModel({ apiKey, model, userPrompt }) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;
    const response = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": apiKey,
      },
      body: JSON.stringify({
        systemInstruction: {
          parts: [{ text: SYSTEM_INSTRUCTION }],
        },
        contents: [
          {
            role: "user",
            parts: [{ text: userPrompt }],
          },
        ],
        generationConfig: {
          temperature: 0.45,
          topP: 0.9,
          maxOutputTokens: 8192,
          responseMimeType: "application/json",
        },
      }),
      signal: controller.signal,
    });

    const bodyText = await response.text();
    let parsedBody = null;
    try {
      parsedBody = JSON.parse(bodyText);
    } catch {
      parsedBody = null;
    }

    if (!response.ok) {
      const apiErrMsg =
        parsedBody?.error?.message || `Gemini HTTP ${response.status}`;
      const error = new Error(apiErrMsg);
      error.status = response.status;
      throw error;
    }

    const parts = parsedBody?.candidates?.[0]?.content?.parts || [];
    const combinedText = parts
      .map((part) => (typeof part?.text === "string" ? part.text : ""))
      .join("\n")
      .trim();

    const workflowJson = extractJsonObject(combinedText);
    if (!workflowJson || !Array.isArray(workflowJson.nodes) || workflowJson.nodes.length < 3) {
      throw new Error("AI workflow payload did not contain enough valid steps.");
    }

    // Light server-side sanity guard before sending to client
    workflowJson.nodes = workflowJson.nodes.slice(0, 12).map((node, index) => ({
      ...node,
      id: typeof node?.id === "string" && node.id.trim() ? node.id.trim() : `ai-node-${index + 1}`,
      type: APPROVED_NODE_TYPES.includes(node?.type) ? node.type : "transformation",
    }));

    return { workflow: workflowJson, model };
  } finally {
    clearTimeout(timeoutId);
  }
}

export async function generateWorkflowWithGemini(payload, options = {}) {
  const apiKey = (options.apiKey ?? process.env.GEMINI_API_KEY ?? "").trim();
  if (!apiKey) {
    return {
      ok: false,
      status: 503,
      code: "AI_NOT_CONFIGURED",
      fallback: true,
      error: "GEMINI_API_KEY is not configured on the server yet.",
    };
  }

  const prompt = cleanInput(payload?.prompt, 800);
  const category = cleanInput(payload?.category, 80);
  if (prompt.length < 4 && !category) {
    return {
      ok: false,
      status: 400,
      code: "INVALID_PROMPT",
      fallback: false,
      error: "Please enter a short automation description or pick a category.",
    };
  }

  const preferredModel = (
    options.model ??
    process.env.GEMINI_MODEL ??
    DEFAULT_GEMINI_MODEL
  ).trim();

  const modelsToTry = [
    preferredModel,
    ...FALLBACK_GEMINI_MODELS.filter((m) => m !== preferredModel),
  ];

  const userPrompt = buildUserPrompt(payload);
  let lastError = null;

  for (const model of modelsToTry) {
    try {
      const result = await callGeminiModel({ apiKey, model, userPrompt });
      return {
        ok: true,
        status: 200,
        model: result.model,
        workflow: result.workflow,
      };
    } catch (err) {
      lastError = err;
      // Only retry next fallback model when model is unavailable/not-found/overloaded
      const retryable = err?.status === 404 || err?.status === 503 || err?.status === 429;
      if (!retryable) {
        break;
      }
    }
  }

  const isTimeout = lastError?.name === "AbortError";
  return {
    ok: false,
    status: isTimeout ? 504 : 502,
    code: isTimeout ? "AI_TIMEOUT" : "AI_UPSTREAM_ERROR",
    fallback: true,
    error: lastError?.message || "Could not reach Gemini AI right now.",
  };
}
