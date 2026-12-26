import CustomerProfileView from "@/components/dashboard/customer/profile/CustomerProfileView";

export const instant = false;

export default function CustomerProfilePage() {
    return (
        <main className="min-h-[calc(100vh-5rem)] bg-cream p-4 sm:p-8 lg:p-10">
            <div className="mx-auto max-w-6xl">
                <CustomerProfileView />
            </div>
        </main>
    );
}
