"use client";

import { useState } from "react";
import {
  PEOPLE_AT_RISK,
  type PersonAtRisk,
  type RiskEntry,
  getRiskEntriesSnapshot,
  parseRiskEntriesSnapshot,
  saveRiskEntries,
} from "@/data/risk-assessment";

export default function RiskEntryEditor({ entry }: { entry: RiskEntry }) {
  const [whatCouldGoWrong, setWhatCouldGoWrong] = useState(
    entry.whatCouldGoWrong,
  );
  const [whoIsAtRisk, setWhoIsAtRisk] = useState<PersonAtRisk>(
    entry.whoIsAtRisk,
  );
  const [whatWillYouDo, setWhatWillYouDo] = useState(entry.whatWillYouDo);
  const [reviewAndRevise, setReviewAndRevise] = useState(entry.reviewAndRevise);
  const [message, setMessage] = useState("");

  function updateEntry(patch: Partial<RiskEntry>) {
    const snapshot = getRiskEntriesSnapshot();
    const { entries, error } = parseRiskEntriesSnapshot(snapshot);
    if (error) {
      setMessage(error);
      return;
    }

    if (!entries.some((savedEntry) => savedEntry.id === entry.id)) {
      setMessage("This entry is no longer saved. Return to the list and try again.");
      return;
    }

    try {
      saveRiskEntries(
        entries.map((savedEntry) =>
          savedEntry.id === entry.id
            ? { ...savedEntry, ...patch }
            : savedEntry,
        ),
      );
      setMessage("");
    } catch {
      setMessage("Changes could not be saved in this browser. Please try again.");
    }
  }

  function updateWhoIsAtRisk(value: string) {
    const person = PEOPLE_AT_RISK.find((option) => option === value);
    if (person) {
      setWhoIsAtRisk(person);
      updateEntry({ whoIsAtRisk: person });
    }
  }

  return (
    <div className="risk-entry-editor risk-entry-form">
      <div className="risk-entry-field">
        <label htmlFor="edit-what-could-go-wrong">What could go wrong?</label>
        <textarea
          id="edit-what-could-go-wrong"
          value={whatCouldGoWrong}
          onChange={(event) => {
            setWhatCouldGoWrong(event.target.value);
            updateEntry({ whatCouldGoWrong: event.target.value });
          }}
          rows={3}
        />
      </div>
      <div className="risk-entry-field">
        <label htmlFor="edit-who-is-at-risk">Who is at risk?</label>
        <select
          id="edit-who-is-at-risk"
          value={whoIsAtRisk}
          onChange={(event) => updateWhoIsAtRisk(event.target.value)}
        >
          {PEOPLE_AT_RISK.map((person) => (
            <option key={person} value={person}>{person}</option>
          ))}
        </select>
      </div>
      <div className="risk-entry-field">
        <label htmlFor="edit-what-will-you-do">What are you going to do with it?</label>
        <textarea
          id="edit-what-will-you-do"
          value={whatWillYouDo}
          onChange={(event) => {
            setWhatWillYouDo(event.target.value);
            updateEntry({ whatWillYouDo: event.target.value });
          }}
          rows={3}
        />
      </div>
      <div className="risk-entry-field">
        <label htmlFor="edit-review-and-revise">Review and revise</label>
        <textarea
          id="edit-review-and-revise"
          value={reviewAndRevise}
          onChange={(event) => {
            setReviewAndRevise(event.target.value);
            updateEntry({ reviewAndRevise: event.target.value });
          }}
          rows={3}
        />
      </div>
      <p className="autosave-note">Changes save automatically.</p>
      {message && <p className="register-error" role="alert">{message}</p>}
    </div>
  );
}
