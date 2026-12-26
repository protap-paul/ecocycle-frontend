import type { ReactNode } from "react";

import RoleGuard from "@/components/auth/RoleGuard";
import DashboardShell from "@/components/layout/dashboard/DashboardShell";

export const instant = false;

type CustomerLayoutProps = {
    children: ReactNode;
};

export default function CustomerLayout({
    children,
}: CustomerLayoutProps) {
    return (
        <RoleGuard allowedRoles={["customer"]}>
            <DashboardShell role="customer">{children}</DashboardShell>
        </RoleGuard>
    );
}
