import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { properties } from "../../../data/properties";
import TourEditorStudio from "./TourEditorStudio";

type EditorPageProps = {
  params: Promise<{ id: string }>;
};

export function generateStaticParams() {
  return properties.map((property) => ({ id: property.id }));
}

export async function generateMetadata({
  params,
}: EditorPageProps): Promise<Metadata> {
  const { id } = await params;
  const property = properties.find((p) => p.id === id);

  if (!property) {
    return { title: "360° Tour Editor · MANARA Studio" };
  }

  return {
    title: `360° Tour Editor — ${property.title.en} | MANARA Studio`,
    description: `Curate floor portals, furniture specifications, and interior style tile sets for ${property.title.en}.`,
  };
}

export default async function TourEditorPage({ params }: EditorPageProps) {
  const { id } = await params;
  const property = properties.find((p) => p.id === id);

  if (!property) {
    notFound();
  }

  return (
    <Suspense
      fallback={
        <div className="flex h-dvh w-screen items-center justify-center bg-espresso text-sand">
          <div className="h-10 w-10 animate-spin rounded-full border border-bronze/25 border-t-bronze-light" />
        </div>
      }
    >
      <TourEditorStudio property={property} />
    </Suspense>
  );
}
