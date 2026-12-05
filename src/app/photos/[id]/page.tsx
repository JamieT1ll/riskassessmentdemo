import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { riskPhotos } from "@/data/risk-photos";
import ElementSelector from "./element-selector";

export function generateStaticParams() {
  return riskPhotos.map(({ id }) => ({ id }));
}

export default async function PhotoPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const photoIndex = riskPhotos.findIndex((item) => item.id === id);
  const photo = riskPhotos[photoIndex];

  if (!photo) {
    notFound();
  }

  const previousPhoto = riskPhotos[photoIndex - 1];
  const nextPhoto = riskPhotos[photoIndex + 1];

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

      <section className="image-section" aria-labelledby="photo-title">
        <Link className="back-link" href="/">
          <span aria-hidden="true">←</span> All elements
        </Link>
        <h1 id="photo-title">{photo.title}</h1>
        <ElementSelector elements={riskPhotos} selectedId={photo.id} />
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
        <nav className="image-navigation" aria-label="Element navigation">
          {previousPhoto && (
            <Link
              className="next-element-link"
              href={`/photos/${previousPhoto.id}`}
            >
              <span aria-hidden="true">←</span> Previous element
            </Link>
          )}
          {nextPhoto ? (
            <Link className="next-element-link" href={`/photos/${nextPhoto.id}`}>
              Next element <span aria-hidden="true">→</span>
            </Link>
          ) : (
            <Link className="next-element-link" href="/">
              All elements <span aria-hidden="true">→</span>
            </Link>
          )}
        </nav>
      </section>
    </main>
  );
}
