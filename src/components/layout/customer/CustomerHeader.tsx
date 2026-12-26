"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import {
    ChevronDown,
    LogOut,
    Mail,
    Menu,
    Phone,
    ShieldCheck,
    Sparkles,
    UserRound,
    X,
} from "lucide-react";

import NotificationBell from "@/components/notifications/NotificationBell";
import ImageUploadField from "@/components/shared/ImageUploadField";

import { authClient } from "@/lib/auth-client";
import { uploadProfileImage } from "@/lib/api/uploads";

type CustomerHeaderProps = {
    onMenuClick: () => void;
    isSidebarOpen?: boolean;
};

const getPageTitle = (pathname: string): string => {
    if (pathname === "/dashboard") {
        return "Overview";
    }

    if (pathname.startsWith("/dashboard/request-pickup")) {
        return "Request Pickup";
    }

    if (/^\/dashboard\/requests\/[^/]+$/.test(pathname)) {
        return "Request Details";
    }

    if (pathname.startsWith("/dashboard/requests")) {
        return "My Requests";
    }

    if (pathname.startsWith("/dashboard/payments/result")) {
        return "Payment Result";
    }

    if (pathname.startsWith("/dashboard/payments")) {
        return "Payments";
    }

    if (pathname.startsWith("/dashboard/profile")) {
        return "My Profile";
    }

    if (pathname.startsWith("/dashboard/notifications")) {
        return "Notifications";
    }

    return "Dashboard";
};

export default function CustomerHeader({
    onMenuClick,
    isSidebarOpen = false,
}: CustomerHeaderProps) {
    const pathname = usePathname();
    const router = useRouter();
    const { data: session } = authClient.useSession();

    const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
    const [isProfileDialogOpen, setIsProfileDialogOpen] = useState(false);
    const [profileImage, setProfileImage] = useState<string | null>(null);

    const profileMenuRef = useRef<HTMLDivElement>(null);

    const pageTitle = getPageTitle(pathname);

    const customerName = session?.user.name ?? "Customer";
    const customerEmail = session?.user.email ?? "";
    const customerPhone = session?.user.phoneNumber ?? "";
    const initial = (customerName[0] ?? "C").toUpperCase();

    const displayedProfileImage =
        profileImage ?? session?.user.image ?? null;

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
                <div className="flex min-w-0 items-center gap-3">
                    <button
                        type="button"
                        onClick={onMenuClick}
                        aria-label="Open navigation"
                        aria-controls="customer-sidebar"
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
                                EcoCycle Customer Portal
                            </p>
                        </div>

                        <h1 className="mt-1 truncate text-lg font-bold tracking-tight text-forest sm:text-xl">
                            {pageTitle}
                        </h1>
                    </div>
                </div>

                <div className="flex shrink-0 items-center gap-2 sm:gap-4">
                    <NotificationBell
                        role="customer"
                        viewAllHref="/dashboard/notifications"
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
                                    {customerName}
                                </span>

                                <span className="block text-xs text-muted-foreground">
                                    Customer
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
                                        {customerName}
                                    </p>

                                    <p className="mt-0.5 truncate text-xs text-muted-foreground">
                                        {customerEmail}
                                    </p>
                                </div>

                                <div className="p-1.5">
                                    <button
                                        type="button"
                                        role="menuitem"
                                        onClick={() => {
                                            setIsProfileMenuOpen(false);
                                            setIsProfileDialogOpen(true);
                                        }}
                                        className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-left text-sm font-medium text-foreground transition-colors hover:bg-mint/60 hover:text-forest"
                                    >
                                        <UserRound size={16} />
                                        Profile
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

            {isProfileDialogOpen && (
                <div
                    className="fixed inset-0 z-[60] flex items-center justify-center overflow-y-auto bg-black/40 p-4 backdrop-blur-sm"
                    onMouseDown={(event) => {
                        if (event.target === event.currentTarget) {
                            setIsProfileDialogOpen(false);
                        }
                    }}
                >
                    <div
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="customer-profile-title"
                        className="my-auto w-full max-w-md rounded-2xl border border-border bg-white p-5 shadow-2xl sm:p-7"
                    >
                        <div className="flex items-start justify-between gap-4">
                            <div className="flex items-center gap-3">
                                <div className="flex size-12 items-center justify-center overflow-hidden rounded-full bg-gradient-to-br from-forest to-emerald text-lg font-bold text-white">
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
                                </div>

                                <div>
                                    <h2
                                        id="customer-profile-title"
                                        className="text-lg font-bold text-forest"
                                    >
                                        {customerName}
                                    </h2>

                                    <p className="text-xs text-muted-foreground">
                                        Customer account
                                    </p>
                                </div>
                            </div>

                            <button
                                type="button"
                                onClick={() =>
                                    setIsProfileDialogOpen(false)
                                }
                                aria-label="Close profile"
                                className="rounded-lg p-2 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                            >
                                <X size={18} />
                            </button>
                        </div>

                        <div className="mt-5 space-y-3">
                            <div className="flex items-start gap-2.5 rounded-xl border border-border/70 p-3.5">
                                <Mail
                                    size={15}
                                    className="mt-0.5 shrink-0 text-emerald-600"
                                />

                                <div className="min-w-0">
                                    <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                                        Email
                                    </p>
                                    <p className="mt-0.5 truncate text-sm text-foreground">
                                        {customerEmail || "Not provided"}
                                    </p>
                                </div>
                            </div>

                            <div className="flex items-start gap-2.5 rounded-xl border border-border/70 p-3.5">
                                <Phone
                                    size={15}
                                    className="mt-0.5 shrink-0 text-emerald-600"
                                />

                                <div className="min-w-0">
                                    <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                                        Phone
                                    </p>
                                    <p className="mt-0.5 text-sm text-foreground">
                                        {customerPhone || "Not provided"}
                                    </p>
                                </div>
                            </div>

                            <div className="flex items-start gap-2.5 rounded-xl border border-border/70 p-3.5">
                                <ShieldCheck
                                    size={15}
                                    className="mt-0.5 shrink-0 text-emerald-600"
                                />

                                <div className="min-w-0">
                                    <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                                        Role
                                    </p>
                                    <p className="mt-0.5 text-sm capitalize text-foreground">
                                        {session?.user.role ?? "customer"}
                                    </p>
                                </div>
                            </div>

                            <div className="rounded-xl border border-border/70 p-3.5">
                                <ImageUploadField
                                    id="customer-profile-image"
                                    label="Profile image"
                                    value={displayedProfileImage ?? ""}
                                    onChange={(value) =>
                                        setProfileImage(value || null)
                                    }
                                    onUpload={uploadProfileImage}
                                    showUrlInput={false}
                                    allowRemove={false}
                                    helpText="JPEG, PNG or WebP up to 4 MB. Uploading replaces your current profile image."
                                />
                            </div>
                        </div>

                        <p className="mt-4 rounded-xl bg-cream/60 px-3.5 py-3 text-xs leading-5 text-muted-foreground">
                            Profile editing is handled by the Customer
                            Profile workflow. This panel shows your current
                            account information.
                        </p>

                        <div className="mt-5 flex justify-end border-t border-border pt-4">
                            <button
                                type="button"
                                onClick={() =>
                                    setIsProfileDialogOpen(false)
                                }
                                className="h-10 rounded-xl border border-border px-4 text-sm font-semibold text-foreground transition-colors hover:bg-muted"
                            >
                                Close
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}
