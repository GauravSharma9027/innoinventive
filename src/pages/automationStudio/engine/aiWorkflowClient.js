import {
  generateAutomationBlueprint,
  normalizeAiBlueprint,
} from "./workflowGenerator";

const CLIENT_TIMEOUT_MS = 32000;

/**
 * Requests a dynamically designed automation workflow (with custom step count,
 * realistic dummy data, and simulated step/pipeline code) from our server-side
 * Gemini API endpoint (`/api/generate-workflow`).
 *
 * Automatically falls back to the local smart template engine if the server API
 * key is not configured yet, rate-limited, or temporarily unreachable — ensuring
 * Automation Studio stays 100% functional without errors.
 */
export async function requestAiAutomationBlueprint(formState, { signal } = {}) {
  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), CLIENT_TIMEOUT_MS);

  const forwardAbort = () => controller.abort();
  if (signal) {
    if (signal.aborted) {
      window.clearTimeout(timeoutId);
      throw new DOMException("Aborted", "AbortError");
    }
    signal.addEventListener("abort", forwardAbort, { once: true });
  }

  try {
    const response = await fetch("/api/generate-workflow", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        prompt: formState?.prompt || "",
        category: formState?.category || "",
        dataTypes: Array.isArray(formState?.dataTypes) ? formState.dataTypes : [],
        sourceInput: formState?.sourceInput || "",
        processingGoal: formState?.processingGoal || "",
        desiredOutput: formState?.desiredOutput || "",
      }),
      signal: controller.signal,
    });

    let data = null;
    try {
      data = await response.json();
    } catch {
      data = null;
    }

    if (response.ok && data?.ok && data?.workflow) {
      const blueprint = normalizeAiBlueprint(data.workflow, formState, {
        model: data.model,
      });
      return {
        blueprint,
        source: "gemini-ai",
        model: blueprint.aiModel,
        notice: "",
      };
    }

    // Graceful fallback when key isn't set yet or Gemini temporarily fails
    const fallbackBlueprint = generateAutomationBlueprint(formState);
    fallbackBlueprint.generationSource = "local-fallback";

    const code = data?.code || (response.status === 404 ? "API_UNAVAILABLE" : "AI_FALLBACK");
    const notice =
      code === "AI_NOT_CONFIGURED"
        ? "Add GEMINI_API_KEY in .env.local or Vercel Environment Variables to enable live Gemini AI generation. Showing smart local simulation."
        : code === "RATE_LIMITED"
          ? "AI request limit reached briefly — showing smart local simulation."
          : "Live AI was temporarily unavailable — showing smart local simulation.";

    return {
      blueprint: fallbackBlueprint,
      source: "local-fallback",
      model: null,
      fallbackCode: code,
      notice,
    };
  } catch (err) {
    // Re-throw caller-initiated cancellation so stale requests don't overwrite newer ones
    if (signal?.aborted) {
      throw err;
    }

    const fallbackBlueprint = generateAutomationBlueprint(formState);
    fallbackBlueprint.generationSource = "local-fallback";

    return {
      blueprint: fallbackBlueprint,
      source: "local-fallback",
      model: null,
      fallbackCode: err?.name === "AbortError" ? "AI_TIMEOUT" : "NETWORK_ERROR",
      notice:
        err?.name === "AbortError"
          ? "AI took too long to respond — showing smart local simulation."
          : "Could not reach the AI endpoint — showing smart local simulation.",
    };
  } finally {
    window.clearTimeout(timeoutId);
    if (signal) {
      signal.removeEventListener("abort", forwardAbort);
    }
  }
}
