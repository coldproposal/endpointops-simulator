"use client";

import { useMemo, useState } from "react";
import { SectionHeader } from "@/components/widgets";
import type { Lab, LabField, Scenario, Verdict } from "@/lib/types";

export interface LabResult {
  verdicts: Verdict[];
  /** One label per graded field, in order — used by the result screen. */
  fieldLabels: string[];
  timeTakenSec: number;
}

/** Flattened list of every field across stages, for final grading. */
function allFields(lab: Lab): LabField[] {
  return lab.stages.flatMap((st) => st.fields);
}

export function LabView({
  scenario,
  startedAt,
  onComplete,
  onAbort,
}: {
  scenario: Scenario;
  startedAt: number;
  onComplete: (result: LabResult) => void;
  onAbort: () => void;
}) {
  const lab = scenario.lab!;
  const [stageIndex, setStageIndex] = useState(0);
  // fieldId -> chosen optionId
  const [picks, setPicks] = useState<Record<string, string>>({});
  // which stages have been checked (feedback revealed + locked)
  const [checked, setChecked] = useState<Set<number>>(new Set());

  const stage = lab.stages[stageIndex];
  const isLastStage = stageIndex >= lab.stages.length - 1;
  const stageChecked = checked.has(stageIndex);
  const allAnswered = stage.fields.every((f) => picks[f.id]);

  function choose(fieldId: string, optionId: string) {
    if (stageChecked) return; // locked after checking
    setPicks((p) => ({ ...p, [fieldId]: optionId }));
  }

  function checkStage() {
    if (!allAnswered) return;
    setChecked((c) => new Set(c).add(stageIndex));
  }

  function next() {
    if (!isLastStage) {
      setStageIndex((i) => i + 1);
      return;
    }
    // Grade every field across all stages, in order.
    const fields = allFields(lab);
    const verdicts: Verdict[] = fields.map((f) => {
      const pickedId = picks[f.id];
      const opt = f.options.find((o) => o.id === pickedId);
      return opt?.correct ? "correct" : "wrong";
    });
    onComplete({
      verdicts,
      fieldLabels: fields.map((f) => f.label),
      timeTakenSec: Math.round((Date.now() - startedAt) / 1000),
    });
  }

  const correctSoFar = useMemo(() => {
    return allFields(lab).filter((f) => {
      const opt = f.options.find((o) => o.id === picks[f.id]);
      return opt?.correct;
    }).length;
  }, [lab, picks]);
  const totalFields = allFields(lab).length;

  return (
    <div className="space-y-4">
      {/* Lab header / objective */}
      <div className="rounded-2xl border border-border bg-panel p-4">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="rounded-md bg-accent/15 px-2 py-0.5 text-[11px] font-semibold text-accent">
              🧪 Sandbox Lab
            </span>
            <span className="rounded-md bg-panel-2 px-2 py-0.5 text-[11px] font-medium text-muted">
              {lab.portal}
            </span>
          </div>
          <button
            onClick={onAbort}
            className="rounded-lg border border-border px-2.5 py-1 text-xs text-muted hover:bg-panel-2"
          >
            Exit lab
          </button>
        </div>
        <h2 className="text-lg font-bold leading-tight">{scenario.title}</h2>
        <p className="mt-1.5 text-sm leading-relaxed text-foreground/80">
          <span className="font-semibold text-foreground/90">Objective: </span>
          {lab.objective}
        </p>
        {lab.breadcrumb && (
          <div className="mt-2 font-mono text-[11px] text-muted">
            {lab.breadcrumb}
          </div>
        )}
      </div>

      {/* Wizard layout: stage rail + active blade */}
      <div className="grid gap-4 sm:grid-cols-[180px_1fr]">
        {/* Stage rail */}
        <ol className="hidden flex-col gap-1 sm:flex">
          {lab.stages.map((st, i) => {
            const done = checked.has(i) && i !== stageIndex;
            const current = i === stageIndex;
            return (
              <li
                key={i}
                className="flex items-center gap-2 rounded-lg px-2.5 py-2 text-xs"
                style={{
                  background: current ? "var(--panel)" : "transparent",
                  border: `1px solid ${current ? "var(--accent)" : "transparent"}`,
                  color: current
                    ? "var(--foreground)"
                    : done
                      ? "var(--ok)"
                      : "var(--muted)",
                }}
              >
                <span
                  className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[10px] font-bold"
                  style={{
                    background: current
                      ? "var(--accent)"
                      : done
                        ? "rgba(34,197,94,0.18)"
                        : "var(--panel-2)",
                    color: current ? "#fff" : done ? "var(--ok)" : "var(--muted)",
                  }}
                >
                  {done ? "✓" : i + 1}
                </span>
                <span className="truncate font-medium">{st.title}</span>
              </li>
            );
          })}
        </ol>

        {/* Active blade */}
        <div className="rounded-2xl border border-accent/40 bg-panel p-4">
          <div className="mb-3 flex items-center justify-between gap-2">
            <SectionHeader
              icon="⚙️"
              title={stage.title}
              sub={`Blade ${stageIndex + 1} of ${lab.stages.length}`}
            />
            <div className="flex gap-1">
              {lab.stages.map((_, i) => (
                <span
                  key={i}
                  className="h-1.5 w-6 rounded-full"
                  style={{
                    background:
                      checked.has(i) || i < stageIndex
                        ? "var(--accent)"
                        : "var(--border)",
                  }}
                />
              ))}
            </div>
          </div>

          {stage.intro && (
            <p className="mb-4 rounded-lg border border-border bg-panel-2 p-3 text-xs leading-relaxed text-muted">
              {stage.intro}
            </p>
          )}

          <div className="space-y-5">
            {stage.fields.map((field) => (
              <LabFieldControl
                key={field.id}
                field={field}
                pickedId={picks[field.id]}
                revealed={stageChecked}
                onChoose={(optId) => choose(field.id, optId)}
              />
            ))}
          </div>

          <div className="mt-5 flex items-center justify-between gap-3">
            <span className="text-[11px] text-muted">
              {stageChecked
                ? "Configuration checked — review feedback below each setting."
                : allAnswered
                  ? "All settings chosen. Check your configuration."
                  : "Configure every setting to continue."}
            </span>
            {!stageChecked ? (
              <button
                onClick={checkStage}
                disabled={!allAnswered}
                className="shrink-0 rounded-xl bg-gradient-to-r from-accent to-accent-2 px-4 py-2 text-sm font-bold text-white hover:opacity-90 disabled:opacity-40"
              >
                Check configuration
              </button>
            ) : (
              <button
                onClick={next}
                className="animate-pop shrink-0 rounded-xl bg-gradient-to-r from-accent to-accent-2 px-4 py-2 text-sm font-bold text-white hover:opacity-90"
              >
                {isLastStage ? "Finish lab & grade →" : "Next blade →"}
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="text-center text-[11px] text-muted">
        Progress: {correctSoFar}/{totalFields} settings correct so far
      </div>
    </div>
  );
}

function LabFieldControl({
  field,
  pickedId,
  revealed,
  onChoose,
}: {
  field: LabField;
  pickedId: string | undefined;
  revealed: boolean;
  onChoose: (optionId: string) => void;
}) {
  const pickedOpt = field.options.find((o) => o.id === pickedId);
  return (
    <div>
      <div className="mb-1.5">
        <div className="text-sm font-semibold text-foreground">
          {field.label}
        </div>
        {field.hint && (
          <div className="text-[11px] text-muted">{field.hint}</div>
        )}
      </div>
      <div className="space-y-1.5">
        {field.options.map((o) => {
          const chosen = pickedId === o.id;
          let border = "var(--border)";
          let bg = "var(--panel-2)";
          if (revealed) {
            if (o.correct) {
              border = "var(--ok)";
              bg = "rgba(34,197,94,0.08)";
            } else if (chosen) {
              border = "var(--error)";
              bg = "rgba(239,68,68,0.08)";
            }
          } else if (chosen) {
            border = "var(--accent)";
            bg = "rgba(59,130,246,0.10)";
          }
          return (
            <button
              key={o.id}
              disabled={revealed}
              onClick={() => onChoose(o.id)}
              className="block w-full rounded-xl border p-2.5 text-left text-sm transition-all enabled:hover:border-accent"
              style={{ borderColor: border, background: bg }}
            >
              <div className="flex items-start gap-2">
                <span
                  className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border"
                  style={{
                    borderColor: chosen ? "var(--accent)" : "var(--border)",
                    background: chosen ? "var(--accent)" : "transparent",
                  }}
                >
                  {chosen && (
                    <span className="h-1.5 w-1.5 rounded-full bg-white" />
                  )}
                </span>
                <div className="min-w-0">
                  <span className="text-foreground/90">{o.label}</span>
                  {o.hint && (
                    <span className="ml-1 text-[11px] text-muted">
                      — {o.hint}
                    </span>
                  )}
                </div>
                {revealed && o.correct && (
                  <span className="ml-auto shrink-0 text-xs font-bold text-ok">
                    ✓ correct
                  </span>
                )}
              </div>
            </button>
          );
        })}
      </div>
      {revealed && pickedOpt && (
        <div
          className="animate-pop mt-1.5 rounded-lg px-3 py-2 text-xs"
          style={{
            background: "var(--panel-2)",
            borderLeft: `3px solid ${
              pickedOpt.correct ? "var(--ok)" : "var(--error)"
            }`,
          }}
        >
          <span
            className="font-bold"
            style={{ color: pickedOpt.correct ? "var(--ok)" : "var(--error)" }}
          >
            {pickedOpt.correct ? "✓ " : "✕ "}
          </span>
          <span className="text-foreground/80">{pickedOpt.feedback}</span>
        </div>
      )}
    </div>
  );
}
