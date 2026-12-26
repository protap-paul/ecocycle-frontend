import NotificationHistory from "@/components/notifications/NotificationHistory";

export const instant = false;

export default function AdminNotificationsPage() {
    return (
        <div className="p-5 sm:p-8 lg:p-10">
            <div className="mx-auto max-w-5xl">
                <NotificationHistory
                    role="admin"
                    title="Notifications"
                    description="Platform activity, collection request updates and assignment changes for the Admin team."
                />
            </div>
        </div>
    );
}
