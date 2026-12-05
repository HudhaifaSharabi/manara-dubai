import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { properties } from "../../data/properties";
import ManaraTourStudio from "./ManaraTourStudio";

type TourPageProps = {
  params: Promise<{ id: string }>;
};

export function generateStaticParams() {
  return properties.map((property) => ({ id: property.id }));
}

export async function generateMetadata({
  params,
}: TourPageProps): Promise<Metadata> {
  const { id } = await params;
  const property = properties.find((p) => p.id === id);

  if (!property) {
    return {
      title: "360° Spatial Tour · MANARA Dubai",
    };
  }

  return {
    title: `360° Spatial Tour — ${property.title.en} | MANARA Dubai`,
    description: `Step inside ${property.title.en} in ${property.location.en} with MANARA's multi-resolution 360° spatial walkthrough.`,
  };
}

export default async function TourPage({ params }: TourPageProps) {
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
      <ManaraTourStudio property={property} />
    </Suspense>
  );
}
