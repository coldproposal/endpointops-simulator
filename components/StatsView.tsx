"use client";

import { useEffect, useMemo, useState } from "react";
import { loadAnalytics, loadBeta, loadFeedback } from "@/lib/engagement";
import type { PlayerState, Scenario, SkillCategory } from "@/lib/types";

function StatCard({
  icon,
  label,
  value,
  sub,
  color,
}: {
  icon: string;
  label: string;
  value: string;
  sub?: string;
  color?: string;
}) {
  return (
    <div className="rounded-2xl border border-border bg-panel p-4">
      <div className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-muted">
        <span className="text-base">{icon}</span>
        {label}
      </div>
      <div
        className="font-mono text-3xl font-black"
        style={{ color: color ?? "var(--foreground)" }}
      >
        {value}
      </div>
      {sub && <div className="mt-1 text-[11px] text-muted">{sub}</div>}
    </div>
  );
}

export function StatsView({
  player,
  scenarios,
}: {
  player: PlayerState;
  scenarios: Scenario[];
}) {
  // Analytics live in localStorage and are read on mount (client only).
  const [analytics, setAnalytics] = useState({ visits: 0, sessions: 0 });
  const [betaCount, setBetaCount] = useState(0);
  const [feedbackCount, setFeedbackCount] = useState(0);

  useEffect(() => {
    setAnalytics(loadAnalytics());
    setBetaCount(loadBeta().emails.length);
    setFeedbackCount(loadFeedback().length);
  }, []);

  const derived = useMemo(() => {
    const attempts = player.attempts;
    const totalTickets = attempts.length;

    // Average accuracy across all completed tickets.
    const avgScore =
      totalTickets === 0
        ? 0
        : Math.round(
            (attempts.reduce(
              (sum, a) => sum + (a.maxScore > 0 ? a.score / a.maxScore : 0),
              0,
            ) /
              totalTickets) *
              100,
          );

    // Most played category — map each attempt's scenario to its category.
    const catById = new Map<string, SkillCategory>(
      scenarios.map((s) => [s.id, s.category]),
    );
    const playsByCat = new Map<string, number>();
    for (const a of attempts) {
      const cat = catById.get(a.scenarioId);
      if (!cat) continue;
      playsByCat.set(cat, (playsByCat.get(cat) ?? 0) + 1);
    }
    let topCategory = "—";
    let topPlays = 0;
    for (const [cat, n] of playsByCat) {
      if (n > topPlays) {
        topPlays = n;
        topCategory = cat;
      }
    }

    return { totalTickets, avgScore, topCategory, topPlays };
  }, [player.attempts, scenarios]);

  const avgColor =
    derived.avgScore >= 75
      ? "var(--ok)"
      : derived.avgScore >= 40
        ? "var(--warn)"
        : "var(--error)";

  return (
    <div className="mx-auto max-w-3xl">
      <div className="mb-5">
        <h2 className="text-xl font-black">📈 Stats</h2>
        <p className="text-sm text-muted">
          Usage and performance — all tracked locally in your browser.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <StatCard
          icon="👀"
          label="Total Visitors"
          value={analytics.visits.toLocaleString()}
          sub="Counted once per browser session"
        />
        <StatCard
          icon="📅"
          label="Sessions"
          value={analytics.sessions.toLocaleString()}
          sub="Unique days played"
        />
        <StatCard
          icon="✅"
          label="Tickets Completed"
          value={derived.totalTickets.toLocaleString()}
          sub="Across all categories"
          color="var(--accent)"
        />
        <StatCard
          icon="🎯"
          label="Average Score"
          value={`${derived.avgScore}%`}
          sub="Accuracy over completed tickets"
          color={avgColor}
        />
        <StatCard
          icon="🏆"
          label="Most Played"
          value={derived.topCategory}
          sub={
            derived.topPlays > 0
              ? `${derived.topPlays} ticket${derived.topPlays === 1 ? "" : "s"} played`
              : "No tickets yet"
          }
        />
        <StatCard
          icon="🚀"
          label="Beta Signups"
          value={betaCount.toLocaleString()}
          sub={`${feedbackCount} feedback submission${feedbackCount === 1 ? "" : "s"}`}
        />
      </div>

      <p className="mt-5 text-center text-[11px] text-muted">
        Stats reset if you clear your browser storage. No data leaves this
        device.
      </p>
    </div>
  );
}
