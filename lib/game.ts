import type {
  Attempt,
  Badge,
  PlayerState,
  Scenario,
  SkillCategory,
  Verdict,
} from "./types";

export const SKILL_CATEGORIES: SkillCategory[] = [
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

/** Points awarded per verdict, before speed bonus. */
export const VERDICT_POINTS: Record<Verdict, number> = {
  correct: 100,
  partial: 45,
  wrong: 0,
};

export const STORAGE_KEY = "endpointops.player.v1";

export function emptyPlayer(): PlayerState {
  return {
    xp: 0,
    attempts: [],
    badges: [],
    skillXp: {
      Intune: 0,
      "Entra ID": 0,
      "AWS / Cloud": 0,
      "Desktop / DEX": 0,
      "M365 / O365": 0,
      "Onboarding / Offboarding": 0,
      "Workday / HRIS": 0,
      "Sandbox Labs": 0,
      "Networking / Cisco": 0,
    },
  };
}

// ---- Leveling ----
// XP needed to reach level N grows quadratically: cumulative = 250 * (N-1)^2 ... light curve.
export function levelForXp(xp: number): number {
  return Math.floor(Math.sqrt(xp / 250)) + 1;
}

export function xpForLevel(level: number): number {
  return 250 * Math.pow(level - 1, 2);
}

export interface LevelInfo {
  level: number;
  title: string;
  xpIntoLevel: number;
  xpForNext: number;
  progress: number; // 0..1
}

const LEVEL_TITLES = [
  "Help Desk Intern",
  "Service Desk Analyst",
  "Endpoint Technician",
  "Endpoint Engineer",
  "Senior Endpoint Engineer",
  "Cloud Endpoint Architect",
  "Modern Workplace Lead",
];

export function levelInfo(xp: number): LevelInfo {
  const level = levelForXp(xp);
  const base = xpForLevel(level);
  const next = xpForLevel(level + 1);
  const xpIntoLevel = xp - base;
  const xpForNext = next - base;
  const title = LEVEL_TITLES[Math.min(level - 1, LEVEL_TITLES.length - 1)];
  return {
    level,
    title,
    xpIntoLevel,
    xpForNext,
    progress: xpForNext > 0 ? xpIntoLevel / xpForNext : 1,
  };
}

// ---- Scoring a single scenario run ----

export interface RunResult {
  baseScore: number;
  speedBonus: number;
  total: number;
  maxScore: number;
  accuracyPct: number;
  verdicts: Verdict[];
  perfect: boolean;
  timeTakenSec: number;
}

export function scoreRun(
  scenario: Scenario,
  verdicts: Verdict[],
  timeTakenSec: number,
): RunResult {
  const baseScore = verdicts.reduce((sum, v) => sum + VERDICT_POINTS[v], 0);
  // One graded item per verdict. For standard scenarios this equals
  // steps.length (each step is answered once); for Sandbox Labs the graded
  // items are the configured fields, which have no entries in `steps`.
  const maxScore = verdicts.length * VERDICT_POINTS.correct;

  // Speed bonus: up to +50% of base if solved well within SLA, fading to 0 at SLA.
  const slaSec = scenario.slaMinutes * 60;
  const speedFactor = Math.max(0, 1 - timeTakenSec / slaSec); // 1 at t=0, 0 at SLA
  const speedBonus = Math.round(baseScore * 0.5 * speedFactor);

  // Difficulty multiplier baked into XP, not raw score.
  const total = baseScore + speedBonus;
  const accuracyPct = maxScore > 0 ? Math.round((baseScore / maxScore) * 100) : 0;
  const perfect = verdicts.every((v) => v === "correct");

  return {
    baseScore,
    speedBonus,
    total,
    maxScore,
    accuracyPct,
    verdicts,
    perfect,
    timeTakenSec,
  };
}

/** XP earned = total score * difficulty multiplier. */
export function xpForRun(scenario: Scenario, run: RunResult): number {
  return Math.round(run.total * (1 + (scenario.difficulty - 1) * 0.35));
}

// ---- Badges ----

export const BADGES: Badge[] = [
  { id: "first-ticket", name: "First Responder", description: "Close your first ticket.", icon: "🎫" },
  { id: "flawless", name: "Flawless Victory", description: "Score a perfect run with no wrong answers.", icon: "💯" },
  { id: "speed-demon", name: "Speed Demon", description: "Resolve a ticket in under half the SLA time.", icon: "⚡" },
  { id: "intune-pro", name: "Intune Pro", description: "Earn 600+ XP in the Intune category.", icon: "🛠️" },
  { id: "identity-guru", name: "Identity Guru", description: "Earn 600+ XP in the Entra ID category.", icon: "🔐" },
  { id: "cloud-keeper", name: "Cloud Keeper", description: "Earn 600+ XP in AWS / Cloud.", icon: "☁️" },
  { id: "dex-whisperer", name: "DEX Whisperer", description: "Earn 600+ XP in Desktop / DEX.", icon: "🖥️" },
  { id: "m365-admin", name: "M365 Admin", description: "Earn 600+ XP in M365 / O365.", icon: "📧" },
  { id: "lifecycle-pro", name: "Lifecycle Pro", description: "Earn 600+ XP in Onboarding / Offboarding.", icon: "🔄" },
  { id: "hris-integrator", name: "HRIS Integrator", description: "Earn 600+ XP in Workday / HRIS.", icon: "🧩" },
  { id: "packet-pusher", name: "Packet Pusher", description: "Earn 600+ XP in Networking / Cisco.", icon: "🔀" },
  { id: "lab-graduate", name: "Lab Graduate", description: "Complete a Sandbox Lab with a flawless config.", icon: "🧪" },
  { id: "well-rounded", name: "Well-Rounded Engineer", description: "Earn XP in all skill categories.", icon: "🧭" },
  { id: "veteran", name: "Veteran", description: "Close 10 tickets.", icon: "🎖️" },
  { id: "job-ready", name: "Job Ready", description: "Reach 75% overall job-readiness.", icon: "🏆" },
];

export function evaluateBadges(
  player: PlayerState,
  jobReadiness: number,
): string[] {
  const earned = new Set(player.badges);

  if (player.attempts.length >= 1) earned.add("first-ticket");
  if (player.attempts.length >= 10) earned.add("veteran");
  if (player.attempts.some((a) => a.verdicts.every((v) => v === "correct")))
    earned.add("flawless");
  if (player.skillXp["Intune"] >= 600) earned.add("intune-pro");
  if (player.skillXp["Entra ID"] >= 600) earned.add("identity-guru");
  if (player.skillXp["AWS / Cloud"] >= 600) earned.add("cloud-keeper");
  if (player.skillXp["Desktop / DEX"] >= 600) earned.add("dex-whisperer");
  if (player.skillXp["M365 / O365"] >= 600) earned.add("m365-admin");
  if (player.skillXp["Onboarding / Offboarding"] >= 600)
    earned.add("lifecycle-pro");
  if (player.skillXp["Workday / HRIS"] >= 600) earned.add("hris-integrator");
  if (player.skillXp["Networking / Cisco"] >= 600) earned.add("packet-pusher");
  if (
    player.attempts.some(
      (a) =>
        a.scenarioId.startsWith("lab-") &&
        a.verdicts.length > 0 &&
        a.verdicts.every((v) => v === "correct"),
    )
  )
    earned.add("lab-graduate");
  if (SKILL_CATEGORIES.every((c) => player.skillXp[c] > 0))
    earned.add("well-rounded");
  if (jobReadiness >= 75) earned.add("job-ready");

  return Array.from(earned);
}

// ---- Job readiness ----
// A blend of breadth (categories touched), depth (best accuracy per scenario), and volume.
export function jobReadiness(
  player: PlayerState,
  scenarios: Scenario[],
): number {
  if (scenarios.length === 0) return 0;

  // Best accuracy achieved per scenario (0..1).
  const bestByScenario = new Map<string, number>();
  for (const a of player.attempts) {
    const acc = a.maxScore > 0 ? a.score / a.maxScore : 0;
    const prev = bestByScenario.get(a.scenarioId) ?? 0;
    if (acc > prev) bestByScenario.set(a.scenarioId, acc);
  }

  const coverageScore =
    Array.from(bestByScenario.values()).reduce((s, v) => s + v, 0) /
    scenarios.length;

  const categoriesTouched = SKILL_CATEGORIES.filter(
    (c) => player.skillXp[c] > 0,
  ).length;
  const breadthScore = categoriesTouched / SKILL_CATEGORIES.length;

  // Weight: 70% coverage/mastery across the catalog, 30% breadth across categories.
  return Math.round((coverageScore * 0.7 + breadthScore * 0.3) * 100);
}

/** Apply a completed run to the player state (pure — returns a new state). */
export function applyRun(
  player: PlayerState,
  scenario: Scenario,
  run: RunResult,
  scenarios: Scenario[],
): { next: PlayerState; xpGained: number; newBadges: string[] } {
  const xpGained = xpForRun(scenario, run);
  const attempt: Attempt = {
    scenarioId: scenario.id,
    score: run.baseScore,
    maxScore: run.maxScore,
    timeTakenSec: run.timeTakenSec,
    verdicts: run.verdicts,
    completedAt: stableNow(player),
  };

  const next: PlayerState = {
    ...player,
    xp: player.xp + xpGained,
    attempts: [...player.attempts, attempt],
    skillXp: {
      ...player.skillXp,
      [scenario.category]: player.skillXp[scenario.category] + xpGained,
    },
    badges: player.badges,
  };

  const readiness = jobReadiness(next, scenarios);
  const allBadges = evaluateBadges(next, readiness);
  const newBadges = allBadges.filter((b) => !player.badges.includes(b));
  next.badges = allBadges;

  return { next, xpGained, newBadges };
}

// Monotonic-ish timestamp without relying on Date in shared logic paths.
function stableNow(player: PlayerState): number {
  // attempts increase over time; use a coarse counter offset for determinism in tests,
  // but in the browser we overwrite with Date.now at the call site.
  return player.attempts.length + 1;
}

// ---- Persistence ----

export function loadPlayer(): PlayerState {
  if (typeof window === "undefined") return emptyPlayer();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return emptyPlayer();
    const parsed = JSON.parse(raw) as PlayerState;
    // Merge with empty to tolerate schema additions.
    const base = emptyPlayer();
    return {
      ...base,
      ...parsed,
      skillXp: { ...base.skillXp, ...parsed.skillXp },
    };
  } catch {
    return emptyPlayer();
  }
}

export function savePlayer(player: PlayerState): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(player));
}
