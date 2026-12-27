import StatusErrorCard from "@/components/shared/StatusErrorCard";

export const metadata = {
    title: "Access Denied | EcoCycle",
    description: "Your account role does not have permission for this page.",
};

export default function AccessDeniedPage() {
    return (
        <StatusErrorCard
            variant="access-denied"
            code="403 · ACCESS DENIED"
            title="You do not have permission"
            description="Your EcoCycle account role is not allowed to open this page. Return to your role dashboard to continue managing your collections."
            primaryHref="/"
            primaryLabel="Back to Home"
            secondaryHref="/login"
            secondaryLabel="Switch Account"
        />
    );
}
