
import HeroSection from "@/components/home/HeroSection";
import WasteCategoriesSection from "@/components/home/WasteCategoriesSection";
import WhyChooseUsSection from "@/components/home/WhyChooseUsSection";
import HowItWorksSection from "@/components/home/HowItWorksSection";
import RecyclingAwarenessSection from "@/components/home/RecyclingAwarenessSection";
import WhoWeServeSection from "@/components/home/WhoWeServeSection";
import EnvironmentalImpactSection from "@/components/home/EnvironmentalImpactSection";

export default function HomePage() {
  return (
    <>
      <HeroSection />
      <WasteCategoriesSection />
      <WhyChooseUsSection />
      <HowItWorksSection />
      <RecyclingAwarenessSection />
      <WhoWeServeSection />
      <EnvironmentalImpactSection />
    </>
  );
}
