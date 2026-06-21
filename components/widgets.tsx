"use client";

import type {
  DashboardTile,
  LogPanel,
  Priority,
  Verdict,
} from "@/lib/types";

const STATUS_COLOR: Record<string, string> = {
  ok: "var(--ok)",
  warn: "var(--warn)",
  error: "var(--error)",
  info: "var(--info)",
};

const SOURCE_BADGE: Record<string, { bg: string; label: string }> = {
  Intune: { bg: "#0b5cab", label: "Intune" },
  "Entra ID": { bg: "#5b3fb3", label: "Entra ID" },
  Nexthink: { bg: "#0e7a6b", label: "Nexthink" },
  "AWS Console": { bg: "#b25c00", label: "AWS" },
  "M365 Admin": { bg: "#d83b01", label: "M365" },
  Exchange: { bg: "#0f6cbd", label: "Exchange" },
  Teams: { bg: "#4b53bc", label: "Teams" },
  SharePoint: { bg: "#0a7c6b", label: "SharePoint" },
  OneDrive: { bg: "#0364b8", label: "OneDrive" },
  Purview: { bg: "#7b34b5", label: "Purview" },
  Workday: { bg: "#0875a8", label: "Workday" },
  "Cisco IOS": { bg: "#1ba0d7", label: "Cisco IOS" },
  Switch: { bg: "#0f6f8a", label: "Switch" },
};

export function SourceBadge({ source }: { source: string }) {
  const cfg = SOURCE_BADGE[source] ?? { bg: "#334155", label: source };
  return (
    <span
      className="rounded px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-white"
      style={{ background: cfg.bg }}
    >
      {cfg.label}
    </span>
  );
}

export function PriorityTag({ priority }: { priority: Priority }) {
  const map: Record<Priority, { c: string; label: string }> = {
    P1: { c: "var(--error)", label: "P1 · Critical" },
    P2: { c: "var(--warn)", label: "P2 · High" },
    P3: { c: "var(--info)", label: "P3 · Medium" },
    P4: { c: "var(--muted)", label: "P4 · Low" },
  };
  const cfg = map[priority];
  return (
    <span
      className="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold"
      style={{ borderColor: cfg.c, color: cfg.c }}
    >
      <span
        className="h-1.5 w-1.5 rounded-full"
        style={{ background: cfg.c }}
      />
      {cfg.label}
    </span>
  );
}

export function DashboardGrid({ tiles }: { tiles: DashboardTile[] }) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-2 lg:grid-cols-4">
      {tiles.map((t, i) => {
        const color = t.status ? STATUS_COLOR[t.status] : "var(--muted)";
        return (
          <div
            key={i}
            className="rounded-xl border border-border bg-panel-2 p-3"
            style={{ boxShadow: `inset 3px 0 0 ${color}` }}
          >
            <div className="mb-2 flex items-center justify-between">
              <SourceBadge source={t.source} />
              <span
                className="h-2 w-2 rounded-full"
                style={{ background: color }}
              />
            </div>
            <div
              className="font-mono text-xl font-bold leading-tight"
              style={{ color }}
            >
              {t.value}
            </div>
            <div className="mt-1 text-xs font-medium text-foreground/80">
              {t.label}
            </div>
            {t.hint && (
              <div className="mt-0.5 text-[11px] text-muted">{t.hint}</div>
            )}
          </div>
        );
      })}
    </div>
  );
}

const LOG_PREFIX: Record<LogPanel["kind"], string> = {
  "event-log": "▸",
  powershell: "PS",
  json: "{}",
  error: "✕",
  terminal: "$",
};

function colorizeLine(line: string): string {
  // Lightweight semantic coloring for log readability.
  if (/error|fail|denied|blocked|not found|0x8|violation|✕/i.test(line))
    return "var(--error)";
  if (/warn|timed out|timeout|pending|retry|waiting/i.test(line))
    return "var(--warn)";
  if (/success|ok\b|installed|satisfied|exit code 0|2\/2/i.test(line))
    return "var(--ok)";
  return "var(--foreground)";
}

export function LogPanels({ logs }: { logs: LogPanel[] }) {
  return (
    <div className="space-y-3">
      {logs.map((log, i) => (
        <div
          key={i}
          className="overflow-hidden rounded-xl border border-border bg-[#0b1019]"
        >
          <div className="flex items-center justify-between border-b border-border bg-panel px-3 py-2">
            <span className="font-mono text-xs font-semibold text-foreground/90">
              {log.label}
            </span>
            <span className="rounded bg-panel-2 px-1.5 py-0.5 font-mono text-[10px] uppercase text-muted">
              {LOG_PREFIX[log.kind]} {log.kind}
            </span>
          </div>
          <pre className="scroll-thin max-h-72 overflow-auto px-3 py-2.5 font-mono text-[12px] leading-relaxed">
            {log.lines.map((line, j) => (
              <div key={j} style={{ color: colorizeLine(line) }}>
                {line || " "}
              </div>
            ))}
          </pre>
        </div>
      ))}
    </div>
  );
}

export function VerdictPill({ verdict }: { verdict: Verdict }) {
  const map: Record<Verdict, { c: string; label: string; icon: string }> = {
    correct: { c: "var(--ok)", label: "Correct", icon: "✓" },
    partial: { c: "var(--warn)", label: "Partial", icon: "~" },
    wrong: { c: "var(--error)", label: "Incorrect", icon: "✕" },
  };
  const cfg = map[verdict];
  return (
    <span
      className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-bold"
      style={{ background: `${cfg.c}22`, color: cfg.c }}
    >
      {cfg.icon} {cfg.label}
    </span>
  );
}

export function SectionHeader({
  icon,
  title,
  sub,
}: {
  icon: string;
  title: string;
  sub?: string;
}) {
  return (
    <div className="mb-3 flex items-center gap-2">
      <span className="text-base">{icon}</span>
      <h3 className="text-sm font-bold uppercase tracking-wide text-foreground/90">
        {title}
      </h3>
      {sub && <span className="text-xs text-muted">· {sub}</span>}
    </div>
  );
}
