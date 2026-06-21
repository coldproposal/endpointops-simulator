"use client";

import { useState } from "react";
import { IntuneConsole } from "./consoles/IntuneConsole";
import { EntraConsole } from "./consoles/EntraConsole";
import { O365Console } from "./consoles/O365Console";
import { TaniumConsole } from "./consoles/TaniumConsole";
import { PowerShellTerminal } from "./consoles/PowerShellTerminal";
import { CiscoConsole } from "./consoles/CiscoConsole";

type ConsoleId = "intune" | "entra" | "o365" | "tanium" | "cisco" | "powershell";

const TABS: { id: ConsoleId; label: string; icon: string; accent: string }[] = [
  { id: "intune", label: "Intune", icon: "🛠️", accent: "#2563eb" },
  { id: "entra", label: "Entra ID", icon: "🔐", accent: "#7c3aed" },
  { id: "o365", label: "Microsoft 365", icon: "📧", accent: "#d83b01" },
  { id: "tanium", label: "Tanium", icon: "🛰️", accent: "#14b8a6" },
  { id: "cisco", label: "Cisco IOS", icon: "🔀", accent: "#1ba0d7" },
  { id: "powershell", label: "PowerShell", icon: "⌨️", accent: "#012456" },
];

export function ConsolesView() {
  const [active, setActive] = useState<ConsoleId>("intune");

  return (
    <div>
      <div className="mb-4">
        <h2 className="text-lg font-black tracking-tight">Admin Consoles</h2>
        <p className="text-xs text-muted">
          Explore realistic mock portals — navigate to find the problem, then run fixes in the
          PowerShell terminal. Read-only sandbox; no real tenant is touched.
        </p>
      </div>

      <div className="mb-4 flex flex-wrap gap-1.5 rounded-xl border border-border bg-panel p-1.5">
        {TABS.map((t) => {
          const on = t.id === active;
          return (
            <button
              key={t.id}
              onClick={() => setActive(t.id)}
              className="flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors"
              style={{
                background: on ? t.accent : "transparent",
                color: on ? "#fff" : "var(--muted)",
              }}
            >
              <span>{t.icon}</span>
              {t.label}
            </button>
          );
        })}
      </div>

      {active === "intune" && <IntuneConsole />}
      {active === "entra" && <EntraConsole />}
      {active === "o365" && <O365Console />}
      {active === "tanium" && <TaniumConsole />}
      {active === "cisco" && <CiscoConsole />}
      {active === "powershell" && <PowerShellTerminal />}
    </div>
  );
}
