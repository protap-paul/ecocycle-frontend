
import type { Metadata } from "next";

import AboutHero from "@/components/about/AboutHero";
import MissionVisionSection from "@/components/about/MissionVisionSection";
import WhyEcoCycleSection from "@/components/about/WhyEcoCycleSection";
import AboutCtaSection from "@/components/about/AboutCtaSection";

export const metadata: Metadata = {
    title: "About Us | EcoCycle",
    description:
        "Learn about EcoCycle, a smart waste collection and recycling platform designed to make responsible waste management easier for households and businesses.",
};

export default function AboutPage() {
    return (
        <main>
            <AboutHero />
            <MissionVisionSection />
            <WhyEcoCycleSection />
            <AboutCtaSection />
        </main>
    );
}
