
"use client";

import Link from "next/link";
import { useState } from "react";
import { usePathname } from "next/navigation";
import {
    Recycle,
    Menu,
    X,
    ArrowUpRight,
    Headset,
    MapPin,
} from "lucide-react";

const navLinks = [
    { label: "Home", href: "/" },
    { label: "About Us", href: "/about" },
    { label: "Services", href: "/services" },
    { label: "Categories", href: "/waste-categories" },
];

export default function Navbar() {
    const [isMenuOpen, setIsMenuOpen] = useState(false);

    const pathname = usePathname();
    const isHomePage = pathname === "/";

    return (
        <header className="fixed top-0 z-50 w-full px-3 pt-3 sm:px-5">
            <div className="container mx-auto max-w-7xl overflow-hidden rounded-2xl border border-white/70 bg-white shadow-lg shadow-emerald-950/5">
                {/* Top utility bar */}
                <div className="hidden items-center justify-between border-b border-gray-100 bg-[#F7F8F4] px-6 py-2.5 text-xs text-[#52645A] md:flex lg:px-8">
                    <Link
                        href="/support"
                        className="flex items-center gap-2 transition-colors hover:text-[#16A36A]"
                    >
                        <Headset size={14} />
                        Support Center
                    </Link>

                    <div className="flex items-center gap-6">
                        <Link
                            href="/services"
                            className="flex items-center gap-1.5 transition-colors hover:text-[#16A36A]"
                        >
                            <MapPin size={13} />
                            Service Areas
                        </Link>
                        <Link
                            href="/about"
                            className="transition-colors hover:text-[#16A36A]"
                        >
                            About EcoCycle
                        </Link>
                    </div>
                </div>

                {/* Main navigation */}
                <nav className="flex min-h-[76px] items-center justify-between px-4 sm:px-6 lg:px-8">
                    {/* Brand */}
                    <Link
                        href="/"
                        className="flex shrink-0 items-center gap-2.5"
                        aria-label="EcoCycle Home"
                    >
                        <span className="flex size-10 items-center justify-center rounded-xl bg-[#123B2A] text-[#6EE7A8]">
                            <Recycle size={25} strokeWidth={2.2} />
                        </span>

                        <span className="text-2xl font-bold tracking-tight text-[#123B2A]">
                            Eco<span className="text-[#16A36A]">Cycle</span>
                        </span>
                    </Link>

                    {/* Desktop links */}
                    <div className="hidden items-center gap-3 md:flex lg:gap-6">
                        {navLinks.map((link) => (
                            <Link
                                key={link.href}
                                href={link.href}
                                className="text-sm font-medium text-[#34483D] transition-colors duration-200 hover:text-[#16A36A]"
                            >
                                {link.label}
                            </Link>
                        ))}
                    </div>

                    {/* Desktop actions */}
                    <div className="hidden items-center gap-2 md:flex">
                        <Link
                            href="/login"
                            className="rounded-full px-4 py-2.5 text-sm font-semibold text-[#123B2A] transition-colors hover:bg-[#F0F5F1]"
                        >
                            Login
                        </Link>

                        <Link
                            href="/register"
                            className="group inline-flex items-center gap-2 rounded-full bg-[#16A36A] px-5 py-3 text-sm font-semibold text-white shadow-md shadow-emerald-600/15 transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#128957]"
                        >
                            Register
                            <ArrowUpRight
                                size={16}
                                className="transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                            />
                        </Link>
                    </div>

                    {/* Mobile menu button */}
                    <button
                        type="button"
                        onClick={() => setIsMenuOpen((open) => !open)}
                        className="flex size-10 items-center justify-center rounded-xl text-[#123B2A] transition-colors hover:bg-[#F0F5F1] md:hidden"
                        aria-label={isMenuOpen ? "Close menu" : "Open menu"}
                        aria-expanded={isMenuOpen}
                    >
                        {isMenuOpen ? <X size={23} /> : <Menu size={23} />}
                    </button>
                </nav>

                {/* Mobile menu */}
                {isMenuOpen && (
                    <div className="border-t border-gray-100 bg-white px-5 py-5 md:hidden">
                        <div className="flex flex-col gap-1">
                            {navLinks.map((link) => (
                                <Link
                                    key={link.href}
                                    href={link.href}
                                    onClick={() => setIsMenuOpen(false)}
                                    className="rounded-lg px-3 py-3 text-sm font-medium text-[#34483D] transition-colors hover:bg-[#F0F5F1] hover:text-[#16A36A]"
                                >
                                    {link.label}
                                </Link>
                            ))}

                            <div className="mt-3 grid grid-cols-2 gap-3 border-t border-gray-100 pt-4">
                                <Link
                                    href="/login"
                                    onClick={() => setIsMenuOpen(false)}
                                    className="rounded-full border border-[#123B2A]/15 px-4 py-3 text-center text-sm font-semibold text-[#123B2A]"
                                >
                                    Login
                                </Link>

                                <Link
                                    href="/register"
                                    onClick={() => setIsMenuOpen(false)}
                                    className="flex items-center justify-center gap-1 rounded-full bg-[#16A36A] px-3 py-3 text-sm font-semibold text-white"
                                >
                                    Register
                                    <ArrowUpRight size={15} />
                                </Link>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </header>
    );
}
