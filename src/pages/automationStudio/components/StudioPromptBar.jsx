import { useState } from "react";
import {
  ArrowRight,
  Check,
  CheckCircle2,
  Loader2,
  SlidersHorizontal,
  Sparkles,
  X,
} from "lucide-react";

import HeroActionButton from "../../../components/UI/HeroActionButton";
import {
  AUTOMATION_CATEGORIES,
  AUTOMATION_DATA_TYPES,
  GENERATION_STAGES,
  STUDIO_EXAMPLE_PROMPTS,
} from "../engine/workflowGenerator";

const SHORT_EXAMPLE_LABELS = {
  "website-leads": "Lead Triage",
  "support-triage": "Support Tickets",
  "spreadsheet-cleanup": "Spreadsheets",
  "email-workflow": "Email Routing",
  "business-process": "Approvals",
};

const StudioPromptBar = ({
  formState,
  onChange,
  onGenerate,
  isOptionsOpen,
  onToggleOptions,
  onCloseOptions,
  isGenerating,
  activeStageIndex,
  highlightTarget,
}) => {
  const [validationError, setValidationError] = useState("");

  const updateField = (field, nextValue) => {
    setValidationError("");
    onChange({ ...formState, [field]: nextValue });
  };

  const toggleDataType = (typeId) => {
    const exists = formState.dataTypes.includes(typeId);
    const next = exists
      ? formState.dataTypes.filter((id) => id !== typeId)
      : [...formState.dataTypes, typeId];
    updateField("dataTypes", next);
  };

  const applyPresetAndGenerate = (preset) => {
    setValidationError("");
    const nextState = {
      prompt: preset.prompt,
      category: preset.category,
      dataTypes: [...preset.dataTypes],
      sourceInput: preset.sourceInput,
      processingGoal: preset.processingGoal,
      desiredOutput: preset.desiredOutput,
    };
    onChange(nextState);
    onCloseOptions();
    onGenerate(nextState);
  };

  const handleSubmit = (event) => {
    event?.preventDefault();
    const hasPrompt = formState.prompt.trim().length >= 6;
    const hasCategory = Boolean(formState.category);
    if (!hasPrompt && !hasCategory) {
      setValidationError(
        "Enter a short workflow description or pick a scenario preset in Options.",
      );
      return;
    }
    setValidationError("");
    onCloseOptions();
    onGenerate(formState);
  };

  const activeFilterCount =
    (formState.category ? 1 : 0) +
    formState.dataTypes.length +
    (formState.sourceInput ? 1 : 0) +
    (formState.processingGoal ? 1 : 0) +
    (formState.desiredOutput ? 1 : 0);

  return (
    <div
      data-prompt-command-bar="true"
      className={`relative z-30 border-b border-white/[0.08] bg-[#041229]/92 px-3 py-2 backdrop-blur-xl transition-all sm:px-4 ${
        highlightTarget === "prompt"
          ? "ring-2 ring-inset ring-cyan-300/85"
          : ""
      }`}
    >
      <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-2 xl:flex-row xl:items-center xl:gap-3">
        {/* Clean Plain-English Prompt Input Bar */}
        <form
          onSubmit={handleSubmit}
          className="flex min-w-0 flex-1 items-center gap-1.5 rounded-xl border border-cyan-300/24 bg-[#030F24]/95 p-1 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] transition-colors focus-within:border-cyan-300/55 sm:gap-2 sm:p-1.5"
        >
          <div className="hidden h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-cyan-300/22 bg-cyan-400/10 text-cyan-300 sm:flex">
            {isGenerating ? (
              <Loader2 size={14} className="animate-spin" />
            ) : (
              <Sparkles size={14} />
            )}
          </div>

          <label htmlFor="automation-requirement-prompt" className="sr-only">
            What would you like to automate?
          </label>
          <input
            id="automation-requirement-prompt"
            type="text"
            maxLength={600}
            value={formState.prompt}
            onChange={(event) => updateField("prompt", event.target.value)}
            placeholder="Describe any task you want to automate (e.g., sort customer emails, qualify leads)..."
            className="min-w-0 flex-1 bg-transparent px-2 py-1 text-[12.5px] text-white placeholder:text-blue-100/45 focus:outline-none sm:text-[13px]"
          />

          <button
            type="button"
            onClick={onToggleOptions}
            aria-expanded={isOptionsOpen}
            className={`inline-flex h-7 shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 text-[11.5px] font-medium transition-colors ${
              isOptionsOpen
                ? "border-cyan-300/45 bg-cyan-400/16 text-white"
                : "border-white/[0.10] bg-white/[0.04] text-blue-100/80 hover:border-cyan-300/35 hover:text-white"
            }`}
          >
            <SlidersHorizontal size={12} className="text-cyan-300" />
            <span className="hidden sm:inline">Customize</span>
            {activeFilterCount > 0 && (
              <span className="rounded-full bg-cyan-300/20 px-1.5 font-mono text-[9.5px] text-cyan-200">
                {activeFilterCount}
              </span>
            )}
          </button>

          <button
            type="submit"
            disabled={isGenerating}
            className="inline-flex h-7 shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg border border-cyan-200/30 bg-gradient-to-r from-[#19D3FF] via-[#1677FF] to-[#7C3CFF] px-3 text-[12px] font-semibold text-white shadow-[0_4px_14px_rgba(22,119,255,0.32)] transition-transform hover:-translate-y-0.5 disabled:opacity-60"
          >
            <span>{isGenerating ? "Building..." : "Generate"}</span>
            <ArrowRight size={12} />
          </button>
        </form>

        {/* Single-Line Non-Wrapping Quick Example Switcher */}
        <div
          data-quick-scenarios="true"
          className="flex shrink-0 items-center gap-1.5 overflow-x-auto pb-0.5 xl:pb-0"
        >
          <span className="shrink-0 text-[11px] font-medium text-blue-100/55">
            Examples:
          </span>
          {STUDIO_EXAMPLE_PROMPTS.map((preset) => {
            const isCurrent =
              formState.category === preset.category && formState.prompt === preset.prompt;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => applyPresetAndGenerate(preset)}
                title={preset.label}
                className={`shrink-0 cursor-pointer whitespace-nowrap rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors ${
                  isCurrent
                    ? "border-cyan-300/50 bg-cyan-400/18 text-white"
                    : "border-white/[0.09] bg-white/[0.03] text-blue-100/75 hover:border-cyan-300/35 hover:text-white"
                }`}
              >
                {SHORT_EXAMPLE_LABELS[preset.id] || preset.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Validation feedback */}
      {validationError && (
        <div className="mx-auto mt-1.5 max-w-[1440px] rounded-lg border border-amber-300/30 bg-[#081A38]/95 px-3 py-1.5 text-[11.5px] text-amber-200">
          {validationError}
        </div>
      )}

      {/* Honest 5-Stage Inline Generation Ribbon */}
      {isGenerating && (
        <div
          role="status"
          aria-live="polite"
          className="mx-auto mt-2 flex max-w-[1440px] flex-wrap items-center gap-2 rounded-xl border border-cyan-300/25 bg-[#031026]/96 px-3.5 py-2 text-[11.5px] text-cyan-100"
        >
          <Loader2 size={13} className="shrink-0 animate-spin text-cyan-300" />
          <span className="font-medium text-white">
            {GENERATION_STAGES[activeStageIndex] || GENERATION_STAGES[0]}
          </span>
          <div className="ml-auto hidden items-center gap-1.5 sm:flex">
            {GENERATION_STAGES.map((stage, idx) => (
              <span
                key={stage}
                title={stage}
                className={`inline-flex items-center gap-1 rounded-full px-1.5 py-0.5 font-mono text-[9px] ${
                  idx < activeStageIndex
                    ? "bg-emerald-400/15 text-emerald-300"
                    : idx === activeStageIndex
                      ? "bg-cyan-400/20 text-cyan-200"
                      : "bg-white/[0.04] text-blue-100/35"
                }`}
              >
                {idx < activeStageIndex ? <CheckCircle2 size={9} /> : idx + 1}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Anchored Customize Popover Drawer (never crushes canvas layout) */}
      {isOptionsOpen && (
        <div
          data-prompt-drawer="true"
          className="absolute left-1/2 top-full z-50 mt-2 flex max-h-[min(66dvh,470px)] w-[min(740px,calc(100vw-1.5rem))] -translate-x-1/2 flex-col overflow-hidden rounded-2xl border border-cyan-300/28 bg-[#04132C]/98 text-white shadow-[0_28px_75px_rgba(0,0,0,0.72)] backdrop-blur-2xl"
        >
          <div className="flex shrink-0 items-center justify-between gap-2 border-b border-white/[0.08] px-4 py-3 sm:px-5">
            <div>
              <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-cyan-300/90">
                Configure Workflow Requirement
              </span>
              <p className="mt-0.5 text-[11.5px] text-blue-100/60">
                Choose a scenario preset or tailor categories, data types, and flow details.
              </p>
            </div>
            <button
              type="button"
              onClick={onCloseOptions}
              aria-label="Close requirement options"
              className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg border border-white/[0.09] bg-white/[0.04] text-blue-100/75 hover:text-white"
            >
              <X size={14} />
            </button>
          </div>

          <div className="studio-scroll flex-1 overflow-y-auto px-4 py-3.5 sm:px-5">

          {/* Quick Scenario Presets */}
          <div className="mt-3.5">
            <span className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-blue-200/60">
              Quick Scenarios (Auto-Generates Workflow)
            </span>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {STUDIO_EXAMPLE_PROMPTS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => applyPresetAndGenerate(preset)}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-cyan-300/22 bg-[#071D40] px-3 py-1.5 text-[11.5px] font-medium text-cyan-100 transition-colors hover:border-cyan-300/50 hover:bg-[#0D2C5F] hover:text-white"
                >
                  <Sparkles size={11} className="text-cyan-300" />
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          {/* Detailed Prompt Textarea */}
          <div className="mt-4">
            <label
              htmlFor="automation-requirement-detail"
              className="block font-mono text-[9.5px] uppercase tracking-[0.16em] text-blue-200/60"
            >
              Detailed Requirement Description
            </label>
            <textarea
              id="automation-requirement-detail"
              rows={2}
              maxLength={600}
              value={formState.prompt}
              onChange={(event) => updateField("prompt", event.target.value)}
              placeholder="Example: Whenever someone submits a contact form, validate their details, check for duplicates, score urgency, assign to sales, and prepare a follow-up draft..."
              className="mt-1.5 w-full resize-none rounded-xl border border-white/[0.10] bg-[#030E22] px-3 py-2 text-[12.5px] leading-5 text-white placeholder:text-blue-100/35 focus:border-cyan-300/50 focus:outline-none"
            />
          </div>

          {/* Categories */}
          <div className="mt-4">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-blue-200/60">
                Automation Category (Optional)
              </span>
              {formState.category && (
                <button
                  type="button"
                  onClick={() => updateField("category", "")}
                  className="cursor-pointer text-[10.5px] text-cyan-300 hover:text-white"
                >
                  Clear
                </button>
              )}
            </div>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {AUTOMATION_CATEGORIES.map((category) => {
                const selected = formState.category === category.id;
                return (
                  <button
                    key={category.id}
                    type="button"
                    aria-pressed={selected}
                    onClick={() =>
                      updateField("category", selected ? "" : category.id)
                    }
                    className={`cursor-pointer rounded-lg border px-2.5 py-1 text-[11px] font-medium transition-colors ${
                      selected
                        ? "border-cyan-300/55 bg-cyan-400/18 text-white"
                        : "border-white/[0.08] bg-[#061736] text-blue-100/70 hover:border-cyan-300/30 hover:text-white"
                    }`}
                  >
                    {category.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Data Types */}
          <div className="mt-4">
            <span className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-blue-200/60">
              Synthetic Data Types (Optional)
            </span>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {AUTOMATION_DATA_TYPES.map((item) => {
                const selected = formState.dataTypes.includes(item.id);
                return (
                  <button
                    key={item.id}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => toggleDataType(item.id)}
                    className={`inline-flex cursor-pointer items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors ${
                      selected
                        ? "border-cyan-300/50 bg-cyan-400/16 text-white"
                        : "border-white/[0.08] bg-[#030F24] text-blue-100/65 hover:border-cyan-300/30 hover:text-white"
                    }`}
                  >
                    {selected && <Check size={10} className="text-cyan-300" />}
                    {item.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Optional Input / Processing / Output overrides */}
          <div className="mt-4 grid gap-2.5 sm:grid-cols-3">
            <div>
              <label
                htmlFor="studio-opt-input"
                className="block font-mono text-[9.5px] uppercase tracking-[0.14em] text-blue-200/60"
              >
                Input Source
              </label>
              <input
                id="studio-opt-input"
                type="text"
                maxLength={180}
                value={formState.sourceInput}
                onChange={(e) => updateField("sourceInput", e.target.value)}
                placeholder="e.g., Website contact form"
                className="mt-1 w-full rounded-lg border border-white/[0.10] bg-[#030E22] px-2.5 py-1.5 text-[11.5px] text-white placeholder:text-blue-100/35 focus:border-cyan-300/45 focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="studio-opt-process"
                className="block font-mono text-[9.5px] uppercase tracking-[0.14em] text-blue-200/60"
              >
                Processing Goal
              </label>
              <input
                id="studio-opt-process"
                type="text"
                maxLength={200}
                value={formState.processingGoal}
                onChange={(e) => updateField("processingGoal", e.target.value)}
                placeholder="e.g., Validate & score urgency"
                className="mt-1 w-full rounded-lg border border-white/[0.10] bg-[#030E22] px-2.5 py-1.5 text-[11.5px] text-white placeholder:text-blue-100/35 focus:border-cyan-300/45 focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="studio-opt-output"
                className="block font-mono text-[9.5px] uppercase tracking-[0.14em] text-blue-200/60"
              >
                Expected Output
              </label>
              <input
                id="studio-opt-output"
                type="text"
                maxLength={200}
                value={formState.desiredOutput}
                onChange={(e) => updateField("desiredOutput", e.target.value)}
                placeholder="e.g., CRM record + draft reply"
                className="mt-1 w-full rounded-lg border border-white/[0.10] bg-[#030E22] px-2.5 py-1.5 text-[11.5px] text-white placeholder:text-blue-100/35 focus:border-cyan-300/45 focus:outline-none"
              />
            </div>
          </div>

          {/* Sticky Drawer Footer — always visible even on compact laptop screens */}
          </div>
          <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-t border-white/[0.08] bg-[#030F24]/96 px-4 py-3 sm:px-5">
            <span className="text-[11px] text-blue-100/55">
              Do not enter passwords, API keys, or real private customer records.
            </span>
            <HeroActionButton
              label="Generate My Automation Preview"
              icon={ArrowRight}
              onClick={handleSubmit}
              variant="primary"
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default StudioPromptBar;
