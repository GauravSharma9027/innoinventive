import {
  Bell,
  Cpu,
  Database,
  FileCheck2,
  GitBranch,
  Inbox,
  Send,
  Sparkles,
  Waypoints,
} from "lucide-react";

export const NODE_VISUALS = {
  trigger: {
    label: "Trigger",
    icon: Inbox,
    accentBar: "from-cyan-400 via-sky-400 to-blue-500",
    badgeClass: "border-cyan-300/30 bg-cyan-400/12 text-cyan-200",
    dotClass: "bg-cyan-300",
    iconRing: "border-cyan-300/30 bg-cyan-400/10 text-cyan-200",
  },
  input: {
    label: "Data Input",
    icon: Database,
    accentBar: "from-sky-400 via-cyan-400 to-blue-500",
    badgeClass: "border-sky-300/30 bg-sky-400/12 text-sky-200",
    dotClass: "bg-sky-300",
    iconRing: "border-sky-300/30 bg-sky-400/10 text-sky-200",
  },
  validation: {
    label: "Validation",
    icon: FileCheck2,
    accentBar: "from-teal-300 via-cyan-400 to-sky-500",
    badgeClass: "border-teal-300/30 bg-teal-400/12 text-teal-200",
    dotClass: "bg-teal-300",
    iconRing: "border-teal-300/30 bg-teal-400/10 text-teal-200",
  },
  classification: {
    label: "AI Classification",
    icon: Sparkles,
    accentBar: "from-violet-400 via-indigo-400 to-cyan-400",
    badgeClass: "border-violet-300/30 bg-violet-400/14 text-violet-200",
    dotClass: "bg-violet-300",
    iconRing: "border-violet-300/30 bg-violet-400/12 text-violet-200",
  },
  decision: {
    label: "Decision",
    icon: GitBranch,
    accentBar: "from-amber-300 via-orange-400 to-violet-400",
    badgeClass: "border-amber-300/30 bg-amber-400/12 text-amber-200",
    dotClass: "bg-amber-300",
    iconRing: "border-amber-300/30 bg-amber-400/10 text-amber-200",
  },
  transformation: {
    label: "Transformation",
    icon: Cpu,
    accentBar: "from-blue-400 via-indigo-400 to-cyan-400",
    badgeClass: "border-blue-300/30 bg-blue-400/14 text-blue-200",
    dotClass: "bg-blue-300",
    iconRing: "border-blue-300/30 bg-blue-400/12 text-blue-200",
  },
  routing: {
    label: "Routing",
    icon: Waypoints,
    accentBar: "from-cyan-300 via-blue-400 to-violet-500",
    badgeClass: "border-cyan-300/30 bg-blue-500/14 text-cyan-100",
    dotClass: "bg-blue-400",
    iconRing: "border-cyan-300/25 bg-blue-500/12 text-cyan-200",
  },
  notification: {
    label: "Notification Preview",
    icon: Bell,
    accentBar: "from-indigo-400 via-violet-400 to-fuchsia-400",
    badgeClass: "border-indigo-300/30 bg-indigo-400/14 text-indigo-200",
    dotClass: "bg-indigo-300",
    iconRing: "border-indigo-300/30 bg-indigo-400/12 text-indigo-200",
  },
  output: {
    label: "Output",
    icon: Send,
    accentBar: "from-emerald-300 via-teal-400 to-cyan-400",
    badgeClass: "border-emerald-300/35 bg-emerald-400/14 text-emerald-200",
    dotClass: "bg-emerald-300",
    iconRing: "border-emerald-300/30 bg-emerald-400/12 text-emerald-200",
  },
};

export function getNodeVisual(type) {
  return NODE_VISUALS[type] || NODE_VISUALS.transformation;
}
