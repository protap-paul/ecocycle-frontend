import RequestPickupForm from "@/components/dashboard/customer/request-pickup/RequestPickupForm";

export const instant = false;

export default function RequestPickupPage() {
    return (
        <main className="min-h-[calc(100vh-4rem)] bg-cream p-4 sm:min-h-[calc(100vh-5rem)] sm:p-8">
            <RequestPickupForm />
        </main>
    );
}
