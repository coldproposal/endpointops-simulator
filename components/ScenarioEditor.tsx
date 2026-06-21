"use client";

import { useMemo, useState } from "react";
import {
  BUILT_IN_SCENARIOS,
  loadCustomScenarios,
  saveCustomScenarios,
} from "@/lib/scenarios";
import type { Scenario } from "@/lib/types";

const TEMPLATE: Scenario = {
  id: "custom-my-scenario",
  category: "Intune",
  title: "Short ticket title",
  priority: "P2",
  slaMinutes: 30,
  difficulty: 2,
  ticket: {
    from: "ServiceDesk Tier 1",
    requester: "Some user / team",
    device: "Affected device",
    affected: "N devices",
    body: "Describe the symptom the user reported.",
  },
  dashboards: [
    { source: "Intune", label: "Metric label", value: "42", status: "error" },
  ],
  logs: [
    {
      label: "Some log panel",
      kind: "event-log",
      lines: ["line one", "line two with error"],
    },
  ],
  steps: [
    {
      kind: "diagnose",
      prompt: "What is the root cause?",
      choices: [
        { id: "a", label: "Correct answer", verdict: "correct", feedback: "Why it's right." },
        { id: "b", label: "Wrong answer", verdict: "wrong", feedback: "Why it's wrong." },
      ],
    },
    {
      kind: "remediate",
      prompt: "Best remediation?",
      choices: [
        { id: "a", label: "Correct fix", verdict: "correct", feedback: "Why it's right." },
        { id: "b", label: "Partial fix", verdict: "partial", feedback: "Why it's incomplete." },
      ],
    },
  ],
  concept: "One-line concept name",
  explanation: "The teaching explanation shown after grading.",
  docs: [{ title: "Doc title", url: "https://learn.microsoft.com/" }],
};

function validateScenario(obj: unknown): string[] {
  const errs: string[] = [];
  const s = obj as Partial<Scenario>;
  if (!s || typeof s !== "object") return ["Not a JSON object."];
  const CATEGORIES = [
    "Intune",
    "Entra ID",
    "AWS / Cloud",
    "Desktop / DEX",
    "M365 / O365",
    "Onboarding / Offboarding",
    "Workday / HRIS",
    "Sandbox Labs",
    "Networking / Cisco",
  ];
  if (!s.id) errs.push("Missing 'id'.");
  if (!s.title) errs.push("Missing 'title'.");
  if (!s.category || !CATEGORIES.includes(s.category))
    errs.push(`'category' must be one of: ${CATEGORIES.join(" | ")}.`);
  if (s.lab) {
    // Lab scenarios are validated by their stages/fields, not diagnose steps.
    if (!Array.isArray(s.lab.stages) || s.lab.stages.length === 0)
      errs.push("Lab needs at least one stage.");
    s.lab.stages?.forEach((st, i) => {
      if (!Array.isArray(st.fields) || st.fields.length === 0)
        errs.push(`Lab stage ${i + 1}: needs at least one field.`);
      st.fields?.forEach((f, j) => {
        if (!Array.isArray(f.options) || f.options.length < 2)
          errs.push(`Lab stage ${i + 1} field ${j + 1}: need at least 2 options.`);
        if (!f.options?.some((o) => o.correct))
          errs.push(`Lab stage ${i + 1} field ${j + 1}: needs one correct option.`);
      });
    });
  } else {
    if (!Array.isArray(s.steps) || s.steps.length === 0)
      errs.push("Need at least one step.");
    s.steps?.forEach((st, i) => {
      if (!Array.isArray(st.choices) || st.choices.length < 2)
        errs.push(`Step ${i + 1}: need at least 2 choices.`);
      if (!st.choices?.some((c) => c.verdict === "correct"))
        errs.push(`Step ${i + 1}: needs one 'correct' choice.`);
    });
    if (!Array.isArray(s.dashboards))
      errs.push("'dashboards' must be an array.");
    if (!Array.isArray(s.logs)) errs.push("'logs' must be an array.");
  }
  return errs;
}

