
"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
    useEffect,
    useRef,
    useState,
    type KeyboardEvent as ReactKeyboardEvent,
} from "react";
import {
    ArrowUpRight,
    ChevronDown,
    Headset,
    LayoutDashboard,
    LogOut,
    MapPin,
    Menu,
    Recycle,
    UserRound,
    X,
} from "lucide-react";

import { authClient } from "@/lib/auth-client";
import {
    getNavbarAuthView,
    PROFILE_ROUTE,
    PUBLIC_NAV_LINKS,
} from "./navbar-utils";

const focusRing =
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#16A36A] focus-visible:ring-offset-2 focus-visible:ring-offset-white";

export default function Navbar() {
    const pathname = usePathname();
    const router = useRouter();
    const { data: session, isPending, refetch } = authClient.useSession();

    const authView = getNavbarAuthView(isPending ? null : session?.user);
    const userImage = isPending ? null : (session?.user.image ?? null);
    const userEmail = isPending ? "" : (session?.user.email ?? "");

    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
    const [isHidden, setIsHidden] = useState(false);
    const [isSigningOut, setIsSigningOut] = useState(false);

    const headerRef = useRef<HTMLElement>(null);
    const menuButtonRef = useRef<HTMLButtonElement>(null);
    const profileMenuRef = useRef<HTMLDivElement>(null);
    const profileTriggerRef = useRef<HTMLButtonElement>(null);
    const firstProfileItemRef = useRef<HTMLAnchorElement>(null);
    const lastScrollY = useRef(0);

    const navLinks = authView.dashboardHref
        ? [
              ...PUBLIC_NAV_LINKS,
              { label: "Dashboard", href: authView.dashboardHref },
          ]
        : [...PUBLIC_NAV_LINKS];

    const closeMenu = () => setIsMenuOpen(false);

    // Keep the session state fresh after client-side navigation (login/logout).
    useEffect(() => {
        void refetch();
    }, [pathname, refetch]);

    // Smart auto-hide navbar
    useEffect(() => {
        const handleScroll = () => {
            const currentScrollY = window.scrollY;
            const difference = currentScrollY - lastScrollY.current;

            if (currentScrollY <= 80 || isMenuOpen || isProfileMenuOpen) {
                setIsHidden(false);
            } else if (difference > 8) {
                setIsHidden(true);
            } else if (difference < -8) {
                setIsHidden(false);
            }

            lastScrollY.current = currentScrollY;
        };

        window.addEventListener("scroll", handleScroll, {
            passive: true,
        });

        return () => {
            window.removeEventListener("scroll", handleScroll);
        };
    }, [isMenuOpen, isProfileMenuOpen]);

    // Close overlays on Escape, outside click or desktop viewport.
    useEffect(() => {
        if (!isMenuOpen && !isProfileMenuOpen) {
            return;
        }

        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key !== "Escape") {
                return;
            }

            if (isProfileMenuOpen) {
                setIsProfileMenuOpen(false);
                profileTriggerRef.current?.focus();
            }

            if (isMenuOpen) {
                setIsMenuOpen(false);
                menuButtonRef.current?.focus();
            }
        };

        const handlePointerDown = (event: MouseEvent) => {
            const target = event.target as Node;

            if (
                isProfileMenuOpen &&
                profileMenuRef.current &&
                !profileMenuRef.current.contains(target)
            ) {
                setIsProfileMenuOpen(false);
            }

            if (
                isMenuOpen &&
                headerRef.current &&
                !headerRef.current.contains(target)
            ) {
                setIsMenuOpen(false);
            }
        };

        document.addEventListener("keydown", handleKeyDown);
        document.addEventListener("mousedown", handlePointerDown);

        return () => {
            document.removeEventListener("keydown", handleKeyDown);
            document.removeEventListener("mousedown", handlePointerDown);
        };
    }, [isMenuOpen, isProfileMenuOpen]);

    useEffect(() => {
        const desktopViewport = window.matchMedia("(min-width: 1024px)");

        const handleViewportChange = (event: MediaQueryListEvent) => {
            if (event.matches) {
                setIsMenuOpen(false);
                setIsProfileMenuOpen(false);
            }
        };

        desktopViewport.addEventListener("change", handleViewportChange);

        return () => {
            desktopViewport.removeEventListener(
                "change",
                handleViewportChange
            );
        };
    }, []);

    useEffect(() => {
        if (isProfileMenuOpen) {
            firstProfileItemRef.current?.focus();
        }
    }, [isProfileMenuOpen]);

    const handleLogout = async () => {
        if (isSigningOut) {
            return;
        }

        setIsSigningOut(true);

        const { error } = await authClient.signOut();

        setIsSigningOut(false);

        if (error) {
            console.error("Logout failed:", error.message);
            return;
        }

        setIsProfileMenuOpen(false);
        closeMenu();

        if (pathname === PROFILE_ROUTE) {
            router.replace("/login");
        }

        router.refresh();
        void refetch();
    };

    const handleProfileMenuKeyDown = (
        event: ReactKeyboardEvent<HTMLDivElement>
    ) => {
        const items = Array.from(
            event.currentTarget.querySelectorAll<HTMLElement>(
                '[role="menuitem"]:not(:disabled)'
            )
        );

        if (items.length === 0) {
            return;
        }

        const currentIndex = items.indexOf(
            document.activeElement as HTMLElement
        );

        if (event.key === "ArrowDown" || event.key === "ArrowUp") {
            event.preventDefault();

            const offset = event.key === "ArrowDown" ? 1 : -1;
            const nextIndex =
                (currentIndex + offset + items.length) % items.length;

            items[nextIndex]?.focus();
        } else if (event.key === "Home" || event.key === "End") {
            event.preventDefault();
            items[event.key === "Home" ? 0 : items.length - 1]?.focus();
        }
    };

    const avatar = (
        <span className="flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-gradient-to-br from-[#123B2A] to-[#1B6747] text-xs font-bold text-[#8AF0B5] shadow-sm">
            {userImage ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                    src={userImage}
                    alt=""
                    className="size-full object-cover"
                />
            ) : (
                authView.initial
            )}
        </span>
    );

    return (
        <header
            ref={headerRef}
            className={`fixed top-0 z-50 w-full px-3 pt-3 sm:px-5 transition-transform duration-500 ease-in-out ${isHidden && !isMenuOpen && !isProfileMenuOpen
                ? "-translate-y-full pointer-events-none"
                : "translate-y-0"
                }`}
        >
            <div className="relative mx-auto max-w-7xl rounded-2xl border border-white/80 bg-white/90 shadow-[0_8px_40px_rgba(18,59,42,0.09)] backdrop-blur-2xl">

                {/* Top utility bar */}
                <div className="hidden items-center justify-between rounded-t-2xl border-b border-[#123B2A]/[0.07] bg-[#F7F8F4]/80 px-7 py-2.5 text-[11px] font-medium tracking-wide text-[#52645A] md:flex lg:px-9">

                    <Link
                        href="/#contact"
                        className={`group flex items-center gap-2 transition-colors duration-300 hover:text-[#16A36A] ${focusRing}`}
                    >
                        <Headset
                            size={14}
                            className="transition-transform duration-300 group-hover:rotate-12"
                        />
                        Support Center
                    </Link>

                    <div className="flex items-center gap-7">
                        <Link
                            href="/services"
                            className={`group flex items-center gap-2 transition-colors duration-300 hover:text-[#16A36A] ${focusRing}`}
                        >
                            <MapPin
                                size={13}
                                className="transition-transform duration-300 group-hover:-translate-y-0.5"
                            />
                            Service Areas
                        </Link>

                        <span className="h-3 w-px bg-[#123B2A]/15" />

                        <Link
                            href="/about"
                            className={`transition-colors duration-300 hover:text-[#16A36A] ${focusRing}`}
                        >
                            About EcoCycle
                        </Link>
                    </div>
                </div>

                {/* Main navigation */}
                <nav
                    aria-label="Main navigation"
                    className="flex min-h-[76px] items-center justify-between gap-3 px-4 sm:px-6 lg:px-9"
                >

                    {/* Brand */}
                    <Link
                        href="/#home"
                        onClick={(event) => {
                            closeMenu();
                            setIsProfileMenuOpen(false);

                            if (window.location.pathname === "/") {
                                event.preventDefault();

                                document.getElementById("home")?.scrollIntoView({
                                    behavior: "smooth",
                                    block: "start",
                                });
                            }
                        }}
                        aria-label="EcoCycle Home"
                        className={`group flex shrink-0 items-center gap-2.5 rounded-xl ${focusRing}`}
                    >
                        <span className="flex size-11 items-center justify-center rounded-xl bg-gradient-to-br from-[#123B2A] to-[#1B6747] text-[#8AF0B5] shadow-md shadow-emerald-950/15 transition-all duration-300 group-hover:rotate-[-6deg] group-hover:scale-105">
                            <Recycle size={26} strokeWidth={2.1} />
                        </span>

                        <span className="text-[25px] font-bold tracking-[-1.2px] text-[#123B2A]">
                            Eco<span className="text-[#16A36A]">Cycle</span>
                        </span>
                    </Link>

                    {/* Desktop navigation links */}
                    <div className="hidden items-center gap-1 lg:flex lg:gap-2">
                        {navLinks.map((link) => (
                            <Link
                                key={link.href}
                                href={link.href}
                                onClick={() => setIsProfileMenuOpen(false)}
                                className={`group relative rounded-full px-3.5 py-2.5 text-[13px] font-semibold transition-all duration-300 hover:bg-[#16A36A]/[0.07] hover:text-[#128957] lg:px-4 ${focusRing} ${link.label === "Dashboard"
                                    ? "text-[#128957]"
                                    : "text-[#52645A]"
                                    }`}
                            >
                                {link.label}

                                <span className="absolute bottom-1 left-1/2 h-[2px] w-0 -translate-x-1/2 rounded-full bg-[#16A36A] transition-all duration-300 group-hover:w-5" />
                            </Link>
                        ))}
                    </div>

                    {/* Desktop actions */}
                    <div className="hidden items-center gap-2.5 lg:flex">
                        {isPending ? (
                            <span
                                aria-busy="true"
                                aria-label="Checking session"
                                className="h-10 w-40 animate-pulse rounded-full bg-[#EDF2ED]"
                            />
                        ) : authView.isAuthenticated ? (
                            <div ref={profileMenuRef} className="relative">
                                <button
                                    ref={profileTriggerRef}
                                    type="button"
                                    onClick={() => {
                                        setIsHidden(false);
                                        setIsProfileMenuOpen((open) => !open);
                                    }}
                                    aria-label={`Account menu for ${authView.displayName}`}
                                    aria-expanded={isProfileMenuOpen}
                                    aria-haspopup="menu"
                                    aria-controls="navbar-profile-menu"
                                    className={`flex items-center gap-2.5 rounded-full border border-[#123B2A]/10 bg-[#F7F8F4]/90 py-1.5 pl-1.5 pr-3 transition-all duration-300 hover:border-[#16A36A]/40 hover:bg-[#DDF3E5]/60 ${focusRing}`}
                                >
                                    {avatar}

                                    <span className="hidden max-w-[8rem] text-left xl:block">
                                        <span className="block truncate text-[13px] font-semibold text-[#123B2A]">
                                            {authView.displayName}
                                        </span>

                                        <span className="block text-[11px] font-medium text-[#52645A]">
                                            {authView.roleLabel ?? "Account"}
                                        </span>
                                    </span>

                                    <ChevronDown
                                        size={15}
                                        className={`text-[#52645A] transition-transform duration-300 ${isProfileMenuOpen ? "rotate-180" : ""
                                            }`}
                                    />
                                </button>

                                {isProfileMenuOpen && (
                                    <div
                                        id="navbar-profile-menu"
                                        role="menu"
                                        aria-label="Account menu"
                                        onKeyDown={handleProfileMenuKeyDown}
                                        onBlur={(event) => {
                                            if (
                                                !event.currentTarget.contains(
                                                    event.relatedTarget as Node
                                                )
                                            ) {
                                                setIsProfileMenuOpen(false);
                                            }
                                        }}
                                        className="absolute right-0 top-[calc(100%+0.75rem)] z-[60] w-64 overflow-hidden rounded-2xl border border-[#123B2A]/10 bg-white shadow-[0_18px_50px_rgba(18,59,42,0.16)]"
                                    >
                                        <div className="border-b border-[#123B2A]/[0.07] bg-[#F7F8F4]/70 px-4 py-3.5">
                                            <p className="truncate text-sm font-semibold text-[#123B2A]">
                                                {authView.displayName}
                                            </p>

                                            <p className="mt-0.5 truncate text-xs text-[#52645A]">
                                                {userEmail || "No email on file"}
                                            </p>

                                            {authView.roleLabel && (
                                                <span className="mt-2 inline-flex rounded-full bg-[#DDF3E5] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#128957]">
                                                    {authView.roleLabel}
                                                </span>
                                            )}
                                        </div>

                                        <div className="p-1.5">
                                            <Link
                                                ref={firstProfileItemRef}
                                                href={PROFILE_ROUTE}
                                                role="menuitem"
                                                onClick={() =>
                                                    setIsProfileMenuOpen(false)
                                                }
                                                className={`flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-sm font-semibold text-[#34483D] transition-colors hover:bg-[#DDF3E5] hover:text-[#128957] ${focusRing}`}
                                            >
                                                <UserRound size={16} />
                                                Profile
                                            </Link>

                                            {authView.dashboardHref && (
                                                <Link
                                                    href={authView.dashboardHref}
                                                    role="menuitem"
                                                    onClick={() =>
                                                        setIsProfileMenuOpen(
                                                            false
                                                        )
                                                    }
                                                    className={`flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-sm font-semibold text-[#34483D] transition-colors hover:bg-[#DDF3E5] hover:text-[#128957] ${focusRing}`}
                                                >
                                                    <LayoutDashboard size={16} />
                                                    Dashboard
                                                </Link>
                                            )}

                                            <button
                                                type="button"
                                                role="menuitem"
                                                disabled={isSigningOut}
                                                onClick={() =>
                                                    void handleLogout()
                                                }
                                                className={`flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-sm font-semibold text-red-600 transition-colors hover:bg-red-50 disabled:opacity-60 ${focusRing}`}
                                            >
                                                <LogOut size={16} />
                                                {isSigningOut
                                                    ? "Logging out..."
                                                    : "Logout"}
                                            </button>
                                        </div>
                                    </div>
                                )}
                            </div>
                        ) : (
                            <>
                                <Link
                                    href="/login"
                                    className={`rounded-full px-4 py-2.5 text-[13px] font-semibold text-[#123B2A] transition-all duration-300 hover:bg-[#123B2A]/[0.06] ${focusRing}`}
                                >
                                    Login
                                </Link>

                                {/* Premium animated Register button */}
                                <Link
                                    href="/register"
                                    className={`group relative isolate inline-flex overflow-hidden rounded-full p-[1.5px] shadow-[0_4px_16px_rgba(22,163,106,0.18)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_8px_25px_rgba(22,163,106,0.32)] ${focusRing}`}
                                >
                                    <span
                                        aria-hidden="true"
                                        className="absolute inset-[-150%] animate-[spin_3s_linear_infinite] bg-[conic-gradient(from_0deg,transparent_0deg,transparent_265deg,#16A36A_300deg,#DDF3E5_330deg,#FFFFFF_345deg,#16A36A_360deg)]"
                                    />

                                    <span className="relative z-10 inline-flex items-center gap-3 rounded-full bg-gradient-to-r from-[#123B2A] via-[#17563A] to-[#123B2A] px-5 py-2.5 text-[13px] font-semibold tracking-wide text-white">
                                        Register

                                        <span className="flex size-7 items-center justify-center rounded-full border border-white/20 bg-white/10 transition-all duration-300 group-hover:border-[#6EE7A8]/60 group-hover:bg-[#16A36A]">
                                            <ArrowUpRight
                                                size={15}
                                                className="transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                                            />
                                        </span>
                                    </span>
                                </Link>
                            </>
                        )}
                    </div>

                    {/* Mobile menu button */}
                    <button
                        ref={menuButtonRef}
                        type="button"
                        onClick={() => {
                            setIsHidden(false);
                            setIsProfileMenuOpen(false);
                            setIsMenuOpen((open) => !open);
                        }}
                        className={`flex size-11 shrink-0 items-center justify-center rounded-xl border border-[#123B2A]/10 bg-[#F7F8F4] text-[#123B2A] transition-all duration-300 hover:border-[#16A36A]/30 hover:bg-[#DDF3E5] lg:hidden ${focusRing}`}
                        aria-label={isMenuOpen ? "Close menu" : "Open menu"}
                        aria-expanded={isMenuOpen}
                        aria-controls="navbar-mobile-menu"
                    >
                        {isMenuOpen ? <X size={22} /> : <Menu size={22} />}
                    </button>
                </nav>

                {/* Mobile menu */}
                <div
                    id="navbar-mobile-menu"
                    inert={!isMenuOpen}
                    className={`grid transition-all duration-300 ease-in-out lg:hidden ${isMenuOpen
                        ? "grid-rows-[1fr] opacity-100"
                        : "grid-rows-[0fr] opacity-0 pointer-events-none"
                        }`}
                >
                    <div className="overflow-hidden">
                        <div className="rounded-b-2xl border-t border-[#123B2A]/[0.07] bg-white/95 px-5 py-5">
                            {!isPending && authView.isAuthenticated && (
                                <div className="mb-5 flex items-center gap-3 rounded-xl bg-[#F7F8F4] px-4 py-3">
                                    {avatar}

                                    <div className="min-w-0">
                                        <p className="truncate text-sm font-semibold text-[#123B2A]">
                                            {authView.displayName}
                                        </p>

                                        <p className="truncate text-xs text-[#52645A]">
                                            {authView.roleLabel ?? "Account"}
                                            {userEmail ? ` · ${userEmail}` : ""}
                                        </p>
                                    </div>
                                </div>
                            )}

                            <div className="flex flex-col gap-1">
                                {navLinks.map((link, index) => (
                                    <Link
                                        key={link.href}
                                        href={link.href}
                                        onClick={closeMenu}
                                        style={{ transitionDelay: `${index * 40}ms` }}
                                        className={`group flex items-center justify-between rounded-xl px-4 py-3.5 text-sm font-semibold transition-all duration-300 hover:bg-[#DDF3E5] hover:pl-5 hover:text-[#128957] ${focusRing} ${link.label === "Dashboard"
                                            ? "text-[#128957]"
                                            : "text-[#34483D]"
                                            }`}
                                    >
                                        {link.label}
                                        <ArrowUpRight
                                            size={15}
                                            className="text-[#16A36A] opacity-0 transition-all duration-300 group-hover:opacity-100"
                                        />
                                    </Link>
                                ))}
                            </div>

                            {isPending ? (
                                <div
                                    aria-busy="true"
                                    className="mt-4 h-12 animate-pulse rounded-full bg-[#EDF2ED]"
                                />
                            ) : authView.isAuthenticated ? (
                                <div className="mt-4 grid grid-cols-2 gap-3 border-t border-[#123B2A]/[0.08] pt-5">
                                    <Link
                                        href={PROFILE_ROUTE}
                                        onClick={closeMenu}
                                        className={`flex items-center justify-center gap-2 rounded-full border border-[#123B2A]/15 px-4 py-3 text-sm font-semibold text-[#123B2A] transition-all duration-300 hover:border-[#16A36A] hover:bg-[#DDF3E5] ${focusRing}`}
                                    >
                                        <UserRound size={16} />
                                        Profile
                                    </Link>

                                    <button
                                        type="button"
                                        disabled={isSigningOut}
                                        onClick={() => void handleLogout()}
                                        className={`flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#123B2A] to-[#176443] px-3 py-3 text-sm font-semibold text-white shadow-md shadow-emerald-950/10 transition-all duration-300 hover:shadow-lg disabled:opacity-60 ${focusRing}`}
                                    >
                                        <LogOut size={16} />
                                        {isSigningOut ? "Logging out..." : "Logout"}
                                    </button>
                                </div>
                            ) : (
                                <div className="mt-4 grid grid-cols-2 gap-3 border-t border-[#123B2A]/[0.08] pt-5">
                                    <Link
                                        href="/login"
                                        onClick={closeMenu}
                                        className={`rounded-full border border-[#123B2A]/15 px-4 py-3 text-center text-sm font-semibold text-[#123B2A] transition-all duration-300 hover:border-[#16A36A] hover:bg-[#DDF3E5] ${focusRing}`}
                                    >
                                        Login
                                    </Link>

                                    <Link
                                        href="/register"
                                        onClick={closeMenu}
                                        className={`flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#123B2A] to-[#176443] px-3 py-3 text-sm font-semibold text-white shadow-md shadow-emerald-950/10 transition-all duration-300 hover:shadow-lg ${focusRing}`}
                                    >
                                        Register
                                        <ArrowUpRight size={16} />
                                    </Link>
                                </div>
                            )}

                            <div className="mt-5 flex items-center justify-center gap-2 text-[11px] font-medium text-[#829188]">
                                <Recycle size={13} />
                                Collect Smart. Recycle Better. Live Greener.
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </header>
    );
}
