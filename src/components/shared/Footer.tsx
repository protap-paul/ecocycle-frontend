
"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
    ArrowUpRight,
    Mail,
    MapPin,
    Phone,
    Recycle,
} from "lucide-react";
import {
    FaFacebookF,
    FaInstagram,
    FaLinkedinIn,
} from "react-icons/fa";

import { getActiveWasteCategories } from "@/lib/api/public-catalog";
import type { WasteCategory } from "@/types/waste-category";
import {
    FOOTER_CONTACT,
    FOOTER_LEGAL_LINKS,
    FOOTER_QUICK_LINKS,
    FOOTER_SOCIAL_LINKS,
    getCategoryHref,
} from "./footer-utils";

const socialIcons = {
    Facebook: FaFacebookF,
    Instagram: FaInstagram,
    LinkedIn: FaLinkedinIn,
} as const;

const darkFocusRing =
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#65D99A] focus-visible:ring-offset-2 focus-visible:ring-offset-[#102F23]";

export default function Footer() {
    const [categories, setCategories] = useState<WasteCategory[]>([]);
    const [isLoadingCategories, setIsLoadingCategories] = useState(true);

    useEffect(() => {
        const controller = new AbortController();

        const loadCategories = async () => {
            try {
                const result = await getActiveWasteCategories(
                    controller.signal
                );

                if (result.success && Array.isArray(result.data)) {
                    setCategories(result.data);
                }
            } catch (error) {
                if (error instanceof Error && error.name === "AbortError") {
                    return;
                }

                // Leave the category list empty; the page remains usable.
            } finally {
                if (!controller.signal.aborted) {
                    setIsLoadingCategories(false);
                }
            }
        };

        void loadCategories();

        return () => controller.abort();
    }, []);

    return (
        <footer className="relative isolate overflow-hidden bg-[#102F23] text-white">
            {/* Decorative background */}
            <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-40 -top-48 -z-10 h-[500px] w-[500px] rounded-full bg-[#16A36A]/15 blur-[120px]"
            />
            <div
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-48 -left-40 -z-10 h-[450px] w-[450px] rounded-full bg-[#16A36A]/10 blur-[110px]"
            />

            <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">

                {/* Main footer content */}
                <div className="grid grid-cols-1 gap-12 border-b border-white/10 py-16 sm:grid-cols-2 lg:grid-cols-12 lg:gap-10 lg:py-20">

                    {/* Brand */}
                    <div className="lg:col-span-4">
                        <Link
                            href="/#home"
                            onClick={(event) => {
                                if (window.location.pathname === "/") {
                                    event.preventDefault();

                                    document.getElementById("home")?.scrollIntoView({
                                        behavior: "smooth",
                                        block: "start",
                                    });
                                }
                            }}
                            className={`group inline-flex items-center gap-2.5 rounded-xl ${darkFocusRing}`}
                            aria-label="EcoCycle homepage"
                        >
                            <span className="flex size-11 items-center justify-center rounded-xl bg-gradient-to-br from-[#123B2A] to-[#1B6747] text-[#8AF0B5] shadow-md shadow-black/15 transition-all duration-300 group-hover:rotate-[-6deg] group-hover:scale-105">
                                <Recycle size={26} strokeWidth={2.1} />
                            </span>

                            <span className="text-[25px] font-bold tracking-[-1.2px] text-white">
                                Eco<span className="text-[#65D99A]">Cycle</span>
                            </span>
                        </Link>

                        <p className="mt-6 max-w-sm text-sm leading-7 text-white/60">
                            Collect Smart. Recycle Better. Live Greener.
                            EcoCycle makes waste collection simple and
                            encourages responsible recycling for a cleaner,
                            healthier environment.
                        </p>

                        {/* Social media */}
                        <div className="mt-8">
                            <p className="mb-4 text-xs font-semibold uppercase tracking-[0.2em] text-white/45">
                                Follow Our Journey
                            </p>

                            <div className="flex items-center gap-3">
                                {FOOTER_SOCIAL_LINKS.map((social) => {
                                    const Icon = socialIcons[social.label];

                                    return (
                                        <a
                                            key={social.label}
                                            href={social.href}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            aria-label={`EcoCycle on ${social.label}`}
                                            className={`group flex h-11 w-11 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-white/65 transition-all duration-300 hover:-translate-y-1 hover:border-[#16A36A] hover:bg-[#16A36A] hover:text-white hover:shadow-lg hover:shadow-[#16A36A]/20 ${darkFocusRing}`}
                                        >
                                            <Icon
                                                size={17}
                                                className="transition-transform duration-300 group-hover:scale-110"
                                            />
                                        </a>
                                    );
                                })}
                            </div>
                        </div>
                    </div>

                    {/* Quick links */}
                    <div className="lg:col-span-2">
                        <h3 className="mb-7 text-sm font-bold uppercase tracking-[0.16em]">
                            Quick Links
                        </h3>

                        <ul className="space-y-4">
                            {FOOTER_QUICK_LINKS.map((link) => (
                                <li key={link.label}>
                                    <Link
                                        href={link.href}
                                        className={`group inline-flex items-center gap-1 rounded-sm text-sm text-white/55 transition-colors duration-200 hover:text-[#65D99A] ${darkFocusRing}`}
                                    >
                                        {link.label}
                                        <ArrowUpRight
                                            size={13}
                                            className="opacity-0 transition-all duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:opacity-100"
                                        />
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Active waste categories from the public API */}
                    <div className="lg:col-span-2">
                        <h3 className="mb-7 text-sm font-bold uppercase tracking-[0.16em]">
                            Waste Categories
                        </h3>

                        <ul className="space-y-4" aria-busy={isLoadingCategories}>
                            {isLoadingCategories && (
                                <li className="text-sm text-white/40">
                                    Loading categories...
                                </li>
                            )}

                            {!isLoadingCategories &&
                                categories.map((category) => (
                                    <li key={category._id}>
                                        <Link
                                            href={getCategoryHref(category.name)}
                                            className={`rounded-sm text-sm text-white/55 transition-colors duration-200 hover:text-[#65D99A] ${darkFocusRing}`}
                                        >
                                            {category.name}
                                        </Link>
                                    </li>
                                ))}

                            {!isLoadingCategories && categories.length === 0 && (
                                <li>
                                    <Link
                                        href="/waste-categories"
                                        className={`rounded-sm text-sm text-white/55 transition-colors duration-200 hover:text-[#65D99A] ${darkFocusRing}`}
                                    >
                                        View all categories
                                    </Link>
                                </li>
                            )}
                        </ul>
                    </div>

                    {/* Contact */}
                    <div id="contact" className="scroll-mt-32 lg:col-span-4">
                        <h3 className="mb-7 text-sm font-bold uppercase tracking-[0.16em]">
                            Get In Touch
                        </h3>

                        <p className="mb-6 max-w-xs text-sm leading-7 text-white/55">
                            Have a question or want to make your community
                            greener? We would love to hear from you.
                        </p>

                        <div className="space-y-5">
                            <a
                                href={FOOTER_CONTACT.emailHref}
                                className={`group flex items-center gap-3 rounded-xl ${darkFocusRing}`}
                            >
                                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.05] text-[#65D99A] transition-colors group-hover:bg-[#16A36A] group-hover:text-white">
                                    <Mail size={18} />
                                </span>
                                <span>
                                    <span className="block text-xs text-white/40">
                                        Email Us
                                    </span>
                                    <span className="mt-1 block text-sm text-white/80 transition-colors group-hover:text-[#65D99A]">
                                        {FOOTER_CONTACT.email}
                                    </span>
                                </span>
                            </a>

                            <a
                                href={FOOTER_CONTACT.phoneHref}
                                className={`group flex items-center gap-3 rounded-xl ${darkFocusRing}`}
                            >
                                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.05] text-[#65D99A] transition-colors group-hover:bg-[#16A36A] group-hover:text-white">
                                    <Phone size={18} />
                                </span>
                                <span>
                                    <span className="block text-xs text-white/40">
                                        Call Us
                                    </span>
                                    <span className="mt-1 block text-sm text-white/80 transition-colors group-hover:text-[#65D99A]">
                                        {FOOTER_CONTACT.phone}
                                    </span>
                                </span>
                            </a>

                            <div className="flex items-center gap-3">
                                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.05] text-[#65D99A]">
                                    <MapPin size={18} />
                                </span>
                                <span>
                                    <span className="block text-xs text-white/40">
                                        Our Location
                                    </span>
                                    <span className="mt-1 block text-sm text-white/80">
                                        {FOOTER_CONTACT.location}
                                    </span>
                                </span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Copyright and legal links */}
                <div className="flex flex-col gap-5 py-7 sm:flex-row sm:items-center sm:justify-between">
                    <p className="text-xs leading-6 text-white/40">
                        © 2026 EcoCycle. All rights reserved.
                    </p>

                    <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
                        {FOOTER_LEGAL_LINKS.map((link) => (
                            <Link
                                key={link.href}
                                href={link.href}
                                className={`rounded-sm text-xs text-white/50 transition-colors hover:text-[#65D99A] ${darkFocusRing}`}
                            >
                                {link.label}
                            </Link>
                        ))}
                    </div>

                    <p className="text-xs text-white/40">
                        Made with{" "}
                        <span className="text-[#65D99A]">♥</span>{" "}
                        for a greener future.
                    </p>
                </div>
            </div>
        </footer>
    );
}