export function ScenarioEditor({ onChanged }: { onChanged: () => void }) {
  const [custom, setCustom] = useState<Scenario[]>(() =>
    loadCustomScenarios(),
  );
  const [draft, setDraft] = useState<string>(() =>
    JSON.stringify(TEMPLATE, null, 2),
  );
  const [message, setMessage] = useState<{ kind: "ok" | "err"; text: string } | null>(
    null,
  );

  const errors = useMemo(() => {
    try {
      const parsed = JSON.parse(draft);
      return validateScenario(parsed);
    } catch (e) {
      return [`Invalid JSON: ${(e as Error).message}`];
    }
  }, [draft]);

  function persist(list: Scenario[]) {
    setCustom(list);
    saveCustomScenarios(list);
    onChanged();
  }

  function handleSave() {
    if (errors.length) {
      setMessage({ kind: "err", text: "Fix validation errors first." });
      return;
    }
    const parsed = JSON.parse(draft) as Scenario;
    const next = custom.filter((s) => s.id !== parsed.id);
    next.push(parsed);
    persist(next);
    setMessage({
      kind: "ok",
      text: `Saved "${parsed.title}". It's now live in the queue.`,
    });
  }

  function editExisting(s: Scenario) {
    setDraft(JSON.stringify(s, null, 2));
    setMessage(null);
  }

  function deleteScenario(id: string) {
    persist(custom.filter((s) => s.id !== id));
    setMessage({ kind: "ok", text: "Deleted custom scenario." });
  }

  function exportAll() {
    const blob = new Blob([JSON.stringify(custom, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "custom-scenarios.json";
    a.click();
    URL.revokeObjectURL(url);
  }

  function importFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        const arr: Scenario[] = Array.isArray(parsed) ? parsed : [parsed];
        const byId = new Map(custom.map((s) => [s.id, s]));
        for (const s of arr) byId.set(s.id, s);
        persist(Array.from(byId.values()));
        setMessage({ kind: "ok", text: `Imported ${arr.length} scenario(s).` });
      } catch (err) {
        setMessage({ kind: "err", text: `Import failed: ${(err as Error).message}` });
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  }

  return (
    <div className="grid gap-5 lg:grid-cols-[320px_1fr]">
      {/* Existing scenarios */}
      <div className="space-y-4">
        <div className="rounded-2xl border border-border bg-panel p-4">
          <h3 className="mb-3 text-sm font-bold">Your custom scenarios</h3>
          {custom.length === 0 && (
            <p className="text-xs text-muted">
              None yet. Edit the template on the right and Save to add one.
            </p>
          )}
          <ul className="space-y-2">
            {custom.map((s) => (
              <li
                key={s.id}
                className="flex items-center justify-between gap-2 rounded-lg border border-border bg-panel-2 px-3 py-2"
              >
                <div className="min-w-0">
                  <div className="truncate text-xs font-semibold">
                    {s.title}
                  </div>
                  <div className="text-[10px] text-muted">{s.category}</div>
                </div>
                <div className="flex shrink-0 gap-1">
                  <button
                    onClick={() => editExisting(s)}
                    className="rounded bg-accent/20 px-2 py-1 text-[11px] text-accent hover:bg-accent/30"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => deleteScenario(s.id)}
                    className="rounded bg-error/15 px-2 py-1 text-[11px] text-error hover:bg-error/25"
                  >
                    Del
                  </button>
                </div>
              </li>
            ))}
          </ul>
          <div className="mt-3 flex gap-2">
            <button
              onClick={exportAll}
              disabled={custom.length === 0}
              className="flex-1 rounded-lg border border-border px-2 py-1.5 text-xs font-medium hover:bg-panel-2 disabled:opacity-40"
            >
              Export JSON
            </button>
            <label className="flex-1 cursor-pointer rounded-lg border border-border px-2 py-1.5 text-center text-xs font-medium hover:bg-panel-2">
              Import
              <input
                type="file"
                accept="application/json"
                className="hidden"
                onChange={importFile}
              />
            </label>
          </div>
        </div>

        <div className="rounded-2xl border border-border bg-panel p-4">
          <h3 className="mb-2 text-sm font-bold">Built-in catalog</h3>
          <p className="text-xs text-muted">
            {BUILT_IN_SCENARIOS.length} shipped scenarios. Use the same shape
            for your own — give each a unique <code>id</code>.
          </p>
          <button
            onClick={() => {
              setDraft(JSON.stringify(TEMPLATE, null, 2));
              setMessage(null);
            }}
            className="mt-3 w-full rounded-lg bg-accent px-3 py-1.5 text-xs font-semibold text-white hover:opacity-90"
          >
            Load fresh template
          </button>
        </div>
      </div>

      {/* JSON editor */}
      <div className="rounded-2xl border border-border bg-panel p-4">
        <div className="mb-2 flex items-center justify-between">
          <h3 className="text-sm font-bold">Scenario JSON</h3>
          <span
            className="text-xs font-medium"
            style={{ color: errors.length ? "var(--error)" : "var(--ok)" }}
          >
            {errors.length ? `${errors.length} issue(s)` : "Valid ✓"}
          </span>
        </div>
        <textarea
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          spellCheck={false}
          className="scroll-thin h-[420px] w-full resize-none rounded-lg border border-border bg-[#0b1019] p-3 font-mono text-[12px] leading-relaxed text-foreground outline-none focus:border-accent"
        />
        {errors.length > 0 && (
          <ul className="mt-2 space-y-0.5 text-[11px] text-error">
            {errors.map((e, i) => (
              <li key={i}>• {e}</li>
            ))}
          </ul>
        )}
        {message && (
          <p
            className="mt-2 text-xs font-medium"
            style={{
              color: message.kind === "ok" ? "var(--ok)" : "var(--error)",
            }}
          >
            {message.text}
          </p>
        )}
        <button
          onClick={handleSave}
          disabled={errors.length > 0}
          className="mt-3 rounded-lg bg-gradient-to-r from-accent to-accent-2 px-4 py-2 text-sm font-semibold text-white hover:opacity-90 disabled:opacity-40"
        >
          Save scenario
        </button>
      </div>
    </div>
  );
}
