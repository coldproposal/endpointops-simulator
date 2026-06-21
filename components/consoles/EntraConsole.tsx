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
  CA_POLICIES,
  ENTRA_GROUPS,
  ENTRA_USERS,
  SIGNIN_LOGS,
  type CAPolicy,
  type EntraGroup,
  type EntraUser,
  type SignInLog,
  type Tone,
} from "@/lib/consoleData";

const NAV = [
  { id: "users", label: "Users", icon: "👤" },
  { id: "groups", label: "Groups", icon: "👥" },
  { id: "ca", label: "Conditional Access", icon: "🛡️" },
  { id: "signins", label: "Sign-in logs", icon: "📝" },
];

export function EntraConsole() {
  const [active, setActive] = useState("users");

  const userCols: Column<EntraUser>[] = [
    { key: "displayName", label: "Display name", render: (u) => <span className="font-medium">{u.displayName}</span> },
    { key: "upn", label: "User principal name", render: (u) => <span className="font-mono text-[11px]">{u.upn}</span> },
    {
      key: "status",
      label: "Account",
      render: (u) => <StatusPill tone={u.status === "Enabled" ? "ok" : "error"} label={u.status} />,
    },
    {
      key: "mfa",
      label: "MFA",
      render: (u) => (
        <StatusPill tone={u.mfa === "Enforced" ? "ok" : u.mfa === "Enabled" ? "info" : "warn"} label={u.mfa} />
      ),
    },
    { key: "dept", label: "Department" },
    { key: "licenses", label: "License", align: "right" },
  ];

  const groupCols: Column<EntraGroup>[] = [
    { key: "name", label: "Group", render: (g) => <span className="font-medium">{g.name}</span> },
    { key: "type", label: "Type" },
    {
      key: "membership",
      label: "Membership",
      render: (g) => <StatusPill tone={g.membership === "Dynamic" ? "info" : "muted"} label={g.membership} />,
    },
    { key: "members", label: "Members", align: "right", render: (g) => <span className="font-mono">{g.members}</span> },
  ];

  const caTone = (s: CAPolicy["state"]): Tone => (s === "On" ? "ok" : s === "Report-only" ? "warn" : "muted");
  const caCols: Column<CAPolicy>[] = [
    { key: "name", label: "Policy", render: (p) => <span className="font-medium">{p.name}</span> },
    { key: "state", label: "State", render: (p) => <StatusPill tone={caTone(p.state)} label={p.state} /> },
    { key: "users", label: "Users" },
    { key: "target", label: "Target" },
    { key: "control", label: "Control", align: "right" },
  ];

  const siTone = (s: SignInLog["status"]): Tone => (s === "Success" ? "ok" : s === "Failure" ? "error" : "warn");
  const siCols: Column<SignInLog>[] = [
    { key: "time", label: "Time", render: (l) => <span className="font-mono">{l.time}</span> },
    { key: "user", label: "User", render: (l) => <span className="font-mono text-[11px]">{l.user}</span> },
    { key: "app", label: "Application" },
    { key: "status", label: "Status", render: (l) => <StatusPill tone={siTone(l.status)} label={l.status} /> },
    { key: "detail", label: "Detail" },
    { key: "ip", label: "IP", align: "right", render: (l) => <span className="font-mono text-[11px]">{l.ip}</span> },
  ];

  const breadcrumbMap: Record<string, string[]> = {
    users: ["Identity", "Users", "All users"],
    groups: ["Identity", "Groups", "All groups"],
    ca: ["Protection", "Conditional Access", "Policies"],
    signins: ["Monitoring", "Sign-in logs"],
  };

  return (
    <PortalChrome
      brand={{ name: "Microsoft Entra", icon: "🔐", accent: "#7c3aed", subtitle: "admin center" }}
      nav={NAV}
      active={active}
      onNavigate={setActive}
      breadcrumb={breadcrumbMap[active]}
      account="iam@contoso.com"
    >
      {active === "users" && (
        <div>
          <PanelTitle title="All users" sub="540 enabled · 12 disabled · 28 guests" />
          <DataTable columns={userCols} rows={ENTRA_USERS} getKey={(u) => u.upn} />
        </div>
      )}
      {active === "groups" && (
        <div>
          <PanelTitle title="All groups" sub="Security & Microsoft 365 groups" />
          <DataTable columns={groupCols} rows={ENTRA_GROUPS} getKey={(g) => g.name} />
        </div>
      )}
      {active === "ca" && (
        <div>
          <PanelTitle title="Conditional Access policies" sub="Access controls evaluated at sign-in" />
          <DataTable columns={caCols} rows={CA_POLICIES} getKey={(p) => p.name} />
        </div>
      )}
      {active === "signins" && (
        <div>
          <PanelTitle title="Sign-in logs" sub="Interactive user sign-ins (last 15 min)" />
          <DataTable columns={siCols} rows={SIGNIN_LOGS} getKey={(l, i) => l.user + i} />
        </div>
      )}
    </PortalChrome>
  );
}
