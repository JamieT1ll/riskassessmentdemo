"use client";

import {
  useState,
  useSyncExternalStore,
  type FormEvent,
} from "react";
import Link from "next/link";
import {
  PEOPLE_AT_RISK,
  type PersonAtRisk,
  type RiskEntry,
  getRiskEntriesSnapshot,
  parseRiskEntriesSnapshot,
  saveRiskEntries,
  subscribeToRiskEntries,
} from "@/data/risk-assessment";

export default function RiskRegister() {
  const savedEntries = useSyncExternalStore(
    subscribeToRiskEntries,
    getRiskEntriesSnapshot,
    () => null,
  );
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [whatCouldGoWrong, setWhatCouldGoWrong] = useState("");
  const [whoIsAtRisk, setWhoIsAtRisk] = useState<PersonAtRisk>("Young people");
  const [whatWillYouDo, setWhatWillYouDo] = useState("");
  const [reviewAndRevise, setReviewAndRevise] = useState("");
  const [message, setMessage] = useState("");
  const [writeError, setWriteError] = useState("");

  const isLoaded = savedEntries !== null;
  const { entries, error: storageError } =
    savedEntries === null
      ? { entries: [], error: "" }
      : parseRiskEntriesSnapshot(savedEntries);

  function resetForm() {
    setWhatCouldGoWrong("");
    setWhoIsAtRisk("Young people");
    setWhatWillYouDo("");
    setReviewAndRevise("");
    setIsFormOpen(false);
  }

  function saveEntries(nextEntries: RiskEntry[]) {
    try {
      saveRiskEntries(nextEntries);
    } catch {
      setWriteError(
        "Changes could not be saved in this browser. Check available storage and try again.",
      );
      return false;
    }

    setWriteError("");
    return true;
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");

    const entry: RiskEntry = {
      id: window.crypto.randomUUID(),
      whatCouldGoWrong: whatCouldGoWrong.trim(),
      whoIsAtRisk,
      whatWillYouDo: whatWillYouDo.trim(),
      reviewAndRevise: reviewAndRevise.trim(),
    };

    if (!entry.whatCouldGoWrong || !entry.whatWillYouDo) {
      setMessage("Complete both description fields before saving.");
      return;
    }

    const nextEntries = [...entries, entry];

    if (saveEntries(nextEntries)) {
      setMessage("Entry added.");
      resetForm();
    }
  }

  function openNewEntryForm() {
    setWhatCouldGoWrong("");
    setWhoIsAtRisk("Young people");
    setWhatWillYouDo("");
    setReviewAndRevise("");
    setIsFormOpen(true);
    setMessage("");
  }

  return (
    <>
      {storageError && (
        <li className="register-status">
          <p className="register-error" role="alert">{storageError}</p>
        </li>
      )}
      {writeError && (
        <li className="register-status">
          <p className="register-error" role="alert">{writeError}</p>
        </li>
      )}
      {entries.map((entry, index) => {
        const elementId = String(index + 6).padStart(2, "0");
        return (
          <li className="saved-element-item" key={entry.id}>
            <Link className="option-link saved-element-link" href={`/photos/${elementId}`}>
              <span className="saved-element-copy">
                <span className="option-title">Element {index + 6}</span>
                <span className="saved-element-summary">
                  {entry.whatCouldGoWrong}
                </span>
              </span>
              <span className="option-arrow" aria-hidden="true">›</span>
            </Link>
          </li>
        );
      })}
      <li className="add-element-item">
        <button
          className="add-element-button"
          type="button"
          onClick={isFormOpen ? resetForm : openNewEntryForm}
          disabled={!isLoaded || Boolean(storageError)}
        >
          {isFormOpen ? "Cancel" : "+ Add new element"}
        </button>
      </li>
      {isFormOpen && (
        <li className="risk-form-item">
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
            <div className="risk-entry-field">
              <label htmlFor="review-and-revise">Review and revise</label>
              <textarea
                id="review-and-revise"
                value={reviewAndRevise}
                onChange={(event) => setReviewAndRevise(event.target.value)}
                rows={3}
              />
            </div>
            {message && <p className="register-message" role="status">{message}</p>}
            <div className="risk-entry-actions">
              <button className="add-element-button" type="submit">
                Add element
              </button>
              <button className="cancel-entry-button" type="button" onClick={resetForm}>
                Cancel
              </button>
            </div>
          </form>
        </li>
      )}
      {message && !isFormOpen && (
        <li className="register-status">
          <p className="register-message" role="status">{message}</p>
        </li>
      )}
    </>
  );
}
