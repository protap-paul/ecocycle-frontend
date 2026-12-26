
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
    ArrowRight,
    Leaf,
    Recycle,
    RefreshCw,
    Sparkles,
} from "lucide-react";
import { motion, useReducedMotion } from "motion/react";

import type {
    CategoriesResponse,
    WasteCategory,
} from "@/types/waste-category";

export default function ServicesGrid() {
    const [categories, setCategories] = useState<WasteCategory[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const shouldReduceMotion = useReducedMotion();

    useEffect(() => {
        const controller = new AbortController();

        const fetchCategories = async () => {
            try {
                setIsLoading(true);
                setError(null);

                const apiUrl =
                    process.env.NEXT_PUBLIC_API_URL ||
                    "http://localhost:5000";

                const response = await fetch(
                    `${apiUrl}/api/categories`,
                    {
                        signal: controller.signal,
                    }
                );

                if (!response.ok) {
                    throw new Error(
                        "Unable to load collection services."
                    );
                }

                const result: CategoriesResponse =
                    await response.json();

                if (!result.success || !Array.isArray(result.data)) {
                    throw new Error(
                        "Invalid collection services response."
                    );
                }

                setCategories(result.data);
            } catch (err) {
                if (err instanceof Error && err.name === "AbortError") {
                    return;
                }

                setError(
                    err instanceof Error
                        ? err.message
                        : "Something went wrong. Please try again."
                );
            } finally {
                if (!controller.signal.aborted) {
                    setIsLoading(false);
                }
            }
        };

        void fetchCategories();

        return () => controller.abort();
    }, []);

    const cardVariants = {
        hidden: {
            opacity: 0,
            y: shouldReduceMotion ? 0 : 35,
        },
        visible: {
            opacity: 1,
            y: 0,
            transition: {
                duration: shouldReduceMotion ? 0 : 0.65,
                ease: "easeOut" as const,
            },
        },
    };

    return (
        <section
            id="available-services"
            className="relative overflow-hidden bg-white px-5 py-24 sm:px-8 lg:px-10 lg:py-32"
        >
            {/* Decorative background */}
            <div className="pointer-events-none absolute -right-40 top-20 h-96 w-96 rounded-full bg-[#DDF3E5]/50 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-40 -left-40 h-96 w-96 rounded-full bg-[#EAF4E8]/60 blur-3xl" />

            <div className="relative mx-auto max-w-7xl">
                {/* Section heading */}
                <motion.div
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true, amount: 0.3 }}
                    variants={cardVariants}
                    className="mx-auto mb-16 max-w-3xl text-center"
                >
                    <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-emerald-100 bg-[#F1F8F2] px-4 py-2 text-sm font-semibold text-[#167A4A]">
                        <Sparkles size={15} />
                        Our Collection Services
                    </div>

                    <h2 className="text-4xl font-bold tracking-tight text-[#123B2A] sm:text-5xl lg:text-6xl">
                        Every Waste Has
                        <span className="block text-[#16A36A]">
                            a Better Destination.
                        </span>
                    </h2>

                    <p className="mx-auto mt-6 max-w-2xl text-base leading-8 text-[#718078] sm:text-lg">
                        Explore our available waste collection categories.
                        Choose what you need to dispose of and let us help
                        you make a more responsible choice.
                    </p>
                </motion.div>

                {/* Loading state */}
                {isLoading && (
                    <div
                        className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3"
                        aria-label="Loading collection services"
                        aria-busy="true"
                    >
                        {Array.from({ length: 3 }).map((_, index) => (
                            <div
                                key={index}
                                className="animate-pulse overflow-hidden rounded-[2rem] border border-[#E8EFE9] bg-white"
                            >
                                <div className="h-64 bg-[#EAF1EB]" />
                                <div className="space-y-4 p-7">
                                    <div className="h-6 w-2/3 rounded bg-[#EAF1EB]" />
                                    <div className="h-4 w-full rounded bg-[#EAF1EB]" />
                                    <div className="h-4 w-4/5 rounded bg-[#EAF1EB]" />
                                    <div className="h-12 rounded-xl bg-[#EAF1EB]" />
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {/* Error state */}
                {!isLoading && error && (
                    <div
                        role="alert"
                        className="mx-auto max-w-xl rounded-3xl border border-red-100 bg-red-50 p-8 text-center"
                    >
                        <p className="font-semibold text-red-700">
                            Unable to load services
                        </p>

                        <p className="mt-2 text-sm leading-6 text-red-600">
                            {error}
                        </p>

                        <button
                            type="button"
                            onClick={() => window.location.reload()}
                            className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#123B2A] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#16A36A]"
                        >
                            <RefreshCw size={16} />
                            Reload Page
                        </button>
                    </div>
                )}

                {/* Empty state */}
                {!isLoading && !error && categories.length === 0 && (
                    <div className="rounded-3xl border border-dashed border-[#D5E3D9] bg-[#F7F8F4] px-6 py-16 text-center">
                        <Recycle
                            size={42}
                            className="mx-auto text-[#16A36A]"
                        />

                        <h3 className="mt-5 text-xl font-bold text-[#123B2A]">
                            No Services Available Yet
                        </h3>

                        <p className="mt-3 text-sm text-[#718078]">
                            Our collection services will appear here when
                            they become available.
                        </p>
                    </div>
                )}

                {/* Dynamic category cards */}
                {!isLoading && !error && categories.length > 0 && (
                    <motion.div
                        initial="hidden"
                        whileInView="visible"
                        viewport={{ once: true, amount: 0.1 }}
                        className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3"
                    >
                        {categories.map((category, index) => (
                            <motion.article
                                key={category._id}
                                variants={cardVariants}
                                transition={{
                                    delay: shouldReduceMotion
                                        ? 0
                                        : (index % 3) * 0.12,
                                }}
                                whileHover={
                                    shouldReduceMotion
                                        ? undefined
                                        : { y: -9 }
                                }
                                className="group overflow-hidden rounded-[2rem] border border-[#E8EFE9] bg-[#F0F7F1] shadow-[0_12px_40px_-25px_rgba(18,59,42,0.2)] transition-shadow duration-500 hover:shadow-[0_25px_60px_-25px_rgba(18,59,42,0.28)]"
                            >
                                {/* Category image */}
                                <div className="relative h-64 overflow-hidden bg-[#EAF1EB]">
                                    <div
                                        role="img"
                                        aria-label={`${category.name} waste collection`}
                                        className="absolute inset-0 bg-cover bg-center transition-transform duration-700 ease-out group-hover:scale-110"
                                        style={{
                                            backgroundImage: `url("${category.image}")`,
                                        }}
                                    />

                                    <div className="absolute inset-0 bg-gradient-to-t from-[#102E21]/80 via-transparent to-black/10" />

                                    <div className="absolute left-5 top-5 inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/90 px-4 py-2 text-xs font-semibold text-[#167A4A] shadow-lg backdrop-blur-md">
                                        <Leaf size={13} />
                                        Collection Service
                                    </div>

                                    <h3 className="absolute bottom-6 left-6 right-6 text-3xl font-bold text-white">
                                        {category.name}
                                    </h3>
                                </div>

                                {/* Category details */}
                                <div className="p-7">
                                    <p className="min-h-[4.5rem] text-sm leading-7 text-[#718078]">
                                        {category.description}
                                    </p>

                                    <div className="mt-6">
                                        <p className="mb-3 text-xs font-bold uppercase tracking-[0.15em] text-[#123B2A]">
                                            Accepted Waste
                                        </p>

                                        <div className="flex flex-wrap gap-2">
                                            {category.acceptedWaste.map(
                                                (waste, wasteIndex) => (
                                                    <span
                                                        key={`${category._id}-${wasteIndex}`}
                                                        className="rounded-full bg-[#F0F7F1] px-3 py-2 text-xs font-medium text-[#47745A]"
                                                    >
                                                        {waste}
                                                    </span>
                                                )
                                            )}
                                        </div>
                                    </div>

                                    <div className="my-6 h-px bg-[#EAF0EB]" />

                                    <Link
                                        href="/login"
                                        className="group/button flex w-full items-center justify-between rounded-2xl bg-[#F0F7F1] px-5 py-4 text-sm font-bold text-[#123B2A] transition-all duration-300 hover:bg-[#123B2A] hover:text-white"
                                    >
                                        Request Pickup

                                        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-[#16A36A] transition-transform duration-300 group-hover/button:translate-x-1">
                                            <ArrowRight size={18} />
                                        </span>
                                    </Link>
                                </div>
                            </motion.article>
                        ))}
                    </motion.div>
                )}

                {/* Bottom CTA */}
                <div className="mt-16 text-center">
                    <p className="text-sm leading-7 text-[#718078]">
                        Not sure which category your waste belongs to?
                    </p>

                    <Link
                        href="/login"
                        className="mt-4 inline-flex items-center gap-2 font-bold text-[#167A4A] transition-colors hover:text-[#123B2A]"
                    >
                        Get Started with EcoCycle
                        <ArrowRight size={17} />
                    </Link>
                </div>
            </div>
        </section>
    );
}
