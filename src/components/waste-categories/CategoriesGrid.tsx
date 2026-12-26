
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
    ArrowRight,
    Check,
    Leaf,
    RefreshCw,
    X,
} from "lucide-react";
import { motion, useReducedMotion } from "motion/react";

import type {
    CategoriesResponse,
    WasteCategory,
} from "@/types/waste-category";

export default function CategoriesGrid() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const categoryParam = searchParams.get("category");

    const [categories, setCategories] = useState<WasteCategory[]>([]);
    const [manualCategory, setManualCategory] =
        useState<WasteCategory | null>(null);
    const [dismissedParam, setDismissedParam] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const shouldReduceMotion = useReducedMotion();

    // Deep links from the footer (?category=...) open the matching active category.
    const paramCategory = useMemo(() => {
        if (
            !categoryParam ||
            isLoading ||
            dismissedParam === categoryParam ||
            categories.length === 0
        ) {
            return null;
        }

        const requestedName = categoryParam.trim().toLowerCase();

        return (
            categories.find(
                (category) =>
                    category.name.trim().toLowerCase() === requestedName
            ) ?? null
        );
    }, [categoryParam, categories, dismissedParam, isLoading]);

    const selectedCategory = manualCategory ?? paramCategory;

    const closeDetails = useCallback(() => {
        setManualCategory(null);

        if (categoryParam) {
            setDismissedParam(categoryParam);
            router.replace("/waste-categories", { scroll: false });
        }
    }, [categoryParam, router]);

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
                    { signal: controller.signal }
                );

                if (!response.ok) {
                    throw new Error("Failed to load waste categories.");
                }

                const result: CategoriesResponse = await response.json();

                if (!result.success || !Array.isArray(result.data)) {
                    throw new Error("Invalid category response.");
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

    useEffect(() => {
        if (!selectedCategory) return;

        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === "Escape") {
                closeDetails();
            }
        };

        window.addEventListener("keydown", handleKeyDown);
        document.body.style.overflow = "hidden";

        return () => {
            window.removeEventListener("keydown", handleKeyDown);
            document.body.style.overflow = "";
        };
    }, [selectedCategory, closeDetails]);

    const cardVariants = {
        hidden: {
            opacity: 0,
            y: shouldReduceMotion ? 0 : 30,
        },
        visible: {
            opacity: 1,
            y: 0,
            transition: {
                duration: shouldReduceMotion ? 0 : 0.6,
                ease: "easeOut" as const,
            },
        },
    };

    return (
        <section
            id="category-collection"
            className="relative overflow-hidden bg-white px-5 py-24 sm:px-8 lg:px-10 lg:py-32"
        >
            <div className="pointer-events-none absolute -right-40 top-20 size-96 rounded-full bg-[#DDF3E5]/40 blur-3xl" />

            <div className="relative mx-auto max-w-7xl">
                {/* Heading */}
                <motion.div
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true, amount: 0.3 }}
                    variants={cardVariants}
                    className="mb-16 text-center"
                >
                    <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-emerald-100 bg-[#F1F8F2] px-4 py-2 text-sm font-semibold text-[#167A4A]">
                        <Leaf size={15} />
                        Discover What We Collect
                    </div>

                    <h2 className="text-4xl font-bold tracking-tight text-[#123B2A] sm:text-5xl lg:text-6xl">
                        Explore Our
                        <span className="block text-[#16A36A]">
                            Waste Categories.
                        </span>
                    </h2>

                    <p className="mx-auto mt-6 max-w-2xl text-base leading-8 text-[#718078] sm:text-lg">
                        Find the right collection category for your waste.
                        Every category is managed through our platform
                        to make responsible collection easier.
                    </p>
                </motion.div>

                {/* Loading */}
                {isLoading && (
                    <div
                        className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3"
                        aria-busy="true"
                        aria-label="Loading waste categories"
                    >
                        {Array.from({ length: 6 }).map((_, index) => (
                            <div
                                key={index}
                                className="animate-pulse overflow-hidden rounded-[2rem] border border-[#E8EFE9]"
                            >
                                <div className="h-64 bg-[#EAF1EB]" />
                                <div className="space-y-4 p-7">
                                    <div className="h-6 w-2/3 rounded bg-[#EAF1EB]" />
                                    <div className="h-4 rounded bg-[#EAF1EB]" />
                                    <div className="h-12 rounded-xl bg-[#EAF1EB]" />
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {/* Error */}
                {!isLoading && error && (
                    <div
                        role="alert"
                        className="mx-auto max-w-xl rounded-3xl border border-red-100 bg-red-50 p-8 text-center"
                    >
                        <p className="font-semibold text-red-700">
                            Unable to load categories
                        </p>
                        <p className="mt-2 text-sm text-red-600">
                            {error}
                        </p>
                        <button
                            type="button"
                            onClick={() => window.location.reload()}
                            className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#123B2A] px-6 py-3 text-sm font-semibold text-white hover:bg-[#16A36A]"
                        >
                            <RefreshCw size={16} />
                            Try Again
                        </button>
                    </div>
                )}

                {/* Empty */}
                {!isLoading && !error && categories.length === 0 && (
                    <div className="rounded-3xl border border-dashed border-[#D5E3D9] bg-[#F7F8F4] px-6 py-16 text-center">
                        <Leaf size={42} className="mx-auto text-[#16A36A]" />
                        <h3 className="mt-5 text-xl font-bold text-[#123B2A]">
                            No Categories Available
                        </h3>
                        <p className="mt-3 text-sm text-[#718078]">
                            There are currently no active waste categories
                            available for collection.
                        </p>
                    </div>
                )}

                {/* Category cards */}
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
                                        : (index % 3) * 0.1,
                                }}
                                whileHover={
                                    shouldReduceMotion
                                        ? undefined
                                        : { y: -8 }
                                }
                                className="group overflow-hidden rounded-[2rem] border border-[#E8EFE9] bg-white shadow-[0_12px_40px_-25px_rgba(18,59,42,0.2)] transition-shadow duration-500 hover:shadow-[0_25px_60px_-25px_rgba(18,59,42,0.25)]"
                            >
                                <div className="relative h-64 overflow-hidden bg-[#EAF1EB]">
                                    <div
                                        role="img"
                                        aria-label={`${category.name} waste`}
                                        className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-110"
                                        style={{
                                            backgroundImage: `url("${category.image}")`,
                                        }}
                                    />

                                    <div className="absolute inset-0 bg-gradient-to-t from-[#102E21]/80 via-transparent to-black/10" />

                                    <span className="absolute left-5 top-5 rounded-full border border-white/30 bg-white/90 px-4 py-2 text-xs font-semibold text-[#167A4A] backdrop-blur-md">
                                        <span className="inline-flex items-center gap-2">
                                            <Leaf size={13} />
                                            Active Collection
                                        </span>
                                    </span>

                                    <h3 className="absolute bottom-6 left-6 text-3xl font-bold text-white">
                                        {category.name}
                                    </h3>
                                </div>

                                <div className="p-7">
                                    <p className="min-h-[4.5rem] text-sm leading-7 text-[#718078]">
                                        {category.description}
                                    </p>

                                    <div className="mt-5">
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

                                    <div className="flex items-center justify-between gap-3">
                                        <div>
                                            <p className="text-xs text-[#829087]">
                                                Collection Price
                                            </p>
                                            <p className="mt-1 text-xl font-bold text-[#123B2A]">
                                                {typeof category.pricePerKg === "number" &&
                                                    Number.isFinite(category.pricePerKg)
                                                    ? `৳${category.pricePerKg.toLocaleString("en-BD")}`
                                                    : "Not available"}
                                                <span className="ml-1 text-xs font-medium text-[#829087]">
                                                    / kg
                                                </span>
                                            </p>
                                        </div>

                                        <button
                                            type="button"
                                            onClick={() =>
                                                setManualCategory(category)
                                            }
                                            className="group/button inline-flex items-center gap-2 rounded-full bg-[#123B2A] px-4 py-3 text-xs font-bold text-white transition-all hover:bg-[#16A36A]"
                                        >
                                            Details
                                            <ArrowRight
                                                size={15}
                                                className="transition-transform group-hover/button:translate-x-1"
                                            />
                                        </button>
                                    </div>
                                </div>
                            </motion.article>
                        ))}
                    </motion.div>
                )}
            </div>

            {/* Category details modal */}
            {selectedCategory && (
                <div
                    className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-[#0B2118]/70 p-4 backdrop-blur-sm"
                    onMouseDown={(event) => {
                        if (event.target === event.currentTarget) {
                            closeDetails();
                        }
                    }}
                >
                    <motion.div
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="category-modal-title"
                        initial={
                            shouldReduceMotion
                                ? { opacity: 0 }
                                : { opacity: 0, y: 25, scale: 0.96 }
                        }
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        transition={{ duration: shouldReduceMotion ? 0 : 0.25 }}
                        className="relative my-auto w-full max-w-2xl overflow-hidden rounded-[2rem] bg-white shadow-2xl"
                    >
                        <div className="relative h-64 bg-[#EAF1EB]">
                            <div
                                role="img"
                                aria-label={`${selectedCategory.name} waste`}
                                className="absolute inset-0 bg-cover bg-center"
                                style={{
                                    backgroundImage: `url("${selectedCategory.image}")`,
                                }}
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-[#102E21]/85 to-transparent" />

                            <button
                                type="button"
                                onClick={closeDetails}
                                aria-label="Close category details"
                                className="absolute right-5 top-5 flex size-10 items-center justify-center rounded-full bg-white/90 text-[#123B2A] backdrop-blur transition hover:bg-white"
                            >
                                <X size={20} />
                            </button>

                            <h2
                                id="category-modal-title"
                                className="absolute bottom-6 left-7 text-3xl font-bold text-white"
                            >
                                {selectedCategory.name}
                            </h2>
                        </div>

                        <div className="p-7 sm:p-9">
                            <p className="text-sm leading-7 text-[#718078]">
                                {selectedCategory.description}
                            </p>

                            <h3 className="mt-7 font-bold text-[#123B2A]">
                                Accepted Waste Materials
                            </h3>

                            <div className="mt-4 grid gap-3 sm:grid-cols-2">
                                {selectedCategory.acceptedWaste.map(
                                    (waste, index) => (
                                        <div
                                            key={`${selectedCategory._id}-detail-${index}`}
                                            className="flex items-center gap-3 rounded-xl bg-[#F1F8F2] px-4 py-3 text-sm font-medium text-[#47745A]"
                                        >
                                            <Check
                                                size={17}
                                                className="shrink-0 text-[#16A36A]"
                                            />
                                            {waste}
                                        </div>
                                    )
                                )}
                            </div>

                            <div className="mt-7 rounded-2xl bg-[#F7F8F4] p-5">
                                <p className="text-xs font-semibold uppercase tracking-wider text-[#829087]">
                                    Collection Price
                                </p>
                                <p className="mt-2 text-2xl font-bold text-[#123B2A]">
                                    {typeof selectedCategory.pricePerKg === "number" &&
                                        Number.isFinite(selectedCategory.pricePerKg)
                                        ? `৳${selectedCategory.pricePerKg.toLocaleString("en-BD")}`
                                        : "Not available"}
                                    <span className="ml-1 text-sm font-medium text-[#829087]">
                                        / kg
                                    </span>
                                </p>
                            </div>

                            <a
                                href="/login"
                                className="mt-7 flex w-full items-center justify-center gap-2 rounded-full bg-[#123B2A] px-6 py-4 text-sm font-bold text-white transition hover:bg-[#16A36A]"
                            >
                                Request This Collection
                                <ArrowRight size={17} />
                            </a>
                        </div>
                    </motion.div>
                </div>
            )}
        </section>
    );
}
