import builtIn from "@/data/scenarios.json";
import type { Scenario } from "./types";

export const CUSTOM_KEY = "endpointops.customScenarios.v1";

export const BUILT_IN_SCENARIOS = builtIn as Scenario[];

export function loadCustomScenarios(): Scenario[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(CUSTOM_KEY);
    if (!raw) return [];
    return JSON.parse(raw) as Scenario[];
  } catch {
    return [];
  }
}

export function saveCustomScenarios(list: Scenario[]): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(CUSTOM_KEY, JSON.stringify(list));
}

export function allScenarios(): Scenario[] {
  const custom = loadCustomScenarios();
  const customIds = new Set(custom.map((s) => s.id));
  // Custom scenarios with the same id override built-ins.
  const base = BUILT_IN_SCENARIOS.filter((s) => !customIds.has(s.id));
  return [...base, ...custom];
}
