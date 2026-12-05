import { Suspense } from "react";
import type { Metadata } from "next";
import PropertiesExplorerClient from "./PropertiesExplorerClient";

export const metadata: Metadata = {
  title: "Explore Dubai Residences | MANARA Private Estates",
  description:
    "Filter Dubai's ultra-prime villas, penthouses, and mansions with real-time currency conversion and our interactive Dubai enclave map.",
};

export default function PropertiesPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-travertine text-espresso flex items-center justify-center font-editorial text-2xl">
          MANARA
        </div>
      }
    >
      <PropertiesExplorerClient />
    </Suspense>
  );
}
