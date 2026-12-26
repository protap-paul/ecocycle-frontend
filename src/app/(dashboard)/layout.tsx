
import type { ReactNode } from "react";

import SessionGuard from "@/components/auth/SessionGuard";

type DashboardLayoutProps = {
    children: ReactNode;
};

export default function DashboardLayout({
    children,
}: DashboardLayoutProps) {
    return <SessionGuard>{children}</SessionGuard>;
}
