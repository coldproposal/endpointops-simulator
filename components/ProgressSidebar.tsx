"use client";

import {
  BADGES,
  SKILL_CATEGORIES,
  jobReadiness,
  levelInfo,
} from "@/lib/game";
import type { PlayerState, Scenario, SkillCategory } from "@/lib/types";

const SKILL_META: Record<SkillCategory, { icon: string; color: string }> = {
  Intune: { icon: "🛠️", color: "#3b82f6" },
  "Entra ID": { icon: "🔐", color: "#8b5cf6" },
  "AWS / Cloud": { icon: "☁️", color: "#f59e0b" },
  "Desktop / DEX": { icon: "🖥️", color: "#22c55e" },
  "M365 / O365": { icon: "📧", color: "#ec4899" },
  "Onboarding / Offboarding": { icon: "🔄", color: "#14b8a6" },
  "Workday / HRIS": { icon: "🧩", color: "#eab308" },
  "Sandbox Labs": { icon: "🧪", color: "#06b6d4" },
  "Networking / Cisco": { icon: "🔀", color: "#0ea5e9" },
};

function Bar({
  value,
  max,
  color,
}: {
  value: number;
  max: number;
  color: string;
}) {
  const pct = max > 0 ? Math.min(100, (value / max) * 100) : 0;
  return (
    <div className="h-2 w-full overflow-hidden rounded-full bg-panel-2">
      <div
        className="h-full rounded-full transition-all duration-500"
        style={{ width: `${pct}%`, background: color }}
      />
    </div>
  );
}

export function ProgressSidebar({
  player,
  scenarios,
}: {
  player: PlayerState;
  scenarios: Scenario[];
}) {
  const info = levelInfo(player.xp);
  const readiness = jobReadiness(player, scenarios);
  const maxSkill = Math.max(
    600,
    ...SKILL_CATEGORIES.map((c) => player.skillXp[c]),
  );

  return (
    <div className="space-y-4">
      {/* Level card */}
      <div className="rounded-2xl border border-border bg-panel p-4">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-xs uppercase tracking-wide text-muted">
              Level {info.level}
            </div>
            <div className="text-sm font-bold text-foreground">
              {info.title}
            </div>
          </div>
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-accent to-accent-2 text-lg font-black text-white">
            {info.level}
          </div>
        </div>
        <div className="mt-3">
          <Bar
            value={info.xpIntoLevel}
            max={info.xpForNext}
            color="linear-gradient(90deg,var(--accent),var(--accent-2))"
          />
          <div className="mt-1 flex justify-between text-[11px] text-muted">
            <span>{player.xp.toLocaleString()} XP total</span>
            <span>
              {info.xpForNext - info.xpIntoLevel} XP to L{info.level + 1}
            </span>
          </div>
        </div>
      </div>

      {/* Job readiness */}
      <div className="rounded-2xl border border-border bg-panel p-4">
        <div className="mb-2 flex items-center justify-between">
          <span className="text-xs font-bold uppercase tracking-wide text-muted">
            Job Readiness
          </span>
          <span
            className="font-mono text-lg font-black"
            style={{
              color:
                readiness >= 75
                  ? "var(--ok)"
                  : readiness >= 40
                    ? "var(--warn)"
                    : "var(--error)",
            }}
          >
            {readiness}%
          </span>
        </div>
        <Bar
          value={readiness}
          max={100}
          color={
            readiness >= 75
              ? "var(--ok)"
              : readiness >= 40
                ? "var(--warn)"
                : "var(--error)"
          }
        />
        <p className="mt-2 text-[11px] leading-snug text-muted">
          {readiness >= 75
            ? "Interview-ready across the board. 🏆"
            : "Mastery across all categories raises this. Re-run tickets for higher accuracy."}
        </p>
      </div>

      {/* Skill breakdown */}
      <div className="rounded-2xl border border-border bg-panel p-4">
        <div className="mb-3 text-xs font-bold uppercase tracking-wide text-muted">
          Skill Tracks
        </div>
        <div className="space-y-3">
          {SKILL_CATEGORIES.map((cat) => {
            const meta = SKILL_META[cat];
            return (
              <div key={cat}>
                <div className="mb-1 flex items-center justify-between text-xs">
                  <span className="flex items-center gap-1.5 font-medium">
                    <span>{meta.icon}</span>
                    {cat}
                  </span>
                  <span className="font-mono text-muted">
                    {player.skillXp[cat]} XP
                  </span>
                </div>
                <Bar
                  value={player.skillXp[cat]}
                  max={maxSkill}
                  color={meta.color}
                />
              </div>
            );
          })}
        </div>
      </div>

      {/* Badges */}
      <div className="rounded-2xl border border-border bg-panel p-4">
        <div className="mb-3 flex items-center justify-between">
          <span className="text-xs font-bold uppercase tracking-wide text-muted">
            Badges
          </span>
          <span className="text-[11px] text-muted">
            {player.badges.length}/{BADGES.length}
          </span>
        </div>
        <div className="grid grid-cols-5 gap-2">
          {BADGES.map((b) => {
            const earned = player.badges.includes(b.id);
            return (
              <div
                key={b.id}
                title={`${b.name} — ${b.description}`}
                className="group relative flex aspect-square items-center justify-center rounded-lg border text-lg"
                style={{
                  borderColor: earned ? "var(--accent)" : "var(--border)",
                  background: earned ? "rgba(59,130,246,0.12)" : "var(--panel-2)",
                  filter: earned ? "none" : "grayscale(1)",
                  opacity: earned ? 1 : 0.4,
                }}
              >
                {b.icon}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
