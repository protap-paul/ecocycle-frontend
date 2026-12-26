"use client";

import { useEffect, useState, type ReactNode } from "react";

import AdminHeader from "@/components/layout/admin/AdminHeader";
import AdminSidebar from "@/components/layout/admin/AdminSidebar";
import CustomerHeader from "@/components/layout/customer/CustomerHeader";
import CustomerSidebar from "@/components/layout/customer/CustomerSidebar";
import OperatorHeader from "@/components/layout/operator/OperatorHeader";
import OperatorSidebar from "@/components/layout/operator/OperatorSidebar";

export type DashboardRole = "customer" | "operator" | "admin";

type DashboardShellProps = {
    role: DashboardRole;
    children: ReactNode;
};

const DESKTOP_MEDIA_QUERY = "(min-width: 1024px)";

/**
 * Shared responsive shell for all three role dashboards. Role-specific
 * navigation and header actions remain in their own components while the
 * sidebar width, header height, mobile drawer and scroll-lock behavior share
 * a single implementation.
 */
export default function DashboardShell({
    role,
    children,
}: DashboardShellProps) {
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);

    const closeSidebar = () => setIsSidebarOpen(false);

    useEffect(() => {
        if (!isSidebarOpen) {
            return;
        }

        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === "Escape") {
                closeSidebar();
            }
        };

        const previousOverflow = document.body.style.overflow;

        document.body.style.overflow = "hidden";
        document.addEventListener("keydown", handleKeyDown);

        return () => {
            document.removeEventListener("keydown", handleKeyDown);
            document.body.style.overflow = previousOverflow;
        };
    }, [isSidebarOpen]);

    useEffect(() => {
        const mediaQuery = window.matchMedia(DESKTOP_MEDIA_QUERY);

        const handleChange = (event: MediaQueryListEvent) => {
            if (event.matches) {
                closeSidebar();
            }
        };

        mediaQuery.addEventListener("change", handleChange);

        return () => {
            mediaQuery.removeEventListener("change", handleChange);
        };
    }, []);

    const renderSidebar = () => {
        const props = {
            isOpen: isSidebarOpen,
            onClose: closeSidebar,
        };

        if (role === "operator") {
            return <OperatorSidebar {...props} />;
        }

        if (role === "admin") {
            return <AdminSidebar {...props} />;
        }

        return <CustomerSidebar {...props} />;
    };

    const renderHeader = () => {
        const props = {
            onMenuClick: () => setIsSidebarOpen(true),
            isSidebarOpen,
        };

        if (role === "operator") {
            return <OperatorHeader {...props} />;
        }

        if (role === "admin") {
            return <AdminHeader {...props} />;
        }

        return <CustomerHeader {...props} />;
    };

    return (
        <div className="flex min-h-screen bg-cream">
            {renderSidebar()}

            <div className="min-w-0 flex-1">
                {renderHeader()}

                <main>{children}</main>
            </div>
        </div>
    );
}
