
"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
    ArrowLeft,
    ArrowRight,
    LayoutDashboard,
    LogOut,
    Mail,
    Phone,
    ShieldCheck,
    UserRound,
} from "lucide-react";

import { authClient } from "@/lib/auth-client";
import { getNavbarAuthView } from "./navbar-utils";

const focusRing =
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#16A36A] focus-visible:ring-offset-2";

export default function AccountProfileView() {
    const router = useRouter();
    const { data: session } = authClient.useSession();
    const authView = getNavbarAuthView(session?.user);

    const userEmail = session?.user.email ?? "";
    const userPhone = session?.user.phoneNumber ?? "";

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
        <main className="relative overflow-hidden bg-[#F7F8F4] pb-24 pt-32 sm:pt-36 lg:pt-44">
            <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-40 top-24 h-96 w-96 rounded-full bg-[#DDF3E5]/60 blur-3xl"
            />

            <div className="relative mx-auto max-w-3xl px-5 sm:px-8">
                <Link
                    href="/"
                    className={`inline-flex items-center gap-2 rounded-full text-sm font-semibold text-[#128957] transition-colors hover:text-[#123B2A] ${focusRing}`}
                >
                    <ArrowLeft size={16} />
                    Back to Home
                </Link>

                <div className="mt-8 rounded-[2rem] border border-[#E6ECE6] bg-white p-7 shadow-[0_12px_40px_rgba(18,59,42,0.06)] sm:p-10">
                    <div className="flex flex-wrap items-center gap-4">
                        <span className="flex size-16 items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-br from-[#123B2A] to-[#1B6747] text-xl font-bold text-[#8AF0B5] shadow-md">
                            {session?.user.image ? (
                                // eslint-disable-next-line @next/next/no-img-element
                                <img
                                    src={session.user.image}
                                    alt=""
                                    className="size-full object-cover"
                                />
                            ) : (
                                authView.initial
                            )}
                        </span>

                        <div className="min-w-0">
                            <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#16A36A]">
                                My Account
                            </p>
                            <h1 className="mt-1 truncate text-2xl font-bold tracking-tight text-[#123B2A] sm:text-3xl">
                                {authView.displayName}
                            </h1>
                            {authView.roleLabel && (
                                <span className="mt-2 inline-flex rounded-full bg-[#DDF3E5] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#128957]">
                                    {authView.roleLabel}
                                </span>
                            )}
                        </div>
                    </div>

                    <div className="mt-8 grid gap-3 sm:grid-cols-2">
                        <div className="flex items-start gap-3 rounded-xl border border-[#E6ECE6] p-4">
                            <UserRound
                                size={17}
                                className="mt-0.5 shrink-0 text-[#16A36A]"
                            />
                            <div className="min-w-0">
                                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#829188]">
                                    Name
                                </p>
                                <p className="mt-1 truncate text-sm font-semibold text-[#123B2A]">
                                    {authView.displayName}
                                </p>
                            </div>
                        </div>

                        <div className="flex items-start gap-3 rounded-xl border border-[#E6ECE6] p-4">
                            <Mail
                                size={17}
                                className="mt-0.5 shrink-0 text-[#16A36A]"
                            />
                            <div className="min-w-0">
                                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#829188]">
                                    Email
                                </p>
                                <p className="mt-1 truncate text-sm font-semibold text-[#123B2A]">
                                    {userEmail || "Not provided"}
                                </p>
                            </div>
                        </div>

                        <div className="flex items-start gap-3 rounded-xl border border-[#E6ECE6] p-4">
                            <Phone
                                size={17}
                                className="mt-0.5 shrink-0 text-[#16A36A]"
                            />
                            <div className="min-w-0">
                                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#829188]">
                                    Phone
                                </p>
                                <p className="mt-1 truncate text-sm font-semibold text-[#123B2A]">
                                    {userPhone || "Not provided"}
                                </p>
                            </div>
                        </div>

                        <div className="flex items-start gap-3 rounded-xl border border-[#E6ECE6] p-4">
                            <ShieldCheck
                                size={17}
                                className="mt-0.5 shrink-0 text-[#16A36A]"
                            />
                            <div className="min-w-0">
                                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#829188]">
                                    Role
                                </p>
                                <p className="mt-1 text-sm font-semibold capitalize text-[#123B2A]">
                                    {authView.roleLabel ?? "Account"}
                                </p>
                            </div>
                        </div>
                    </div>

                    <div className="mt-8 flex flex-wrap gap-3 border-t border-[#EDF1ED] pt-6">
                        {authView.dashboardHref && (
                            <Link
                                href={authView.dashboardHref}
                                className={`inline-flex items-center gap-2 rounded-full bg-[#123B2A] px-6 py-3 text-sm font-semibold text-white shadow-md shadow-emerald-950/10 transition-all duration-300 hover:bg-[#16A36A] ${focusRing}`}
                            >
                                <LayoutDashboard size={16} />
                                Go to Dashboard
                                <ArrowRight size={16} />
                            </Link>
                        )}

                        <button
                            type="button"
                            onClick={() => void handleLogout()}
                            className={`inline-flex items-center gap-2 rounded-full border border-[#123B2A]/15 px-6 py-3 text-sm font-semibold text-[#123B2A] transition-all duration-300 hover:border-red-300 hover:bg-red-50 hover:text-red-600 ${focusRing}`}
                        >
                            <LogOut size={16} />
                            Logout
                        </button>
                    </div>
                </div>
            </div>
        </main>
    );
}
