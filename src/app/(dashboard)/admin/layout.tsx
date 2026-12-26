import type { ReactNode } from "react";

import RoleGuard from "@/components/auth/RoleGuard";
import DashboardShell from "@/components/layout/dashboard/DashboardShell";

// RoleGuard is client-side and does not render children during prerender.
export const instant = false;

type AdminLayoutProps = {
    children: ReactNode;
};

export default function AdminLayout({
    children,
}: AdminLayoutProps) {
    return (
        <RoleGuard allowedRoles={["admin"]}>
            <DashboardShell role="admin">{children}</DashboardShell>
        </RoleGuard>
    );
}
