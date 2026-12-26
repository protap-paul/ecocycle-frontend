
"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
    Bell,
    Building2,
    ClipboardList,
    LayoutDashboard,
    LogOut,
    MapPin,
    Recycle,
    Tags,
    Users,
    X,
} from "lucide-react";

import { authClient } from "@/lib/auth-client";

const navigationItems = [
    { label: "Overview", href: "/admin/dashboard", icon: LayoutDashboard },
    { label: "Collection Requests", href: "/admin/requests", icon: ClipboardList },
    { label: "Waste Categories", href: "/admin/categories", icon: Tags },
    { label: "Operators", href: "/admin/operators", icon: Users },
    { label: "Service Areas", href: "/admin/areas", icon: MapPin },
    { label: "Recycling Centers", href: "/admin/recycling-centers", icon: Building2 },
    { label: "Notifications", href: "/admin/notifications", icon: Bell },
];

type AdminSidebarProps = {
    isOpen: boolean;
    onClose: () => void;
};

export default function AdminSidebar({
    isOpen,
    onClose,
}: AdminSidebarProps) {
    const pathname = usePathname();
    const router = useRouter();
    const { data: session } = authClient.useSession();

    const adminName = session?.user.name ?? "Administrator";
    const adminEmail = session?.user.email ?? "System Management";
    const initial = (adminName[0] ?? "A").toUpperCase();

    const handleLogout = async () => {
        const { error } = await authClient.signOut();

        if (error) {
            console.error("Logout failed:", error.message);
            return;
        }

        router.replace("/login");
        router.refresh();
    };

    return (
        <>
            {/* Mobile overlay */}
            <button
                type="button"
                aria-label="Close navigation"
                onClick={onClose}
                className={`fixed inset-0 z-40 bg-black/40 backdrop-blur-sm transition-opacity duration-300 lg:hidden ${isOpen
                    ? "visible opacity-100"
                    : "invisible opacity-0"
                    }`}
            />

            <aside
                id="admin-sidebar"
                className={`fixed inset-y-0 left-0 z-50 flex h-dvh w-72 shrink-0 flex-col border-r border-border bg-white shadow-2xl transition-transform duration-300 ease-in-out lg:sticky lg:top-0 lg:z-20 lg:h-screen lg:translate-x-0 lg:shadow-none ${isOpen
                    ? "translate-x-0"
                    : "-translate-x-full"
                    }`}
            >

                {/* Brand */}
                <div className="flex h-20 shrink-0 items-center justify-between gap-3 border-b border-border px-6">
                    <Link
                        href="/"
                        onClick={onClose}
                        aria-label="EcoCycle Homepage"
                        className="group flex shrink-0 items-center gap-2.5"
                    >
                        <span className="flex size-11 items-center justify-center rounded-xl bg-gradient-to-br from-[#123B2A] to-[#1B6747] text-[#8AF0B5] shadow-md shadow-emerald-950/15 transition-all duration-300 group-hover:rotate-[-6deg] group-hover:scale-105">
                            <Recycle size={26} strokeWidth={2.1} />
                        </span>

                        <span className="text-[25px] font-bold tracking-[-1.2px] text-[#123B2A]">
                            Eco<span className="text-[#16A36A]">Cycle</span>
                        </span>
                    </Link>

                    <button
                        type="button"
                        aria-label="Close navigation"
                        onClick={onClose}
                        className="flex size-9 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-forest lg:hidden"
                    >
                        <X size={20} />
                    </button>
                </div>


                {/* Navigation */}
                <nav className="flex-1 space-y-2 overflow-y-auto px-4 py-6">
                    <p className="mb-4 px-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                        Main Menu
                    </p>

                    {navigationItems.map((item) => {
                        const Icon = item.icon;

                        const isActive =
                            pathname === item.href ||
                            pathname.startsWith(`${item.href}/`);

                        return (
                            <Link
                                key={item.href}
                                href={item.href}
                                onClick={onClose}
                                aria-current={isActive ? "page" : undefined}
                                className={`flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition-colors ${isActive
                                    ? "bg-forest text-white shadow-sm"
                                    : "text-muted-foreground hover:bg-mint hover:text-forest"
                                    }`}
                            >
                                <Icon size={19} />
                                <span>{item.label}</span>
                            </Link>
                        );
                    })}
                </nav>

                {/* Footer */}
                <div className="shrink-0 border-t border-border p-4">
                    <div className="mb-4 flex items-center gap-3 rounded-xl bg-mint/50 p-3">
                        <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-forest text-sm font-bold text-white">
                            {initial}
                        </div>

                        <div className="min-w-0">
                            <p className="truncate text-sm font-semibold text-forest">
                                {adminName}
                            </p>
                            <p className="truncate text-xs text-muted-foreground">
                                {adminEmail}
                            </p>
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={handleLogout}
                        className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium text-muted-foreground transition-colors hover:bg-red-50 hover:text-red-600"
                    >
                        <LogOut size={19} />
                        Sign Out
                    </button>
                </div>
            </aside>
        </>
    );
}
