// Client-side engagement storage: feedback, lightweight analytics, and beta
// signups. All persisted in localStorage — no backend. Keys are namespaced to
// match the existing `endpointops.*` convention used by lib/game.ts.

export const FEEDBACK_KEY = "endpointops.feedback.v1";
export const VISITS_KEY = "endpointops.analytics.visits.v1";
export const SESSIONS_KEY = "endpointops.analytics.sessions.v1";
export const BETA_KEY = "endpointops.beta.v1";

// Guards a single visit from being counted twice within one tab session.
const VISIT_GUARD = "endpointops.analytics.counted";

// ---- Feedback ----

export interface FeedbackEntry {
  rating: number; // 1..5
  text: string;
  email?: string;
  submittedAt: number;
}

function readJson<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJson(key: string, value: unknown): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage full / unavailable — fail silently, this is best-effort.
  }
}

export function loadFeedback(): FeedbackEntry[] {
  return readJson<FeedbackEntry[]>(FEEDBACK_KEY, []);
}

export function saveFeedback(entry: Omit<FeedbackEntry, "submittedAt">): void {
  const all = loadFeedback();
  all.push({ ...entry, submittedAt: Date.now() });
  writeJson(FEEDBACK_KEY, all);
}

// ---- Analytics: visits + sessions ----

export interface Analytics {
  /** Total visits — incremented once per tab session. */
  visits: number;
  /** Unique calendar dates the app has been opened (session count). */
  sessions: number;
}

function todayKey(): string {
  // YYYY-MM-DD in local time.
  const d = new Date();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${m}-${day}`;
}

/**
 * Record a visit. Idempotent within a single tab session (uses sessionStorage
 * as a guard), so reloads don't inflate the count. Adds today's date to the
 * unique-session set.
 */
export function recordVisit(): void {
  if (typeof window === "undefined") return;
  try {
    if (window.sessionStorage.getItem(VISIT_GUARD)) return;
    window.sessionStorage.setItem(VISIT_GUARD, "1");
  } catch {
    // No sessionStorage — fall through and count anyway.
  }

  const visits = Number(window.localStorage.getItem(VISITS_KEY) ?? "0") + 1;
  window.localStorage.setItem(VISITS_KEY, String(visits));

  const dates = readJson<string[]>(SESSIONS_KEY, []);
  const today = todayKey();
  if (!dates.includes(today)) {
    dates.push(today);
    writeJson(SESSIONS_KEY, dates);
  }
}

export function loadAnalytics(): Analytics {
  if (typeof window === "undefined") return { visits: 0, sessions: 0 };
  const visits = Number(window.localStorage.getItem(VISITS_KEY) ?? "0");
  const sessions = readJson<string[]>(SESSIONS_KEY, []).length;
  return { visits, sessions };
}

// ---- Beta signups ----

export interface BetaState {
  emails: string[];
}

export function loadBeta(): BetaState {
  return readJson<BetaState>(BETA_KEY, { emails: [] });
}

export interface BetaResult {
  count: number;
  alreadyJoined: boolean;
}

/** Returns the resulting signup count and whether the email was already in. */
export function subscribeBeta(email: string): BetaResult {
  const state = loadBeta();
  const normalized = email.trim().toLowerCase();
  const alreadyJoined = state.emails.includes(normalized);
  if (!alreadyJoined && normalized) {
    state.emails.push(normalized);
    writeJson(BETA_KEY, state);
  }
  return { count: state.emails.length, alreadyJoined };
}
