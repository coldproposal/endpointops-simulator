"use client";

import type { ReactNode } from "react";
import type { Tone } from "@/lib/consoleData";

const TONE_COLOR: Record<Tone, string> = {
  ok: "var(--ok)",
  warn: "var(--warn)",
  error: "var(--error)",
  info: "var(--info)",
  muted: "var(--muted)",
};

export interface NavItem {
  id: string;
  label: string;
  icon: string;
}

export interface PortalBrand {
  name: string;
  icon: string;
  /** Accent color used for the sidebar header + active item. */
  accent: string;
  subtitle?: string;
}

/**
 * Shared admin-portal shell: branded dark sidebar, top bar with breadcrumb +
 * account chip, and a scrollable content area. Reused by every mock console so
 * they feel like one product family.
 */
export function PortalChrome({
  brand,
  nav,
  active,
  onNavigate,
  breadcrumb,
  account,
  children,
}: {
  brand: PortalBrand;
  nav: NavItem[];
  active: string;
  onNavigate: (id: string) => void;
  breadcrumb: string[];
  account: string;
  children: ReactNode;
}) {
  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-[#0b1019] shadow-2xl">
      <div className="grid grid-cols-[200px_1fr] max-[640px]:grid-cols-1">
        {/* Sidebar */}
        <div className="border-r border-border bg-[#0a0f1a] max-[640px]:hidden">
          <div
            className="flex items-center gap-2 border-b border-border px-3.5 py-3"
            style={{ background: `${brand.accent}1a` }}
          >
            <span
              className="flex h-7 w-7 items-center justify-center rounded-md text-sm"
              style={{ background: brand.accent }}
            >
              {brand.icon}
            </span>
            <div className="min-w-0">
              <div className="truncate text-[13px] font-bold leading-tight text-foreground">
                {brand.name}
              </div>
              {brand.subtitle && (
                <div className="truncate text-[10px] text-muted">
                  {brand.subtitle}
                </div>
              )}
            </div>
          </div>
          <nav className="p-2">
            {nav.map((n) => {
              const on = n.id === active;
              return (
                <button
                  key={n.id}
                  onClick={() => onNavigate(n.id)}
                  className="mb-0.5 flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-[12px] font-medium transition-colors"
                  style={{
                    background: on ? `${brand.accent}22` : "transparent",
                    color: on ? "var(--foreground)" : "var(--muted)",
                    boxShadow: on ? `inset 2px 0 0 ${brand.accent}` : "none",
                  }}
                >
                  <span className="text-sm">{n.icon}</span>
                  <span className="truncate">{n.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Main */}
        <div className="flex min-w-0 flex-col">
          {/* Top bar */}
          <div className="flex items-center justify-between gap-3 border-b border-border bg-[#0a0f1a] px-4 py-2.5">
            <div className="flex min-w-0 items-center gap-1.5 text-[12px] text-muted">
              {breadcrumb.map((b, i) => (
                <span key={i} className="flex items-center gap-1.5">
                  {i > 0 && <span className="text-border">›</span>}
                  <span
                    className={
                      i === breadcrumb.length - 1
                        ? "font-semibold text-foreground/90"
                        : ""
                    }
                  >
                    {b}
                  </span>
                </span>
              ))}
            </div>
            <div className="flex shrink-0 items-center gap-2">
              <span className="hidden text-[11px] text-muted sm:inline">
                {account}
              </span>
              <span
                className="flex h-6 w-6 items-center justify-center rounded-full text-[10px] font-bold text-white"
                style={{ background: brand.accent }}
              >
                {account.slice(0, 1).toUpperCase()}
              </span>
            </div>
          </div>

          {/* Mobile nav (horizontal) */}
          <div className="flex gap-1 overflow-x-auto border-b border-border bg-[#0a0f1a] px-2 py-1.5 sm:hidden">
            {nav.map((n) => {
              const on = n.id === active;
              return (
                <button
                  key={n.id}
                  onClick={() => onNavigate(n.id)}
                  className="shrink-0 rounded-md px-2.5 py-1 text-[11px] font-medium"
                  style={{
                    background: on ? `${brand.accent}22` : "transparent",
                    color: on ? "var(--foreground)" : "var(--muted)",
                  }}
                >
                  {n.icon} {n.label}
                </button>
              );
            })}
          </div>

          <div className="scroll-thin max-h-[560px] min-h-[420px] overflow-auto p-4">
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}

export function StatusPill({
  tone,
  label,
}: {
  tone: Tone;
  label: string;
}) {
  const c = TONE_COLOR[tone];
  return (
    <span
      className="inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[11px] font-semibold"
      style={{ background: `${c}1f`, color: c }}
    >
      <span className="h-1.5 w-1.5 rounded-full" style={{ background: c }} />
      {label}
    </span>
  );
}

export function MetricTile({
  label,
  value,
  tone,
  hint,
}: {
  label: string;
  value: string;
  tone: Tone;
  hint?: string;
}) {
  const c = TONE_COLOR[tone];
  return (
    <div
      className="rounded-xl border border-border bg-[#111726] p-3"
      style={{ boxShadow: `inset 3px 0 0 ${c}` }}
    >
      <div className="font-mono text-2xl font-bold leading-tight" style={{ color: c }}>
        {value}
      </div>
      <div className="mt-0.5 text-[12px] font-medium text-foreground/80">
        {label}
      </div>
      {hint && <div className="text-[10px] text-muted">{hint}</div>}
    </div>
  );
}

export interface Column<Row> {
  key: string;
  label: string;
  align?: "left" | "right" | "center";
  render?: (row: Row) => ReactNode;
}

export function DataTable<Row>({
  columns,
  rows,
  getKey,
  emptyText = "No results.",
}: {
  columns: Column<Row>[];
  rows: Row[];
  getKey: (row: Row, i: number) => string;
  emptyText?: string;
}) {
  return (
    <div className="overflow-hidden rounded-xl border border-border">
      <table className="w-full border-collapse text-left text-[12px]">
        <thead>
          <tr className="bg-[#0a0f1a] text-[11px] uppercase tracking-wide text-muted">
            {columns.map((c) => (
              <th
                key={c.key}
                className="border-b border-border px-3 py-2 font-semibold"
                style={{ textAlign: c.align ?? "left" }}
              >
                {c.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 && (
            <tr>
              <td
                colSpan={columns.length}
                className="px-3 py-6 text-center text-muted"
              >
                {emptyText}
              </td>
            </tr>
          )}
          {rows.map((r, i) => (
            <tr
              key={getKey(r, i)}
              className="border-b border-border/60 transition-colors last:border-0 hover:bg-[#161d2e]"
            >
              {columns.map((c) => (
                <td
                  key={c.key}
                  className="px-3 py-2 text-foreground/90"
                  style={{ textAlign: c.align ?? "left" }}
                >
                  {c.render
                    ? c.render(r)
                    : String((r as Record<string, unknown>)[c.key] ?? "")}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function PanelTitle({
  title,
  sub,
  right,
}: {
  title: string;
  sub?: string;
  right?: ReactNode;
}) {
  return (
    <div className="mb-3 flex items-end justify-between gap-3">
      <div>
        <h3 className="text-[15px] font-bold text-foreground">{title}</h3>
        {sub && <p className="text-[11px] text-muted">{sub}</p>}
      </div>
      {right}
    </div>
  );
}
