"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  DashboardGrid,
  LogPanels,
  PriorityTag,
  SectionHeader,
  VerdictPill,
} from "@/components/widgets";
import { ProgressSidebar } from "@/components/ProgressSidebar";
import { ScenarioEditor } from "@/components/ScenarioEditor";
import { LabView, type LabResult } from "@/components/LabView";
import { ConsolesView } from "@/components/ConsolesView";
import { CommandReference } from "@/components/CommandReference";
import { StatsView } from "@/components/StatsView";
import { FeedbackButton } from "@/components/FeedbackButton";
import { BetaSignup } from "@/components/BetaSignup";
import { recordVisit } from "@/lib/engagement";
import {
  BADGES,
  applyRun,
  levelInfo,
  loadPlayer,
  savePlayer,
  scoreRun,
} from "@/lib/game";
import { allScenarios } from "@/lib/scenarios";
import type { Choice, PlayerState, Scenario, Verdict } from "@/lib/types";

type View =
  | "queue"
  | "play"
  | "lab"
  | "result"
  | "editor"
  | "consoles"
  | "commands"
  | "stats";

interface ActiveRun {
  scenario: Scenario;
  stepIndex: number;
  /** Chosen choice per step (null = not yet answered). */
  picks: (Choice | null)[];
  startedAt: number;
}

interface FinishedRun {
  scenario: Scenario;
  verdicts: Verdict[];
  /** Per-graded-item labels (step kinds for scenarios, field names for labs). */
  itemLabels: string[];
  /** Picked choices for diagnose/remediate scenarios (empty for labs). */
  picks: Choice[];
  timeTakenSec: number;
  score: ReturnType<typeof scoreRun>;
  xpGained: number;
  newBadges: string[];
}

function fmtTime(sec: number): string {
  const m = Math.floor(Math.abs(sec) / 60);
  const s = Math.abs(sec) % 60;
  return `${sec < 0 ? "-" : ""}${m}:${String(s).padStart(2, "0")}`;
}

