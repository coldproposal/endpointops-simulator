"use client";

import { useState } from "react";
import {
  Column,
  DataTable,
  MetricTile,
  PanelTitle,
  PortalChrome,
  StatusPill,
} from "./PortalChrome";
import {
  TANIUM_ENDPOINTS,
  TANIUM_PATCH,
  TANIUM_QUESTION,
  type TaniumEndpoint,
  type TaniumQuestionRow,
} from "@/lib/consoleData";

const NAV = [
  { id: "interact", label: "Interact", icon: "❓" },
  { id: "endpoints", label: "Endpoints", icon: "🖥️" },
  { id: "patch", label: "Patch", icon: "🩹" },
];

function patchTone(pct: number) {
  return pct >= 100 ? "ok" : pct >= 80 ? "warn" : "error";
}

export function TaniumConsole() {
  const [active, setActive] = useState("interact");
  const [asked, setAsked] = useState(false);

  const epCols: Column<TaniumEndpoint>[] = [
    { key: "name", label: "Computer name", render: (e) => <span className="font-mono">{e.name}</span> },
    { key: "status", label: "Client", render: (e) => <StatusPill tone={e.status === "Online" ? "ok" : "muted"} label={e.status} /> },
    { key: "os", label: "OS" },
    { key: "lastSeen", label: "Last seen" },
    {
      key: "patchPct",
      label: "Patch compliance",
      align: "right",
      render: (e) => <StatusPill tone={patchTone(e.patchPct)} label={`${e.patchPct}%`} />,
    },
  ];

  const qCols: Column<TaniumQuestionRow>[] = [
    { key: "answer", label: "Answer", render: (r) => <span className="font-medium">{r.answer}</span> },
    {
      key: "count",
      label: "Count",
      align: "right",
      render: (r) => <StatusPill tone={r.tone} label={String(r.count)} />,
    },
  ];

  const breadcrumbMap: Record<string, string[]> = {
    interact: ["Tanium", "Interact", "Ask a question"],
    endpoints: ["Tanium", "Administration", "Computers"],
    patch: ["Tanium", "Patch", "Compliance"],
  };

  return (
    <PortalChrome
      brand={{ name: "Tanium", icon: "🛰️", accent: "#14b8a6", subtitle: "console" }}
      nav={NAV}
      active={active}
      onNavigate={setActive}
      breadcrumb={breadcrumbMap[active]}
      account="secops@contoso.com"
    >
      {active === "interact" && (
        <div>
          <PanelTitle title="Ask a question" sub="Live query across all online endpoints" />
          <div className="mb-3 flex flex-col gap-2 rounded-xl border border-border bg-[#0a0f1a] p-3 sm:flex-row sm:items-center">
            <code className="flex-1 font-mono text-[12px] text-foreground/90">
              {TANIUM_QUESTION.question}
            </code>
            <button
              onClick={() => setAsked(true)}
              className="shrink-0 rounded-lg px-4 py-1.5 text-[12px] font-bold text-white"
              style={{ background: "#14b8a6" }}
            >
              Ask Question
            </button>
          </div>
          {asked ? (
            <div className="animate-pop">
              <div className="mb-2 text-[11px] text-muted">
                ✓ Results returned from 1,343 endpoints (51 not reporting)
              </div>
              <DataTable columns={qCols} rows={TANIUM_QUESTION.rows} getKey={(r) => r.answer} />
            </div>
          ) : (
            <div className="rounded-xl border border-dashed border-border p-8 text-center text-[12px] text-muted">
              Click <span className="font-semibold text-foreground/80">Ask Question</span> to run the
              live query and see real-time results.
            </div>
          )}
        </div>
      )}

      {active === "endpoints" && (
        <div>
          <PanelTitle title="Computers" sub="Tanium client health across the fleet" />
          <DataTable columns={epCols} rows={TANIUM_ENDPOINTS} getKey={(e) => e.name} />
        </div>
      )}

      {active === "patch" && (
        <div>
          <PanelTitle title="Patch compliance" sub="Critical updates across managed endpoints" />
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {TANIUM_PATCH.map((p) => (
              <MetricTile key={p.label} label={p.label} value={p.value} tone={p.tone} />
            ))}
          </div>
          <div className="mt-4 rounded-xl border border-border bg-[#111726] p-3 text-[12px] text-muted">
            <span className="font-semibold text-foreground/90">29 endpoints are missing 10+ critical patches.</span>{" "}
            Deploy via{" "}
            <code className="font-mono">{"Deploy-Action -Package 'Patch - Deploy'"}</code> to the
            non-compliant computer group.
          </div>
        </div>
      )}
    </PortalChrome>
  );
}
