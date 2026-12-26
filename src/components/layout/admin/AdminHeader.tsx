"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import {
    Camera,
    ChevronDown,
    LogOut,
    Menu,
    Search,
    Sparkles,
} from "lucide-react";

import NotificationBell from "@/components/notifications/NotificationBell";
import ProfileImageDialog from "@/components/shared/ProfileImageDialog";

import { authClient } from "@/lib/auth-client";

import GlobalSearchDialog from "./GlobalSearchDialog";

type AdminHeaderProps = {
    onMenuClick: () => void;
    isSidebarOpen?: boolean;
};

const getPageTitle = (pathname: string): string => {
    if (pathname.startsWith("/admin/dashboard")) {
        return "Overview";
    }

    if (pathname.startsWith("/admin/requests")) {
        return "Collection Requests";
    }

    if (pathname.startsWith("/admin/categories")) {
        return "Waste Categories";
    }

    if (pathname.startsWith("/admin/operators")) {
        return "Operators";
    }

    if (pathname.startsWith("/admin/areas")) {
        return "Service Areas";
    }

    if (pathname.startsWith("/admin/recycling-centers")) {
        return "Recycling Centers";
    }

    if (pathname.startsWith("/admin/notifications")) {
        return "Notifications";
    }

    return "Administration";
};

