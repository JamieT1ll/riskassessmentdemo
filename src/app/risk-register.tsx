"use client";

import {
  useState,
  useSyncExternalStore,
  type FormEvent,
} from "react";

const STORAGE_KEY = "scouts-risk-assessment-elements";
const STORAGE_EVENT = "scouts-risk-assessment-storage";
const EMPTY_STORAGE = "__empty_scouts_risk_assessment__";
const STORAGE_READ_ERROR = "__unavailable_scouts_risk_assessment__";
const PEOPLE_AT_RISK = [
  "Young people",
  "Adult volunteers",
  "Visitors",
  "Everyone",
] as const;

type PersonAtRisk = (typeof PEOPLE_AT_RISK)[number];

type RiskEntry = {
  id: string;
  whatCouldGoWrong: string;
  whoIsAtRisk: PersonAtRisk;
  whatWillYouDo: string;
};

function isRiskEntry(value: unknown): value is RiskEntry {
  if (typeof value !== "object" || value === null) return false;

  const entry = value as Record<string, unknown>;
  return (
    typeof entry.id === "string" &&
    typeof entry.whatCouldGoWrong === "string" &&
    typeof entry.whatWillYouDo === "string" &&
    typeof entry.whoIsAtRisk === "string" &&
    PEOPLE_AT_RISK.includes(entry.whoIsAtRisk as PersonAtRisk)
  );
}

function isRiskEntryList(value: unknown): value is RiskEntry[] {
  return Array.isArray(value) && value.every(isRiskEntry);
}

function subscribeToEntries(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(STORAGE_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(STORAGE_EVENT, callback);
  };
}

function getStoredEntries() {
  try {
    return window.localStorage.getItem(STORAGE_KEY) ?? EMPTY_STORAGE;
  } catch {
    return STORAGE_READ_ERROR;
  }
}

