import RemainingSections from "../components/landing/RemainingSections.jsx";

import LandingNavbar from "../components/landing/LandingNavbar.jsx";
import HeroSection from "../components/landing/HeroSection.jsx";
import ProductPreview from "../components/landing/ProductPreview.jsx";
import FeaturesSection from "../components/landing/FeaturesSection.jsx";

export default function Home() {
  return (
    <div className="min-h-screen bg-background">
      <LandingNavbar />

      <main>
        <HeroSection />
        <ProductPreview />
        <FeaturesSection />
        <RemainingSections />
      </main>
    </div>
  );
}
