
import ServicesGrid from "@/components/services/ServicesGrid";
import ServicesHero from "../../../components/services/ServicesHero";

export const metadata = {
    title: "Our Services | EcoCycle",
    description:
        "Explore EcoCycle's waste collection and recycling services. Choose a waste category and request a convenient pickup.",
};

export default function ServicesPage() {
    return (
        <main>
            <ServicesHero />
            <ServicesGrid />
        </main>
    );
}