export default function RiskRegister() {
  const savedEntries = useSyncExternalStore(
    subscribeToEntries,
    getStoredEntries,
    () => null,
  );
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingEntry, setEditingEntry] = useState<RiskEntry | null>(null);
  const [whatCouldGoWrong, setWhatCouldGoWrong] = useState("");
  const [whoIsAtRisk, setWhoIsAtRisk] = useState<PersonAtRisk>("Young people");
  const [whatWillYouDo, setWhatWillYouDo] = useState("");
  const [message, setMessage] = useState("");
  const [writeError, setWriteError] = useState("");

  const isLoaded = savedEntries !== null;
  let entries: RiskEntry[] = [];
  let storageError = "";
  if (savedEntries === STORAGE_READ_ERROR) {
    storageError = "Assessment entries could not be read from this browser.";
  } else if (savedEntries !== null && savedEntries !== EMPTY_STORAGE) {
    try {
      const parsedEntries: unknown = JSON.parse(savedEntries);
      if (isRiskEntryList(parsedEntries)) {
        entries = parsedEntries;
      } else {
        storageError = "Saved assessment entries are invalid and could not be loaded.";
      }
    } catch {
      storageError = "Saved assessment entries are invalid and could not be loaded.";
    }
  }

  function resetForm() {
    setWhatCouldGoWrong("");
    setWhoIsAtRisk("Young people");
    setWhatWillYouDo("");
    setEditingEntry(null);
    setIsFormOpen(false);
  }

  function saveEntries(nextEntries: RiskEntry[]) {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextEntries));
    } catch {
      setWriteError(
        "Changes could not be saved in this browser. Check available storage and try again.",
      );
      return false;
    }

    window.dispatchEvent(new Event(STORAGE_EVENT));
    setWriteError("");
    return true;
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");

    const entry: RiskEntry = {
      id: editingEntry?.id ?? window.crypto.randomUUID(),
      whatCouldGoWrong: whatCouldGoWrong.trim(),
      whoIsAtRisk,
      whatWillYouDo: whatWillYouDo.trim(),
    };

    if (!entry.whatCouldGoWrong || !entry.whatWillYouDo) {
      setMessage("Complete both description fields before saving.");
      return;
    }

    const nextEntries = editingEntry
      ? entries.map((savedEntry) =>
          savedEntry.id === editingEntry.id ? entry : savedEntry,
        )
      : [...entries, entry];

    if (saveEntries(nextEntries)) {
      setMessage(editingEntry ? "Entry updated." : "Entry added.");
      resetForm();
    }
  }

  function startEditing(entry: RiskEntry) {
    setEditingEntry(entry);
    setWhatCouldGoWrong(entry.whatCouldGoWrong);
    setWhoIsAtRisk(entry.whoIsAtRisk);
    setWhatWillYouDo(entry.whatWillYouDo);
    setIsFormOpen(true);
    setMessage("");
  }

  function openNewEntryForm() {
    setEditingEntry(null);
    setWhatCouldGoWrong("");
    setWhoIsAtRisk("Young people");
    setWhatWillYouDo("");
    setIsFormOpen(true);
    setMessage("");
  }

  return (
    <section className="risk-register" aria-labelledby="risk-register-title">
      <div className="risk-register-heading">
        <h2 id="risk-register-title">Risk elements</h2>
        <button
          className="add-element-button"
          type="button"
          onClick={isFormOpen && !editingEntry ? resetForm : openNewEntryForm}
          disabled={!isLoaded || Boolean(storageError)}
        >
          {isFormOpen && !editingEntry ? "Cancel" : "Add new element"}
        </button>
      </div>

      {storageError && (
        <p className="register-error" role="alert">{storageError}</p>
      )}
      {writeError && (
        <p className="register-error" role="alert">{writeError}</p>
      )}

      {isFormOpen && (
        <form className="risk-entry-form" onSubmit={handleSubmit}>
          <div className="risk-entry-field">
            <label htmlFor="what-could-go-wrong">What could go wrong?</label>
            <textarea
              id="what-could-go-wrong"
              value={whatCouldGoWrong}
              onChange={(event) => setWhatCouldGoWrong(event.target.value)}
              rows={3}
              required
            />
          </div>
          <div className="risk-entry-field">
            <label htmlFor="who-is-at-risk">Who is at risk?</label>
            <select
              id="who-is-at-risk"
              value={whoIsAtRisk}
              onChange={(event) => {
                const person = PEOPLE_AT_RISK.find(
                  (option) => option === event.target.value,
                );
                if (person) setWhoIsAtRisk(person);
              }}
            >
              {PEOPLE_AT_RISK.map((person) => (
                <option key={person} value={person}>{person}</option>
              ))}
            </select>
          </div>
          <div className="risk-entry-field">
            <label htmlFor="what-will-you-do">What are you going to do with it?</label>
            <textarea
              id="what-will-you-do"
              value={whatWillYouDo}
              onChange={(event) => setWhatWillYouDo(event.target.value)}
              rows={3}
              required
            />
          </div>
          {message && <p className="register-message" role="status">{message}</p>}
          <div className="risk-entry-actions">
            <button className="add-element-button" type="submit">
              {editingEntry ? "Save changes" : "Add element"}
            </button>
            <button className="cancel-entry-button" type="button" onClick={resetForm}>
              Cancel
            </button>
          </div>
        </form>
      )}

      {message && !isFormOpen && (
        <p className="register-message" role="status">{message}</p>
      )}

      {!isLoaded ? (
        <p className="register-empty">Loading saved elements…</p>
      ) : entries.length === 0 ? (
        <p className="register-empty">No risk elements added yet.</p>
      ) : (
        <div className="risk-table-scroll">
          <table className="risk-table">
            <thead>
              <tr>
                <th scope="col">What could go wrong?</th>
                <th scope="col">Who is at risk?</th>
                <th scope="col">What are you going to do with it?</th>
                <th scope="col">Review and revise</th>
              </tr>
            </thead>
            <tbody>
              {entries.map((entry) => (
                <tr key={entry.id}>
                  <td>{entry.whatCouldGoWrong}</td>
                  <td>{entry.whoIsAtRisk}</td>
                  <td>{entry.whatWillYouDo}</td>
                  <td>
                    <button
                      className="revise-entry-button"
                      type="button"
                      onClick={() => startEditing(entry)}
                    >
                      Review / revise
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
