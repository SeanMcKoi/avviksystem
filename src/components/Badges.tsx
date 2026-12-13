import type { AiSource } from "../ai";
import type { Severity, Status } from "../types";

const SEVERITY_COLORS: Record<Severity, string> = {
  Kritisk: "bg-red-100 text-red-800",
  Medium: "bg-amber-100 text-amber-800",
  Lav: "bg-panel text-primary-dark ring-1 ring-sage",
  Info: "bg-panel text-ink",
};

const STATUS_DOTS: Record<Status, { dot: string; label: string }> = {
  Mottatt: { dot: "bg-sage", label: "Mottatt" },
  "Under behandling": { dot: "bg-yellow-400", label: "Under behandling" },
  Lukket: { dot: "bg-green-600", label: "Ferdig behandlet" },
};

export function SeverityBadge({ value }: { value: Severity }) {
  return (
    <span
      className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${SEVERITY_COLORS[value]}`}
    >
      {value}
    </span>
  );
}

export function StatusDot({ value }: { value: Status }) {
  const { dot, label } = STATUS_DOTS[value];

  return (
    <span className="flex items-center gap-2 italic">
      <span className={`size-3 rounded-full ${dot}`} />
      {label}
    </span>
  );
}

export function AiSourceBadge({ source }: { source: AiSource }) {
  return (
    <span
      title={
        source === "OpenAI"
          ? "Analysert av OpenAI via server.ts"
          : "Backenden svarte ikke, så demoen brukte simulert AI"
      }
      className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
        source === "OpenAI" ? "bg-primary text-white" : "bg-panel text-ink"
      }`}
    >
      {source === "OpenAI" ? "OpenAI" : "Simulert AI"}
    </span>
  );
}
