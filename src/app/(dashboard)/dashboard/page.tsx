import DashboardView from "./dashboard-view";

// The dashboard is wrapped in client-side auth guards (SessionGuard/RoleGuard)
// that cannot render their children during SSR, so instant-navigation
// validation has to be opted out for this segment.
export const instant = false;

export default function DashboardPage() {
    return <DashboardView />;
}
