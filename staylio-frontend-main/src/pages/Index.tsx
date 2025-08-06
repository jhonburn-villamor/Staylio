import { Navigation } from "@/components/Navigation";
import { HeroSection } from "@/components/HeroSection";
import { RoomShowcaseSimple } from "@/components/RoomShowcaseSimple";
import { Features } from "@/components/Features";
import { ContactSection } from "@/components/ContactSection";

const Index = () => {
  return (
    <div className="min-h-screen">
      <Navigation />
      <HeroSection />
      <RoomShowcaseSimple />
      <Features />
      <ContactSection />
    </div>
  );
};

export default Index;
