import NotificationHistory from "@/components/notifications/NotificationHistory";

export const instant = false;

export default function CustomerNotificationsPage() {
    return (
        <main className="min-h-[calc(100vh-5rem)] bg-cream p-5 sm:p-8 lg:p-10">
            <div className="mx-auto max-w-5xl">
                <NotificationHistory
                    role="customer"
                    title="Notifications"
                    description="Updates about your collection requests, approvals, operator assignments and service activity."
                />
            </div>
        </main>
    );
}
