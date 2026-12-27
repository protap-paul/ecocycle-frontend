import StatusErrorCard from "@/components/shared/StatusErrorCard";

export default function NotFound() {
    return (
        <StatusErrorCard
            variant="not-found"
            code="404 · PAGE NOT FOUND"
            title="This page took a different route"
            description="The page you are looking for does not exist or has been moved. Head back home to explore EcoCycle's waste collection and recycling services."
            primaryHref="/"
            primaryLabel="Back to Home"
            secondaryHref="/services"
            secondaryLabel="Explore Services"
        />
    );
}
