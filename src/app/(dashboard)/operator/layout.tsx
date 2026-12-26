import type { ReactNode } from "react";

import RoleGuard from "@/components/auth/RoleGuard";
import DashboardShell from "@/components/layout/dashboard/DashboardShell";

// RoleGuard is client-side and does not render children during prerender.
export const instant = false;

type OperatorLayoutProps = {
    children: ReactNode;
};

export default function OperatorLayout({
    children,
}: OperatorLayoutProps) {
    return (
        <RoleGuard allowedRoles={["operator"]}>
            <DashboardShell role="operator">{children}</DashboardShell>
        </RoleGuard>
    );
}
