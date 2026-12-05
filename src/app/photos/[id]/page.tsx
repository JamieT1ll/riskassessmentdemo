import { riskPhotos } from "@/data/risk-photos";
import ElementViewer from "./element-viewer";

export function generateStaticParams() {
  return riskPhotos.map(({ id }) => ({ id }));
}

export default async function PhotoPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <ElementViewer id={id} />;
}
