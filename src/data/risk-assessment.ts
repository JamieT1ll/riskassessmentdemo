export const RISK_ENTRIES_STORAGE_KEY = "scouts-risk-assessment-elements";
export const RISK_ENTRIES_STORAGE_EVENT = "scouts-risk-assessment-storage";
export const EMPTY_RISK_ENTRIES = "__empty_scouts_risk_assessment__";
export const UNAVAILABLE_RISK_ENTRIES = "__unavailable_scouts_risk_assessment__";

export const PEOPLE_AT_RISK = [
  "Young people",
  "Adult volunteers",
  "Visitors",
  "Everyone",
] as const;

export type PersonAtRisk = (typeof PEOPLE_AT_RISK)[number];

export type RiskEntry = {
  id: string;
  whatCouldGoWrong: string;
  whoIsAtRisk: PersonAtRisk;
  whatWillYouDo: string;
  reviewAndRevise: string;
};

export type RiskEntrySnapshot = {
  entries: RiskEntry[];
  error: string;
};

type StoredRiskEntry = Omit<RiskEntry, "reviewAndRevise"> & {
  reviewAndRevise?: string;
};

function isRiskEntry(value: unknown): value is StoredRiskEntry {
  if (typeof value !== "object" || value === null) return false;

  const entry = value as Record<string, unknown>;
  return (
    typeof entry.id === "string" &&
    typeof entry.whatCouldGoWrong === "string" &&
    typeof entry.whatWillYouDo === "string" &&
    typeof entry.whoIsAtRisk === "string" &&
    PEOPLE_AT_RISK.includes(entry.whoIsAtRisk as PersonAtRisk) &&
    (entry.reviewAndRevise === undefined ||
      typeof entry.reviewAndRevise === "string")
  );
}

function isRiskEntryList(value: unknown): value is StoredRiskEntry[] {
  return Array.isArray(value) && value.every(isRiskEntry);
}

export function subscribeToRiskEntries(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(RISK_ENTRIES_STORAGE_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(RISK_ENTRIES_STORAGE_EVENT, callback);
  };
}

export function getRiskEntriesSnapshot() {
  try {
    return window.localStorage.getItem(RISK_ENTRIES_STORAGE_KEY) ?? EMPTY_RISK_ENTRIES;
  } catch {
    return UNAVAILABLE_RISK_ENTRIES;
  }
}

export function parseRiskEntriesSnapshot(snapshot: string): RiskEntrySnapshot {
  if (snapshot === EMPTY_RISK_ENTRIES) {
    return { entries: [], error: "" };
  }

  if (snapshot === UNAVAILABLE_RISK_ENTRIES) {
    return {
      entries: [],
      error: "Assessment entries could not be read from this browser.",
    };
  }

  try {
    const parsed: unknown = JSON.parse(snapshot);
    if (isRiskEntryList(parsed)) {
      return {
        entries: parsed.map((entry) => ({
          ...entry,
          reviewAndRevise: entry.reviewAndRevise ?? "",
        })),
        error: "",
      };
    }
  } catch {
    return {
      entries: [],
      error: "Saved assessment entries are invalid and could not be loaded.",
    };
  }

  return {
    entries: [],
    error: "Saved assessment entries are invalid and could not be loaded.",
  };
}

export function saveRiskEntries(entries: RiskEntry[]) {
  window.localStorage.setItem(
    RISK_ENTRIES_STORAGE_KEY,
    JSON.stringify(entries),
  );
  window.dispatchEvent(new Event(RISK_ENTRIES_STORAGE_EVENT));
}