export default function Home() {
  const [player, setPlayer] = useState<PlayerState | null>(null);
  const [scenarios, setScenarios] = useState<Scenario[]>([]);
  const [view, setView] = useState<View>("queue");
  const [active, setActive] = useState<ActiveRun | null>(null);
  const [activeLab, setActiveLab] = useState<{
    scenario: Scenario;
    startedAt: number;
  } | null>(null);
  const [finished, setFinished] = useState<FinishedRun | null>(null);
  const [now, setNow] = useState<number>(0);
  const [categoryFilter, setCategoryFilter] = useState<string>("All");

  useEffect(() => {
    setPlayer(loadPlayer());
    setScenarios(allScenarios());
    recordVisit();
  }, []);

  const reloadScenarios = useCallback(() => {
    setScenarios(allScenarios());
  }, []);

  const tickRef = useRef<ReturnType<typeof setInterval> | null>(null);
  useEffect(() => {
    if (view === "play" && active) {
      setNow(Date.now());
      tickRef.current = setInterval(() => setNow(Date.now()), 1000);
      return () => {
        if (tickRef.current) clearInterval(tickRef.current);
      };
    }
  }, [view, active]);

  const startScenario = useCallback((scenario: Scenario) => {
    setFinished(null);
    if (scenario.lab) {
      setActive(null);
      setActiveLab({ scenario, startedAt: Date.now() });
      setView("lab");
      return;
    }
    setActiveLab(null);
    setActive({
      scenario,
      stepIndex: 0,
      picks: scenario.steps.map(() => null),
      startedAt: Date.now(),
    });
    setView("play");
  }, []);

  const pickChoice = useCallback(
    (choice: Choice) => {
      setActive((prev) => {
        if (!prev) return prev;
        if (prev.picks[prev.stepIndex]) return prev; // already answered
        const picks = [...prev.picks];
        picks[prev.stepIndex] = choice;
        return { ...prev, picks };
      });
    },
    [],
  );

  const advance = useCallback(() => {
    if (!active || !player) return;
    const isLast = active.stepIndex >= active.scenario.steps.length - 1;
    if (!isLast) {
      setActive({ ...active, stepIndex: active.stepIndex + 1 });
      return;
    }
    const picks = active.picks.filter((p): p is Choice => p !== null);
    const verdicts = picks.map((p) => p.verdict);
    const timeTakenSec = Math.round((Date.now() - active.startedAt) / 1000);
    const score = scoreRun(active.scenario, verdicts, timeTakenSec);
    const { next, xpGained, newBadges } = applyRun(
      player,
      active.scenario,
      score,
      scenarios,
    );
    next.attempts[next.attempts.length - 1].completedAt = Date.now();
    setPlayer(next);
    savePlayer(next);
    setFinished({
      scenario: active.scenario,
      verdicts,
      itemLabels: active.scenario.steps.map((s) =>
        s.kind === "diagnose" ? "Diagnosis" : "Remediation",
      ),
      picks,
      timeTakenSec,
      score,
      xpGained,
      newBadges,
    });
    setView("result");
    setActive(null);
  }, [active, player, scenarios]);

  const finishLab = useCallback(
    (scenario: Scenario, result: LabResult) => {
      if (!player) return;
      const { verdicts, fieldLabels, timeTakenSec } = result;
      const score = scoreRun(scenario, verdicts, timeTakenSec);
      const { next, xpGained, newBadges } = applyRun(
        player,
        scenario,
        score,
        scenarios,
      );
      next.attempts[next.attempts.length - 1].completedAt = Date.now();
      setPlayer(next);
      savePlayer(next);
      setFinished({
        scenario,
        verdicts,
        itemLabels: fieldLabels,
        picks: [],
        timeTakenSec,
        score,
        xpGained,
        newBadges,
      });
      setView("result");
      setActiveLab(null);
    },
    [player, scenarios],
  );

  const info = useMemo(
    () => (player ? levelInfo(player.xp) : null),
    [player],
  );

  if (!player || !info) {
    return (
      <main className="flex flex-1 items-center justify-center text-muted">
        Loading EndpointOps Simulator…
      </main>
    );
  }

  const completedIds = new Set(player.attempts.map((a) => a.scenarioId));

  return (
    <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-5 sm:px-6">
      <header className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-accent to-accent-2 text-xl">
            🛡️
          </div>
          <div>
            <h1 className="text-lg font-black tracking-tight">
              EndpointOps Simulator
            </h1>
            <p className="text-xs text-muted">
              Enterprise endpoint engineering — train on real tickets
            </p>
          </div>
        </div>
        <nav className="flex items-center gap-1 rounded-xl border border-border bg-panel p-1">
          {(
            [
              ["queue", "🎫 Queue"],
              ["consoles", "🖥️ Consoles"],
              ["commands", "📖 Commands"],
              ["editor", "✏️ Editor"],
              ["stats", "📈 Stats"],
            ] as const
          ).map(([v, label]) => (
            <button
              key={v}
              onClick={() => {
                setView(v);
                setActive(null);
                setActiveLab(null);
              }}
              className="rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors"
              style={{
                background: view === v ? "var(--accent)" : "transparent",
                color: view === v ? "#fff" : "var(--muted)",
              }}
            >
              {label}
            </button>
          ))}
          <div className="ml-1 flex items-center gap-2 rounded-lg bg-panel-2 px-3 py-1.5">
            <span className="text-xs font-bold text-accent">L{info.level}</span>
            <span className="text-[11px] text-muted">
              {player.xp.toLocaleString()} XP
            </span>
          </div>
        </nav>
      </header>

      {view === "editor" ? (
        <ScenarioEditor onChanged={reloadScenarios} />
      ) : view === "consoles" ? (
        <ConsolesView />
      ) : view === "commands" ? (
        <CommandReference />
      ) : view === "stats" ? (
        <StatsView player={player} scenarios={scenarios} />
      ) : (
        <div className="grid gap-5 lg:grid-cols-[1fr_300px]">
          <div className="min-w-0">
            {view === "queue" && (
              <QueueView
                scenarios={scenarios}
                completedIds={completedIds}
                onStart={startScenario}
                categoryFilter={categoryFilter}
                setCategoryFilter={setCategoryFilter}
                bestByScenario={bestAccuracy(player)}
              />
            )}
            {view === "play" && active && (
              <PlayView
                active={active}
                now={now}
                onPick={pickChoice}
                onAdvance={advance}
                onAbort={() => {
                  setActive(null);
                  setView("queue");
                }}
              />
            )}
            {view === "lab" && activeLab && (
              <LabView
                scenario={activeLab.scenario}
                startedAt={activeLab.startedAt}
                onComplete={(result) =>
                  finishLab(activeLab.scenario, result)
                }
                onAbort={() => {
                  setActiveLab(null);
                  setView("queue");
                }}
              />
            )}
            {view === "result" && finished && (
              <ResultView
                finished={finished}
                onReplay={() => startScenario(finished.scenario)}
                onQueue={() => setView("queue")}
              />
            )}
          </div>
          <aside>
            <ProgressSidebar player={player} scenarios={scenarios} />
          </aside>
        </div>
      )}

      <FeedbackButton />
    </main>
  );
}

