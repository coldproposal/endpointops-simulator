"use client";

import { useState } from "react";
import {
  Column,
  DataTable,
  PanelTitle,
  PortalChrome,
  StatusPill,
} from "./PortalChrome";
import {
  MAILBOXES,
  O365_LICENSES,
  O365_USERS,
  type LicenseSku,
  type Mailbox,
  type O365UserLic,
  type Tone,
} from "@/lib/consoleData";

const NAV = [
  { id: "licenses", label: "Licenses", icon: "🎫" },
  { id: "users", label: "Active users", icon: "👤" },
  { id: "mailboxes", label: "Mailboxes", icon: "📬" },
];

function LicenseBar({ sku }: { sku: LicenseSku }) {
  const pct = Math.round((sku.assigned / sku.total) * 100);
  const tone: Tone = pct >= 100 ? "error" : pct >= 90 ? "warn" : "ok";
  const color = tone === "error" ? "var(--error)" : tone === "warn" ? "var(--warn)" : "var(--ok)";
  return (
    <div className="flex items-center gap-3">
      <div className="h-2 w-32 overflow-hidden rounded-full bg-[#0a0f1a]">
        <div className="h-full rounded-full" style={{ width: `${Math.min(100, pct)}%`, background: color }} />
      </div>
      <span className="font-mono text-[11px]" style={{ color }}>
        {sku.assigned}/{sku.total}
      </span>
    </div>
  );
}

export function O365Console() {
  const [active, setActive] = useState("licenses");

  const licCols: Column<LicenseSku>[] = [
    { key: "sku", label: "License (SKU)", render: (s) => <span className="font-medium">{s.sku}</span> },
    { key: "usage", label: "Assigned / total", render: (s) => <LicenseBar sku={s} /> },
    {
      key: "avail",
      label: "Available",
      align: "right",
      render: (s) => {
        const free = s.total - s.assigned;
        return <StatusPill tone={free === 0 ? "error" : free < 15 ? "warn" : "ok"} label={`${free} free`} />;
      },
    },
  ];

  const userCols: Column<O365UserLic>[] = [
    { key: "display", label: "Display name", render: (u) => <span className="font-medium">{u.display}</span> },
    { key: "user", label: "Username", render: (u) => <span className="font-mono text-[11px]">{u.user}</span> },
    { key: "licenses", label: "Licenses" },
    {
      key: "issues",
      label: "Issues",
      align: "right",
      render: (u) =>
        u.issues === "—" ? (
          <span className="text-muted">—</span>
        ) : (
          <StatusPill tone="error" label={u.issues} />
        ),
    },
  ];

  const mbCols: Column<Mailbox>[] = [
    { key: "name", label: "Mailbox", render: (m) => <span className="font-mono text-[11px]">{m.name}</span> },
    { key: "type", label: "Type", render: (m) => <StatusPill tone={m.type === "Shared" ? "info" : "muted"} label={m.type} /> },
    {
      key: "size",
      label: "Used / quota",
      render: (m) => {
        const pct = (m.sizeGB / m.quotaGB) * 100;
        const tone: Tone = pct >= 98 ? "error" : pct >= 85 ? "warn" : "ok";
        const color = tone === "error" ? "var(--error)" : tone === "warn" ? "var(--warn)" : "var(--ok)";
        return (
          <div className="flex items-center gap-3">
            <div className="h-2 w-28 overflow-hidden rounded-full bg-[#0a0f1a]">
              <div className="h-full rounded-full" style={{ width: `${Math.min(100, pct)}%`, background: color }} />
            </div>
            <span className="font-mono text-[11px]" style={{ color }}>
              {m.sizeGB} / {m.quotaGB} GB
            </span>
          </div>
        );
      },
    },
  ];

  const breadcrumbMap: Record<string, string[]> = {
    licenses: ["Billing", "Licenses"],
    users: ["Users", "Active users"],
    mailboxes: ["Exchange", "Recipients", "Mailboxes"],
  };

  return (
    <PortalChrome
      brand={{ name: "Microsoft 365", icon: "📧", accent: "#d83b01", subtitle: "admin center" }}
      nav={NAV}
      active={active}
      onNavigate={setActive}
      breadcrumb={breadcrumbMap[active]}
      account="o365admin@contoso.com"
    >
      {active === "licenses" && (
        <div>
          <PanelTitle title="Licenses" sub="Subscription assignment & availability" />
          <DataTable columns={licCols} rows={O365_LICENSES} getKey={(s) => s.sku} />
          <div className="mt-3 rounded-xl border border-border bg-[#111726] p-3 text-[12px] text-muted">
            <span className="font-semibold text-foreground/90">E5 is fully consumed (540/540).</span>{" "}
            New assignments will fail until you free units or add capacity.
          </div>
        </div>
      )}
      {active === "users" && (
        <div>
          <PanelTitle title="Active users" sub="License assignment & service-plan issues" />
          <DataTable columns={userCols} rows={O365_USERS} getKey={(u) => u.user} />
        </div>
      )}
      {active === "mailboxes" && (
        <div>
          <PanelTitle title="Mailboxes" sub="User, shared & room mailboxes" />
          <DataTable columns={mbCols} rows={MAILBOXES} getKey={(m) => m.name} />
          <div className="mt-3 rounded-xl border border-border bg-[#111726] p-3 text-[12px] text-muted">
            <span className="font-semibold text-foreground/90">orders@ is at 49.7 / 50 GB.</span>{" "}
            A shared mailbox needs an Exchange Online Plan 2 license to exceed 50 GB.
          </div>
        </div>
      )}
    </PortalChrome>
  );
}
