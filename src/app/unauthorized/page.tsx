import StatusErrorCard from "@/components/shared/StatusErrorCard";

export const metadata = {
    title: "Unauthorized | EcoCycle",
    description: "Sign in to access your EcoCycle account and dashboard.",
};

export default function UnauthorizedPage() {
    return (
        <StatusErrorCard
            variant="unauthorized"
            code="401 · UNAUTHORIZED"
            title="Please sign in to continue"
            description="You need to be signed in to view this page. Log in with your EcoCycle account, or create a Customer account if you are new here."
            primaryHref="/login"
            primaryLabel="Go to Login"
            secondaryHref="/register"
            secondaryLabel="Create an Account"
        />
    );
}
