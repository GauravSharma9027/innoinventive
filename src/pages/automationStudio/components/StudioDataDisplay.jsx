import { useState } from "react";
import { Code2, Table2 } from "lucide-react";

function formatFieldLabel(key) {
  return String(key)
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .replace(/[_-]+/g, " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

function renderFormattedValue(value) {
  if (value === null || value === undefined) {
    return <span className="text-blue-100/45">—</span>;
  }

  if (typeof value === "boolean") {
    return (
      <span
        className={`inline-flex items-center rounded-full border px-2 py-0.5 font-mono text-[10px] font-medium ${
          value
            ? "border-emerald-300/35 bg-emerald-400/12 text-emerald-200"
            : "border-white/[0.12] bg-white/[0.05] text-blue-100/70"
        }`}
      >
        {value ? "Yes" : "No"}
      </span>
    );
  }

  if (Array.isArray(value)) {
    if (value.length === 0) {
      return <span className="text-blue-100/45">Empty list</span>;
    }
    return (
      <div className="flex flex-wrap gap-1">
        {value.map((item, idx) => (
          <span
            key={`${idx}-${String(item)}`}
            className="rounded-md border border-cyan-300/20 bg-cyan-400/[0.08] px-1.5 py-0.5 text-[11px] text-cyan-100"
          >
            {typeof item === "object" ? JSON.stringify(item) : String(item)}
          </span>
        ))}
      </div>
    );
  }

  if (typeof value === "object") {
    return (
      <div className="space-y-1 rounded-lg border border-white/[0.06] bg-[#041126] p-2">
        {Object.entries(value).map(([k, v]) => (
          <div key={k} className="flex flex-wrap items-baseline justify-between gap-2 text-[11px]">
            <span className="text-blue-200/60">{formatFieldLabel(k)}</span>
            <span className="break-words text-right text-blue-50/90">
              {typeof v === "object" ? JSON.stringify(v) : String(v)}
            </span>
          </div>
        ))}
      </div>
    );
  }

  return <span className="break-words text-[12px] leading-5 text-blue-50/92">{String(value)}</span>;
}

const StudioDataDisplay = ({ title, data, maxHeightClass = "max-h-[210px]" }) => {
  const [viewMode, setViewMode] = useState("visual"); // visual | json

  if (!data || typeof data !== "object") {
    return <p className="text-[11.5px] text-blue-100/45">No synthetic payload defined.</p>;
  }

  const entries = Object.entries(data);

  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between gap-2">
        {title ? (
          <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.15em] text-blue-200/65">
            {title}
          </span>
        ) : (
          <span className="font-mono text-[10px] text-blue-200/55">
            {entries.length} {entries.length === 1 ? "field" : "fields"}
          </span>
        )}

        <div className="inline-flex items-center rounded-lg border border-white/[0.09] bg-[#030D20] p-0.5">
          <button
            type="button"
            onClick={() => setViewMode("visual")}
            aria-pressed={viewMode === "visual"}
            className={`inline-flex cursor-pointer items-center gap-1 rounded-md px-2 py-0.5 text-[10px] font-medium transition-colors ${
              viewMode === "visual"
                ? "bg-cyan-400/18 text-white"
                : "text-blue-100/55 hover:text-white"
            }`}
          >
            <Table2 size={10} />
            Readable
          </button>
          <button
            type="button"
            onClick={() => setViewMode("json")}
            aria-pressed={viewMode === "json"}
            className={`inline-flex cursor-pointer items-center gap-1 rounded-md px-2 py-0.5 text-[10px] font-medium transition-colors ${
              viewMode === "json"
                ? "bg-cyan-400/18 text-white"
                : "text-blue-100/55 hover:text-white"
            }`}
          >
            <Code2 size={10} />
            JSON
          </button>
        </div>
      </div>

      {viewMode === "visual" ? (
        <div
          className={`studio-scroll ${maxHeightClass} space-y-1.5 overflow-y-auto rounded-xl border border-white/[0.08] bg-[#030E22]/90 p-2.5`}
        >
          {entries.map(([key, val]) => (
            <div
              key={key}
              className="rounded-lg border border-white/[0.05] bg-white/[0.025] px-2.5 py-2"
            >
              <div className="font-mono text-[9.5px] uppercase tracking-[0.12em] text-cyan-200/70">
                {formatFieldLabel(key)}
              </div>
              <div className="mt-0.5">{renderFormattedValue(val)}</div>
            </div>
          ))}
        </div>
      ) : (
        <pre
          className={`studio-scroll ${maxHeightClass} overflow-auto rounded-xl border border-white/[0.07] bg-[#030D20] p-3 font-mono text-[10.5px] leading-5 text-cyan-100/85`}
        >
          {JSON.stringify(data, null, 2)}
        </pre>
      )}
    </div>
  );
};

export default StudioDataDisplay;
