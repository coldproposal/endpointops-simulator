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
  INTUNE_COMPLIANCE,
  INTUNE_DEVICES,
  INTUNE_POLICIES,
  type IntuneDevice,
  type IntunePolicy,
  type Tone,
} from "@/lib/consoleData";

const NAV = [
  { id: "devices", label: "Devices", icon: "💻" },
  { id: "compliance", label: "Compliance", icon: "✅" },
  { id: "apps", label: "Apps & policies", icon: "📦" },
  { id: "enrollment", label: "Enrollment", icon: "🚀" },
];

function complianceTone(c: IntuneDevice["compliance"]): Tone {
  return c === "Compliant" ? "ok" : c === "Not compliant" ? "error" : "warn";
}

export function IntuneConsole() {
  const [active, setActive] = useState("devices");

  const deviceCols: Column<IntuneDevice>[] = [
    { key: "name", label: "Device name", render: (d) => <span className="font-mono">{d.name}</span> },
    { key: "user", label: "Primary user" },
    { key: "os", label: "OS" },
    { key: "ownership", label: "Ownership" },
    {
      key: "compliance",
      label: "Compliance",
      render: (d) => <StatusPill tone={complianceTone(d.compliance)} label={d.compliance} />,
    },
    { key: "lastCheckIn", label: "Last check-in", align: "right" },
  ];

  const policyCols: Column<IntunePolicy>[] = [
    { key: "name", label: "Name", render: (p) => <span className="font-medium">{p.name}</span> },
    { key: "type", label: "Type" },
    { key: "assigned", label: "Assigned to" },
    {
      key: "status",
      label: "Status",
      align: "right",
      render: (p) => <StatusPill tone={p.status} label={p.statusLabel} />,
    },
  ];

  const breadcrumbMap: Record<string, string[]> = {
    devices: ["Home", "Devices", "All devices"],
    compliance: ["Home", "Devices", "Compliance"],
    apps: ["Home", "Apps", "All apps"],
    enrollment: ["Home", "Devices", "Enrollment"],
  };

  return (
    <PortalChrome
      brand={{ name: "Microsoft Intune", icon: "🛠️", accent: "#2563eb", subtitle: "admin center" }}
      nav={NAV}
      active={active}
      onNavigate={setActive}
      breadcrumb={breadcrumbMap[active]}
      account="admin@contoso.com"
    >
      {active === "devices" && (
        <div>
          <PanelTitle
            title="All devices"
            sub={`${INTUNE_DEVICES.length} of 1,343 managed devices`}
            right={<input placeholder="Search devices…" className="rounded-lg border border-border bg-[#0a0f1a] px-3 py-1.5 text-[12px] outline-none placeholder:text-muted focus:border-accent" />}
          />
          <DataTable columns={deviceCols} rows={INTUNE_DEVICES} getKey={(d) => d.name} />
        </div>
      )}

      {active === "compliance" && (
        <div>
          <PanelTitle title="Device compliance" sub="Status across all enrolled devices" />
          <div className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {INTUNE_COMPLIANCE.map((c) => (
              <MetricTile key={c.label} label={c.label} value={c.value} tone={c.tone} />
            ))}
          </div>
          <PanelTitle title="Compliance policies" />
          <DataTable
            columns={policyCols}
            rows={INTUNE_POLICIES.filter((p) => p.type === "Compliance policy")}
            getKey={(p) => p.name}
          />
        </div>
      )}

      {active === "apps" && (
        <div>
          <PanelTitle title="Apps & configuration policies" sub="Deployment status by assignment" />
          <DataTable columns={policyCols} rows={INTUNE_POLICIES} getKey={(p) => p.name} />
        </div>
      )}

      {active === "enrollment" && (
        <div>
          <PanelTitle title="Windows enrollment" sub="Autopilot deployment profiles & devices" />
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <MetricTile label="Autopilot devices" value="312" tone="info" />
            <MetricTile label="Profile: Assigned" value="300" tone="ok" />
            <MetricTile label="Profile: Not assigned" value="9" tone="warn" />
            <MetricTile label="Import errors" value="3" tone="error" hint="ZtdDeviceAlreadyAssigned" />
          </div>
          <div className="mt-4 rounded-xl border border-border bg-[#111726] p-3 text-[12px] text-muted">
            <span className="font-semibold text-foreground/90">Tip:</span> a device stuck at
            “Not assigned” usually hasn’t matched its dynamic group yet — verify the group tag, then
            re-check after membership processes.
          </div>
        </div>
      )}
    </PortalChrome>
  );
}
