import { notFound } from "next/navigation";
import { properties } from "../../data/properties";
import PropertyDetailClient from "./PropertyDetailClient";

type PropertyPageProps = {
  params: Promise<{ id: string }>;
};

export default async function PropertyPage({ params }: PropertyPageProps) {
  const { id } = await params;
  const property = properties.find((item) => item.id === id);

  if (!property) {
    notFound();
  }

  return <PropertyDetailClient property={property} />;
}
