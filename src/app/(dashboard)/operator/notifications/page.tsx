import NotificationHistory from "@/components/notifications/NotificationHistory";

export const instant = false;

export default function OperatorNotificationsPage() {
    return (
        <div className="p-5 sm:p-8 lg:p-10">
            <div className="mx-auto max-w-5xl">
                <NotificationHistory
                    role="operator"
                    title="Notifications"
                    description="New assignments, reassignments and important collection request updates for your operator account."
                />
            </div>
        </div>
    );
}