export default function AdminHeader({
    onMenuClick,
    isSidebarOpen = false,
}: AdminHeaderProps) {
    const pathname = usePathname();
    const router = useRouter();
    const [isSearchOpen, setIsSearchOpen] = useState(false);
    const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
    const [isProfileImageOpen, setIsProfileImageOpen] = useState(false);
    const [profileImage, setProfileImage] = useState<string | null>(null);

    const profileMenuRef = useRef<HTMLDivElement>(null);

    const { data: session } = authClient.useSession();

    const pageTitle = getPageTitle(pathname);
    const adminName = session?.user.name ?? "Administrator";
    const adminEmail = session?.user.email ?? "";
    const initial = (adminName[0] ?? "A").toUpperCase();
    const displayedProfileImage =
        profileImage ?? session?.user.image ?? null;

    // Ctrl+K / Cmd+K opens (or closes) the global search palette
    useEffect(() => {
        const handleShortcut = (event: KeyboardEvent) => {
            if (
                (event.ctrlKey || event.metaKey) &&
                event.key.toLowerCase() === "k"
            ) {
                event.preventDefault();
                setIsSearchOpen((current) => !current);
            }
        };

        window.addEventListener("keydown", handleShortcut);

        return () => {
            window.removeEventListener("keydown", handleShortcut);
        };
    }, []);

    useEffect(() => {
        if (!isProfileMenuOpen) {
            return;
        }

        const handlePointerDown = (event: MouseEvent) => {
            if (
                profileMenuRef.current &&
                !profileMenuRef.current.contains(event.target as Node)
            ) {
                setIsProfileMenuOpen(false);
            }
        };

        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === "Escape") {
                setIsProfileMenuOpen(false);
            }
        };

        document.addEventListener("mousedown", handlePointerDown);
        document.addEventListener("keydown", handleKeyDown);

        return () => {
            document.removeEventListener("mousedown", handlePointerDown);
            document.removeEventListener("keydown", handleKeyDown);
        };
    }, [isProfileMenuOpen]);

    const handleLogout = async () => {
        const { error } = await authClient.signOut();

        if (error) {
            console.error("Logout failed:", error.message);
            return;
        }

        setIsProfileMenuOpen(false);
        router.replace("/login");
        router.refresh();
    };

    return (
        <>
            <header className="sticky top-0 z-30 flex h-20 items-center justify-between gap-3 border-b border-border/70 bg-white/85 px-4 backdrop-blur-xl sm:px-8">
                {/* Left: Menu and heading */}
                <div className="flex min-w-0 items-center gap-3">
                    <button
                        type="button"
                        onClick={onMenuClick}
                        aria-label="Open navigation"
                        aria-controls="admin-sidebar"
                        aria-expanded={isSidebarOpen}
                        className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-border text-muted-foreground transition-colors hover:bg-mint hover:text-forest lg:hidden"
                    >
                        <Menu size={20} />
                    </button>

                    <div className="min-w-0">
                        <div className="flex items-center gap-2">
                            <Sparkles
                                size={15}
                                className="hidden shrink-0 text-emerald sm:block"
                            />

                            <p className="truncate text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground sm:text-xs sm:tracking-[0.16em]">
                                EcoCycle Admin Portal
                            </p>
                        </div>

                        <h1 className="mt-1 truncate text-lg font-bold tracking-tight text-forest sm:text-xl">
                            {pageTitle}
                        </h1>
                    </div>
                </div>

                {/* Right: Actions */}
                <div className="flex shrink-0 items-center gap-2 sm:gap-4">
                    <button
                        type="button"
                        onClick={() => setIsSearchOpen(true)}
                        aria-label="Open global search"
                        aria-haspopup="dialog"
                        title="Search (Ctrl+K)"
                        className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-border text-muted-foreground transition-all duration-300 hover:border-emerald/30 hover:bg-mint/50 hover:text-forest"
                    >
                        <Search size={19} />
                    </button>

                    <NotificationBell
                        role="admin"
                        viewAllHref="/admin/notifications"
                    />

                    <div
                        ref={profileMenuRef}
                        className="relative flex items-center gap-3 border-l border-border pl-3 sm:pl-4"
                    >
                        <button
                            type="button"
                            onClick={() =>
                                setIsProfileMenuOpen((current) => !current)
                            }
                            aria-label="Open profile menu"
                            aria-expanded={isProfileMenuOpen}
                            aria-haspopup="true"
                            className="flex items-center gap-2 rounded-xl transition-opacity hover:opacity-85 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
                        >
                            <span className="flex size-10 items-center justify-center overflow-hidden rounded-full bg-gradient-to-br from-forest to-emerald text-sm font-bold text-white shadow-md shadow-emerald/15">
                                {displayedProfileImage ? (
                                    // eslint-disable-next-line @next/next/no-img-element
                                    <img
                                        src={displayedProfileImage}
                                        alt=""
                                        className="size-full object-cover"
                                    />
                                ) : (
                                    initial
                                )}
                            </span>

                            <span className="hidden text-left sm:block">
                                <span className="block max-w-36 truncate text-sm font-semibold text-forest">
                                    {adminName}
                                </span>

                                <span className="block text-xs text-muted-foreground">
                                    Administrator
                                </span>
                            </span>

                            <ChevronDown
                                size={15}
                                className={`hidden text-muted-foreground transition-transform sm:block ${
                                    isProfileMenuOpen ? "rotate-180" : ""
                                }`}
                            />
                        </button>

                        {isProfileMenuOpen && (
                            <div
                                role="menu"
                                aria-label="Profile menu"
                                className="absolute right-0 top-[calc(100%+0.75rem)] z-50 w-64 overflow-hidden rounded-2xl border border-border bg-white shadow-2xl"
                            >
                                <div className="border-b border-border bg-cream/40 px-4 py-3">
                                    <p className="truncate text-sm font-semibold text-forest">
                                        {adminName}
                                    </p>

                                    <p className="mt-0.5 truncate text-xs text-muted-foreground">
                                        {adminEmail}
                                    </p>
                                </div>

                                <div className="p-1.5">
                                    <button
                                        type="button"
                                        role="menuitem"
                                        onClick={() => {
                                            setIsProfileMenuOpen(false);
                                            setIsProfileImageOpen(true);
                                        }}
                                        className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-left text-sm font-medium text-foreground transition-colors hover:bg-mint/60 hover:text-forest"
                                    >
                                        <Camera size={16} />
                                        Profile Image
                                    </button>

                                    <button
                                        type="button"
                                        role="menuitem"
                                        onClick={() => void handleLogout()}
                                        className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-left text-sm font-medium text-red-600 transition-colors hover:bg-red-50"
                                    >
                                        <LogOut size={16} />
                                        Logout
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </header>

            {isSearchOpen && (
                <GlobalSearchDialog onClose={() => setIsSearchOpen(false)} />
            )}

            {isProfileImageOpen && (
                <ProfileImageDialog
                    name={adminName}
                    role="admin"
                    initialImage={displayedProfileImage}
                    onClose={() => setIsProfileImageOpen(false)}
                    onImageUpdated={setProfileImage}
                />
            )}
        </>
    );
}
