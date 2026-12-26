import MyRequestsView from "@/components/dashboard/customer/requests/MyRequestsView";

export const instant = false;

export default function CustomerRequestsPage() {
    return (
        <main className="min-h-[calc(100vh-5rem)] bg-cream p-4 sm:p-8 lg:p-10">
            <div className="mx-auto max-w-6xl">
                <MyRequestsView />
            </div>
        </main>
    );
}
