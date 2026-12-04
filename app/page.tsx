import ManaraHero from "./components/hero/ManaraHero";
import ValueProp from "./components/ValueProp";
import SpatialShowcase360 from "./components/SpatialShowcase360";
import FeaturedProperties from "./components/FeaturedProperties";
import CompareTray from "./components/ui/CompareTray";
import Navbar from "./components/layout/Navbar";
import Footer from "./components/layout/Footer";

export default function Home() {
  return (
    <div className="relative min-h-screen bg-espresso">
      <Navbar initialSurface="dark" />

      {/* Elevated 60% Sunlit Travertine Curtain Layer (Unveils Espresso Footer Beneath) */}
      <main className="relative z-10 bg-travertine text-espresso md:rounded-b-[36px] shadow-[0_36px_90px_-24px_rgba(22,20,18,0.65)] overflow-x-clip">
        <ManaraHero />
        <ValueProp />
        <SpatialShowcase360 />
        <FeaturedProperties />
      </main>

      <CompareTray />
      <Footer />
    </div>
  );
}
