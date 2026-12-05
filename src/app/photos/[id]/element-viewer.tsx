"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSyncExternalStore } from "react";
import { riskPhotos } from "@/data/risk-photos";
import {
  getRiskEntriesSnapshot,
  parseRiskEntriesSnapshot,
  subscribeToRiskEntries,
} from "@/data/risk-assessment";
import RiskEntryEditor from "./risk-entry-editor";

type Props = {
  id: string;
};

export default function ElementViewer({ id }: Props) {
  const router = useRouter();
  const savedEntries = useSyncExternalStore(
    subscribeToRiskEntries,
    getRiskEntriesSnapshot,
    () => null,
  );
  const isLoaded = savedEntries !== null;
  const { entries, error } =
    savedEntries === null
      ? { entries: [], error: "" }
      : parseRiskEntriesSnapshot(savedEntries);

  const photo = riskPhotos.find((item) => item.id === id);
  const customElementIndex = Number(id) - riskPhotos.length - 1;
  const customEntry =
    Number.isInteger(customElementIndex) && customElementIndex >= 0
      ? entries[customElementIndex]
      : undefined;
  const elements = [
    ...riskPhotos.map(({ id: elementId, title }) => ({
      id: elementId,
      title,
    })),
    ...entries.map((_, index) => {
      const number = index + riskPhotos.length + 1;
      return {
        id: String(number).padStart(2, "0"),
        title: `Element ${number}`,
      };
    }),
  ];

  const currentIndex = elements.findIndex((element) => element.id === id);
  const previous = currentIndex > 0 ? elements[currentIndex - 1] : undefined;
  const next = currentIndex >= 0 ? elements[currentIndex + 1] : undefined;
  const title =
    photo?.title ??
    (customEntry ? `Element ${customElementIndex + riskPhotos.length + 1}` : "");

  function navigateToElement(elementId: string) {
    router.push(`/photos/${elementId}`);
  }

  return (
    <main className="simple-page">
      <header className="simple-header">
        <Image
          className="scout-logo"
          src="/photos/scoutlogo.png"
          alt="Scouts fleur-de-lis logo"
          width={3840}
          height={2160}
          priority
        />
        <span>SCOUTS ACTIVITY SAFETY</span>
      </header>

      <section className="image-section" aria-labelledby="element-title">
        <Link className="back-link" href="/">
          <span aria-hidden="true">←</span> All elements
        </Link>
        <h1 id="element-title">{title || "Element not found"}</h1>
        <div className="element-selector">
          <label htmlFor="element-select">View another element</label>
          <select
            id="element-select"
            value={currentIndex >= 0 ? id : ""}
            onChange={(event) => navigateToElement(event.currentTarget.value)}
          >
            {currentIndex < 0 && <option value="">Select an element</option>}
            {elements.map((element) => (
              <option key={element.id} value={element.id}>
                {element.title}
              </option>
            ))}
          </select>
        </div>

        {photo ? (
          <div className="single-photo">
            <Image
              src={photo.imageUrl}
              alt={photo.alt}
              width={1600}
              height={900}
              sizes="(max-width: 700px) calc(100vw - 32px), 1100px"
              style={{ width: "100%", height: "auto" }}
              priority
            />
          </div>
        ) : customEntry ? (
          <RiskEntryEditor entry={customEntry} />
        ) : (
          <p className="element-unavailable" role={error ? "alert" : "status"}>
            {error ||
              (isLoaded
                ? "This element is not available in this browser."
                : "Loading saved elements…")}
          </p>
        )}

        <nav className="image-navigation" aria-label="Element navigation">
          {previous ? (
            <Link className="next-element-link" href={`/photos/${previous.id}`}>
              <span aria-hidden="true">←</span> Previous element
            </Link>
          ) : (
            <span />
          )}
          {next && (
            <Link className="next-element-link" href={`/photos/${next.id}`}>
              Next element <span aria-hidden="true">→</span>
            </Link>
          )}
        </nav>
      </section>
    </main>
  );
}
