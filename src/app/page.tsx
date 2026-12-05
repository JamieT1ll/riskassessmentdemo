import Link from "next/link";
import { riskPhotos } from "@/data/risk-photos";

export default function Home() {
  return (
    <main className="simple-page">
      <header className="simple-header">
        <span>SCOUTS ACTIVITY SAFETY</span>
      </header>

      <section className="options-section" aria-labelledby="page-title">
        <h1 id="page-title">Risk assessment</h1>

        <ol className="option-list">
          {riskPhotos.map((photo) => (
            <li key={photo.id}>
              <Link className="option-link" href={`/photos/${photo.id}`}>
                <span className="option-title">{photo.title}</span>
                <span className="option-arrow" aria-hidden="true">›</span>
              </Link>
            </li>
          ))}
        </ol>
      </section>
    </main>
  );
}