function bestAccuracy(player: PlayerState): Map<string, number> {
  const m = new Map<string, number>();
  for (const a of player.attempts) {
    const acc = a.maxScore > 0 ? Math.round((a.score / a.maxScore) * 100) : 0;
    m.set(a.scenarioId, Math.max(m.get(a.scenarioId) ?? 0, acc));
  }
  return m;
}

// ---------------- Queue ----------------

function QueueView({
  scenarios,
  completedIds,
  onStart,
  categoryFilter,
  setCategoryFilter,
  bestByScenario,
}: {
  scenarios: Scenario[];
  completedIds: Set<string>;
  onStart: (s: Scenario) => void;
  categoryFilter: string;
  setCategoryFilter: (c: string) => void;
  bestByScenario: Map<string, number>;
}) {
  const categories = [
    "All",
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
  const filtered = scenarios.filter(
    (s) => categoryFilter === "All" || s.category === categoryFilter,
  );

  return (
    <div>
      <BetaSignup />
      <div className="mb-4 flex flex-wrap items-center gap-2">
        {categories.map((c) => (
          <button
            key={c}
            onClick={() => setCategoryFilter(c)}
            className="rounded-full border px-3 py-1 text-xs font-semibold transition-colors"
            style={{
              borderColor:
                categoryFilter === c ? "var(--accent)" : "var(--border)",
              background:
                categoryFilter === c ? "rgba(59,130,246,0.15)" : "transparent",
              color: categoryFilter === c ? "var(--accent)" : "var(--muted)",
            }}
          >
            {c}
          </button>
        ))}
        <span className="ml-auto text-xs text-muted">
          {filtered.length} open ticket{filtered.length === 1 ? "" : "s"}
        </span>
      </div>

      <div className="space-y-3">
        {filtered.map((s) => {
          const done = completedIds.has(s.id);
          const best = bestByScenario.get(s.id);
          const isLab = !!s.lab;
          return (
            <button
              key={s.id}
              onClick={() => onStart(s)}
              className="group block w-full rounded-2xl border border-border bg-panel p-4 text-left transition-all hover:border-accent hover:bg-panel-2"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="mb-1.5 flex flex-wrap items-center gap-2">
                    {isLab ? (
                      <span className="inline-flex items-center gap-1 rounded-full border border-accent/50 px-2.5 py-0.5 text-xs font-semibold text-accent">
                        🧪 Guided Lab
                      </span>
                    ) : (
                      <PriorityTag priority={s.priority} />
                    )}
                    <span className="rounded-md bg-panel-2 px-2 py-0.5 text-[11px] font-medium text-muted">
                      {s.category}
                    </span>
                    <span className="text-[11px] text-muted">
                      {isLab
                        ? `${s.lab!.stages.length} blades · Difficulty ${"★".repeat(s.difficulty)}`
                        : `SLA ${s.slaMinutes}m · Difficulty ${"★".repeat(s.difficulty)}`}
                    </span>
                  </div>
                  <h3 className="font-bold leading-snug text-foreground">
                    {s.title}
                  </h3>
                  <p className="mt-1 line-clamp-2 text-xs text-muted">
                    {s.ticket.body}
                  </p>
                  <div className="mt-2 text-[11px] text-muted">
                    From{" "}
                    <span className="text-foreground/80">{s.ticket.from}</span> ·{" "}
                    {s.ticket.requester}
                  </div>
                </div>
                <div className="flex shrink-0 flex-col items-end gap-2">
                  {done ? (
                    <span className="rounded-full bg-ok/15 px-2.5 py-1 text-[11px] font-bold text-ok">
                      ✓ Best {best}%
                    </span>
                  ) : (
                    <span className="rounded-full bg-accent/15 px-2.5 py-1 text-[11px] font-bold text-accent">
                      New
                    </span>
                  )}
                  <span className="text-xs font-semibold text-accent opacity-0 transition-opacity group-hover:opacity-100">
                    {isLab ? "Start lab →" : "Take ticket →"}
                  </span>
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

// ---------------- Play ----------------

function PlayView({
  active,
  now,
  onPick,
  onAdvance,
  onAbort,
}: {
  active: ActiveRun;
  now: number;
  onPick: (c: Choice) => void;
  onAdvance: () => void;
  onAbort: () => void;
}) {
  const { scenario, stepIndex, picks, startedAt } = active;
  const step = scenario.steps[stepIndex];
  const pick = picks[stepIndex];
  const answered = pick !== null;
  const isLast = stepIndex >= scenario.steps.length - 1;

  const elapsed = Math.max(0, Math.round((now - startedAt) / 1000));
  const remaining = scenario.slaMinutes * 60 - elapsed;
  const slaColor =
    remaining < 0
      ? "var(--error)"
      : remaining < scenario.slaMinutes * 60 * 0.3
        ? "var(--warn)"
        : "var(--ok)";

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-border bg-panel p-4">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <PriorityTag priority={scenario.priority} />
            <span className="rounded-md bg-panel-2 px-2 py-0.5 text-[11px] font-medium text-muted">
              {scenario.category}
            </span>
          </div>
          <div className="flex items-center gap-3">
            <div className="text-right">
              <div className="text-[10px] uppercase text-muted">
                SLA Remaining
              </div>
              <div
                className="font-mono text-sm font-bold"
                style={{ color: slaColor }}
              >
                {fmtTime(remaining)}
              </div>
            </div>
            <button
              onClick={onAbort}
              className="rounded-lg border border-border px-2.5 py-1 text-xs text-muted hover:bg-panel-2"
            >
              Abandon
            </button>
          </div>
        </div>
        <h2 className="text-lg font-bold leading-tight">{scenario.title}</h2>
        <div className="mt-3 rounded-xl border border-border bg-panel-2 p-3 text-sm">
          <div className="mb-1.5 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-muted">
            <span>
              From:{" "}
              <span className="text-foreground/80">{scenario.ticket.from}</span>
            </span>
            <span>
              Requester:{" "}
              <span className="text-foreground/80">
                {scenario.ticket.requester}
              </span>
            </span>
            {scenario.ticket.device && (
              <span>
                Device:{" "}
                <span className="text-foreground/80">
                  {scenario.ticket.device}
                </span>
              </span>
            )}
            {scenario.ticket.affected && (
              <span>
                Impact:{" "}
                <span className="text-foreground/80">
                  {scenario.ticket.affected}
                </span>
              </span>
            )}
          </div>
          <p className="leading-relaxed text-foreground/90">
            “{scenario.ticket.body}”
          </p>
        </div>
      </div>

      <div className="rounded-2xl border border-border bg-panel p-4">
        <SectionHeader
          icon="📊"
          title="Dashboards"
          sub="Intune · Entra ID · Nexthink"
        />
        <DashboardGrid tiles={scenario.dashboards} />
      </div>

      <div className="rounded-2xl border border-border bg-panel p-4">
        <SectionHeader icon="🧾" title="Logs & Diagnostics" />
        <LogPanels logs={scenario.logs} />
      </div>

      <div className="rounded-2xl border border-accent/40 bg-panel p-4">
        <div className="mb-3 flex items-center justify-between">
          <SectionHeader
            icon={step.kind === "diagnose" ? "🔍" : "🛠️"}
            title={step.kind === "diagnose" ? "Diagnose" : "Remediate"}
            sub={`Step ${stepIndex + 1} of ${scenario.steps.length}`}
          />
          <div className="flex gap-1">
            {scenario.steps.map((_, i) => (
              <span
                key={i}
                className="h-1.5 w-6 rounded-full"
                style={{
                  background:
                    i < stepIndex || (i === stepIndex && answered)
                      ? "var(--accent)"
                      : "var(--border)",
                }}
              />
            ))}
          </div>
        </div>
        <p className="mb-3 font-semibold text-foreground">{step.prompt}</p>
        <div className="space-y-2">
          {step.choices.map((c) => {
            const chosen = pick?.id === c.id;
            let border = "var(--border)";
            let bg = "var(--panel-2)";
            if (answered) {
              if (c.verdict === "correct") {
                border = "var(--ok)";
                bg = "rgba(34,197,94,0.08)";
              } else if (chosen) {
                border =
                  c.verdict === "partial" ? "var(--warn)" : "var(--error)";
                bg =
                  c.verdict === "partial"
                    ? "rgba(245,158,11,0.08)"
                    : "rgba(239,68,68,0.08)";
              }
            }
            return (
              <div key={c.id}>
                <button
                  disabled={answered}
                  onClick={() => onPick(c)}
                  className="block w-full rounded-xl border p-3 text-left text-sm transition-all enabled:hover:border-accent"
                  style={{ borderColor: border, background: bg }}
                >
                  <div className="flex items-start gap-2">
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-panel text-[11px] font-bold uppercase text-muted">
                      {c.id}
                    </span>
                    <span className="text-foreground/90">{c.label}</span>
                  </div>
                </button>
                {answered && (chosen || c.verdict === "correct") && (
                  <div
                    className="animate-pop mt-1.5 flex items-start gap-2 rounded-lg px-3 py-2 text-xs"
                    style={{
                      background: "var(--panel-2)",
                      borderLeft: `3px solid ${
                        c.verdict === "correct"
                          ? "var(--ok)"
                          : c.verdict === "partial"
                            ? "var(--warn)"
                            : "var(--error)"
                      }`,
                    }}
                  >
                    <VerdictPill verdict={c.verdict} />
                    <span className="text-foreground/80">{c.feedback}</span>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {answered && (
          <button
            onClick={onAdvance}
            className="animate-pop mt-4 w-full rounded-xl bg-gradient-to-r from-accent to-accent-2 px-4 py-2.5 text-sm font-bold text-white hover:opacity-90"
          >
            {isLast ? "Submit & see results →" : "Next step →"}
          </button>
        )}
      </div>
    </div>
  );
}

// ---------------- Result ----------------

function ResultView({
  finished,
  onReplay,
  onQueue,
}: {
  finished: FinishedRun;
  onReplay: () => void;
  onQueue: () => void;
}) {
  const { scenario, score, xpGained, newBadges, timeTakenSec } = finished;
  const grade =
    score.accuracyPct >= 100
      ? { label: "Perfect", color: "var(--ok)" }
      : score.accuracyPct >= 70
        ? { label: "Solid", color: "var(--info)" }
        : score.accuracyPct >= 40
          ? { label: "Partial", color: "var(--warn)" }
          : { label: "Needs work", color: "var(--error)" };

  return (
    <div className="space-y-4">
      <div
        className="animate-pop rounded-2xl border bg-panel p-5"
        style={{ borderColor: grade.color }}
      >
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="text-xs uppercase tracking-wide text-muted">
              Ticket resolved
            </div>
            <h2 className="mt-0.5 text-lg font-black">{scenario.title}</h2>
          </div>
          <div
            className="rounded-xl px-4 py-2 text-center"
            style={{ background: `${grade.color}1a` }}
          >
            <div className="text-2xl font-black" style={{ color: grade.color }}>
              {grade.label}
            </div>
            <div className="text-[11px] text-muted">
              {score.accuracyPct}% accuracy
            </div>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <Stat label="Base score" value={String(score.baseScore)} />
          <Stat
            label="Speed bonus"
            value={`+${score.speedBonus}`}
            color="var(--info)"
          />
          <Stat
            label="Time"
            value={fmtTime(timeTakenSec)}
            sub={`SLA ${scenario.slaMinutes}m`}
          />
          <Stat label="XP gained" value={`+${xpGained}`} color="var(--accent)" />
        </div>

        <div className="mt-3 flex flex-wrap gap-2">
          {finished.verdicts.map((v, i) => (
            <div key={i} className="flex items-center gap-1.5 text-xs">
              <span className="text-muted">
                {finished.itemLabels[i] ?? `Item ${i + 1}`}:
              </span>
              <VerdictPill verdict={v} />
            </div>
          ))}
        </div>

        {newBadges.length > 0 && (
          <div className="mt-4 rounded-xl border border-accent/40 bg-accent/10 p-3">
            <div className="mb-1.5 text-xs font-bold text-accent">
              🏅 New badge{newBadges.length > 1 ? "s" : ""} unlocked!
            </div>
            <div className="flex flex-wrap gap-2">
              {newBadges.map((id) => {
                const b = BADGES.find((x) => x.id === id);
                if (!b) return null;
                return (
                  <span
                    key={id}
                    className="flex items-center gap-1.5 rounded-lg bg-panel px-2.5 py-1 text-xs font-semibold"
                  >
                    <span className="text-base">{b.icon}</span> {b.name}
                  </span>
                );
              })}
            </div>
          </div>
        )}
      </div>

      <div className="rounded-2xl border border-border bg-panel p-5">
        <SectionHeader
          icon="🎓"
          title="What you should take away"
          sub={scenario.concept}
        />
        <p className="text-sm leading-relaxed text-foreground/90">
          {scenario.explanation}
        </p>

        <div className="mt-4">
          <div className="mb-2 text-xs font-bold uppercase tracking-wide text-muted">
            Reference documentation
          </div>
          <div className="flex flex-col gap-1.5">
            {scenario.docs.map((d, i) => (
              <a
                key={i}
                href={d.url}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-2 rounded-lg border border-border bg-panel-2 px-3 py-2 text-sm text-accent hover:border-accent"
              >
                <span>🔗</span>
                <span className="truncate">{d.title}</span>
                <span className="ml-auto shrink-0 text-[11px] text-muted">
                  {hostOf(d.url)}
                </span>
              </a>
            ))}
          </div>
        </div>
      </div>

      <div className="flex gap-3">
        <button
          onClick={onReplay}
          className="flex-1 rounded-xl border border-border bg-panel px-4 py-2.5 text-sm font-semibold hover:bg-panel-2"
        >
          ↻ Replay for a better score
        </button>
        <button
          onClick={onQueue}
          className="flex-1 rounded-xl bg-gradient-to-r from-accent to-accent-2 px-4 py-2.5 text-sm font-bold text-white hover:opacity-90"
        >
          Back to ticket queue →
        </button>
      </div>
    </div>
  );
}

function hostOf(url: string): string {
  try {
    return new URL(url).hostname.replace("www.", "");
  } catch {
    return "";
  }
}

function Stat({
  label,
  value,
  sub,
  color,
}: {
  label: string;
  value: string;
  sub?: string;
  color?: string;
}) {
  return (
    <div className="rounded-xl border border-border bg-panel-2 p-3">
      <div className="text-[10px] uppercase tracking-wide text-muted">
        {label}
      </div>
      <div
        className="font-mono text-lg font-bold"
        style={{ color: color ?? "var(--foreground)" }}
      >
        {value}
      </div>
      {sub && <div className="text-[10px] text-muted">{sub}</div>}
    </div>
  );
}
