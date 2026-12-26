
"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowLeft, ShieldAlert } from "lucide-react";

import { authClient } from "@/lib/auth-client";

type UserRole = "admin" | "operator" | "customer";

const DASHBOARD_BY_ROLE: Record<UserRole, string> = {
    customer: "/dashboard",
    operator: "/operator/dashboard",
    admin: "/admin/dashboard",
};

type RoleGuardProps = {
    allowedRoles: UserRole[];
    children: ReactNode;
};

export default function RoleGuard({
    allowedRoles,
    children,
}: RoleGuardProps) {
    const { data: session, isPending } = authClient.useSession();

    if (isPending) {
        return (
            <main className="flex min-h-screen items-center justify-center bg-cream">
                <p className="text-sm font-medium text-forest">
                    Verifying permissions...
                </p>
            </main>
        );
    }

    if (!session) {
        return null;
    }

    const userRole = session.user.role as UserRole;

    if (!allowedRoles.includes(userRole)) {
        const homeHref = DASHBOARD_BY_ROLE[userRole] ?? "/dashboard";

        return (
            <main className="flex min-h-screen items-center justify-center bg-cream p-6">
                <div className="w-full max-w-md rounded-2xl border border-border/70 bg-white p-8 text-center shadow-sm">
                    <div className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-amber-50 text-amber-600">
                        <ShieldAlert size={24} />
                    </div>

                    <h1 className="mt-4 text-2xl font-bold text-forest">
                        Access Denied
                    </h1>

                    <p className="mt-3 text-sm leading-6 text-muted-foreground">
                        You do not have permission to access this page.
                    </p>

                    <Link
                        href={homeHref}
                        className="mt-6 inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-forest px-5 text-sm font-semibold text-white transition-colors hover:bg-[#1B6747]"
                    >
                        <ArrowLeft size={15} />
                        Go to My Dashboard
                    </Link>
                </div>
            </main>
        );
    }

    return <>{children}</>;
}
