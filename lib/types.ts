// Core domain types for the EndpointOps Simulator

export type SkillCategory =
  | "Intune"
  | "Entra ID"
  | "AWS / Cloud"
  | "Desktop / DEX"
  | "M365 / O365"
  | "Onboarding / Offboarding"
  | "Workday / HRIS"
  | "Sandbox Labs"
  | "Networking / Cisco";

export type Priority = "P1" | "P2" | "P3" | "P4";

export type Verdict = "correct" | "partial" | "wrong";

/** A single multiple-choice option in a diagnosis or remediation step. */
export interface Choice {
  id: string;
  label: string;
  /** Short rationale shown after the player commits, explaining why right/wrong. */
  feedback: string;
  verdict: Verdict;
}

/** A decision step the player must complete (diagnosis or remediation). */
export interface Step {
  /** Prompt shown above the choices. */
  prompt: string;
  kind: "diagnose" | "remediate";
  choices: Choice[];
}

/** A simulated dashboard tile (Intune / Entra / Nexthink-style metric card). */
export interface DashboardTile {
  /**
   * The console the tile comes from. Known values get a branded badge color
   * (see SOURCE_BADGE in widgets.tsx); any other string falls back to a neutral
   * badge, so this stays open for new product surfaces.
   */
  source:
    | "Intune"
    | "Entra ID"
    | "Nexthink"
    | "AWS Console"
    | "M365 Admin"
    | "Exchange"
    | "Teams"
    | "SharePoint"
    | "OneDrive"
    | "Purview"
    | "Workday"
    | "Cisco IOS"
    | "Switch"
    | (string & {});
  label: string;
  value: string;
  /** Optional sub-text / context line. */
  hint?: string;
  /** Visual status — drives the accent color of the tile. */
  status?: "ok" | "warn" | "error" | "info";
}

/** A log / console / diagnostic panel. */
export interface LogPanel {
  label: string;
  /** Rendering hint for syntax/coloring. */
  kind: "event-log" | "powershell" | "json" | "error" | "terminal";
  lines: string[];
}

export interface DocLink {
  title: string;
  url: string;
}

// ---- Sandbox Labs ----
// Labs are an interactive, guided alternative to the diagnose/remediate flow:
// the player configures settings in a simulated admin-portal UI and the system
// validates each choice. A Scenario carrying a `lab` payload is played through
// the LabView instead of the standard PlayView.

/** One selectable value for a lab setting. */
export interface LabOption {
  id: string;
  label: string;
  /** Short helper shown under the option. */
  hint?: string;
  /** Whether this is the correct configuration for the objective. */
  correct: boolean;
  /** Explanation surfaced after the player validates the step. */
  feedback: string;
}

/** A single setting the player configures in a portal blade. */
export interface LabField {
  id: string;
  /** The setting name, e.g. "Block legacy authentication". */
  label: string;
  /** Optional context line under the label. */
  hint?: string;
  /** Rendering style of the control. All are single-select. */
  control: "select" | "radio" | "toggle";
  options: LabOption[];
}

/** A portal blade / wizard page grouping related settings. */
export interface LabStage {
  /** Blade title, e.g. "Conditions", "Grant", "Basics". */
  title: string;
  /** Optional intro text shown at the top of the blade. */
  intro?: string;
  fields: LabField[];
}

/** The interactive lab payload attached to a Scenario. */
export interface Lab {
  /** Simulated portal name, e.g. "Microsoft Entra admin center". */
  portal: string;
  /** What the player is building / the goal of the lab. */
  objective: string;
  /** Path shown as a breadcrumb in the simulated portal. */
  breadcrumb?: string;
  stages: LabStage[];
  /** Message shown when the configuration is fully correct. */
  successSummary: string;
}

export interface Scenario {
  id: string;
  category: SkillCategory;
  title: string;
  priority: Priority;
  /** SLA target in minutes — drives the speed bonus + countdown. */
  slaMinutes: number;
  /** Difficulty 1-3 used for XP scaling. */
  difficulty: 1 | 2 | 3;
  ticket: {
    from: string;
    requester: string;
    device?: string;
    affected?: string;
    body: string;
  };
  dashboards: DashboardTile[];
  logs: LogPanel[];
  steps: Step[];
  /**
   * Optional interactive lab. When present, the scenario is played through the
   * guided LabView (configure-and-validate) rather than the diagnose/remediate
   * step flow. Lab scenarios may ship with an empty `steps` array.
   */
  lab?: Lab;
  /** The teaching explanation surfaced after the scenario is graded. */
  explanation: string;
  /** One-line takeaway / concept name. */
  concept: string;
  docs: DocLink[];
}

// ---- Progress / persistence ----

export interface Attempt {
  scenarioId: string;
  score: number;
  maxScore: number;
  timeTakenSec: number;
  verdicts: Verdict[];
  completedAt: number;
}

export interface PlayerState {
  xp: number;
  attempts: Attempt[];
  /** Earned badge ids. */
  badges: string[];
  /** Per-skill XP for the radar / category breakdown. */
  skillXp: Record<SkillCategory, number>;
}

export interface Badge {
  id: string;
  name: string;
  description: string;
  icon: string;
}
