"use client";

import { useState } from "react";
import { COMMAND_REFERENCE } from "@/lib/consoleData";

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
          setCopied(true);
          window.setTimeout(() => setCopied(false), 1200);
        } catch {
          /* clipboard unavailable */
        }
      }}
      className="shrink-0 rounded-md border border-border px-2 py-1 text-[10px] font-semibold text-muted transition-colors hover:border-accent hover:text-accent"
      title="Copy to clipboard"
    >
      {copied ? "✓ Copied" : "Copy"}
    </button>
  );
}

export function CommandReference() {
  const [query, setQuery] = useState("");
  const [activeCat, setActiveCat] = useState<string>("all");

  const q = query.trim().toLowerCase();
  const categories = COMMAND_REFERENCE.filter(
    (c) => activeCat === "all" || c.id === activeCat,
  )
    .map((c) => ({
      ...c,
      commands: c.commands.filter(
        (cmd) =>
          !q ||
          cmd.cmd.toLowerCase().includes(q) ||
          cmd.desc.toLowerCase().includes(q),
      ),
    }))
    .filter((c) => c.commands.length > 0);

  const total = categories.reduce((n, c) => n + c.commands.length, 0);

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-lg font-black tracking-tight">Command Reference</h2>
          <p className="text-xs text-muted">
            Copy-paste PowerShell &amp; CLI commands for endpoint, identity, and M365
            administration. {total} commands.
          </p>
        </div>
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search commands…"
          className="w-full rounded-lg border border-border bg-panel px-3 py-2 text-sm outline-none placeholder:text-muted focus:border-accent sm:w-64"
        />
      </div>

      <div className="mb-4 flex flex-wrap gap-1.5">
        {[{ id: "all", title: "All", icon: "📚" }, ...COMMAND_REFERENCE].map((c) => {
          const on = activeCat === c.id;
          return (
            <button
              key={c.id}
              onClick={() => setActiveCat(c.id)}
              className="rounded-full border px-3 py-1 text-xs font-semibold transition-colors"
              style={{
                borderColor: on ? "var(--accent)" : "var(--border)",
                background: on ? "rgba(59,130,246,0.15)" : "transparent",
                color: on ? "var(--accent)" : "var(--muted)",
              }}
            >
              {c.icon} {c.title}
            </button>
          );
        })}
      </div>

      <div className="space-y-5">
        {categories.map((cat) => (
          <div key={cat.id} className="rounded-2xl border border-border bg-panel p-4">
            <div className="mb-3 flex items-center gap-2">
              <span className="text-base">{cat.icon}</span>
              <h3 className="text-sm font-bold uppercase tracking-wide text-foreground/90">
                {cat.title}
              </h3>
              <span className="text-[11px] text-muted">· {cat.commands.length}</span>
            </div>
            <div className="space-y-2">
              {cat.commands.map((cmd, i) => (
                <div
                  key={i}
                  className="group flex items-start gap-3 rounded-xl border border-border bg-[#0b1019] p-3"
                >
                  <div className="min-w-0 flex-1">
                    <code className="block break-words font-mono text-[12.5px] text-[#7cc7ff]">
                      {cmd.cmd}
                    </code>
                    <p className="mt-1 text-[11px] text-muted">{cmd.desc}</p>
                  </div>
                  <CopyButton text={cmd.cmd} />
                </div>
              ))}
            </div>
          </div>
        ))}
        {categories.length === 0 && (
          <div className="rounded-2xl border border-dashed border-border p-10 text-center text-sm text-muted">
            No commands match “{query}”.
          </div>
        )}
      </div>
    </div>
  );
}
