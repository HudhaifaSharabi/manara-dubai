import { Suspense } from "react";
import type { Metadata } from "next";
import CompareStudioClient from "./CompareStudioClient";

export const metadata: Metadata = {
  title: "Compare Dubai Residences | MANARA Private Estates",
  description:
    "Compare up to three Dubai luxury residences side-by-side with live currency conversion, 4% DLD fee breakdown, and estimated rental yield.",
};

export default function ComparePage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-travertine text-espresso flex items-center justify-center font-editorial text-2xl">
          MANARA
        </div>
      }
    >
      <CompareStudioClient />
    </Suspense>
  );
}
