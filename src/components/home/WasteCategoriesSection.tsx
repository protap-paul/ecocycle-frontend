
"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, RefreshCw, Recycle } from "lucide-react";
import type {
    CategoriesResponse,
    WasteCategory,
} from "@/types/waste-category";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

export default function WasteCategoriesSection() {
    const [categories, setCategories] = useState<WasteCategory[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [retryCount, setRetryCount] = useState(0);

    useEffect(() => {
        let isActive = true;

        const fetchCategories = async () => {
            try {
                const response = await fetch(`${API_URL}/api/categories`);

                if (!response.ok) {
                    throw new Error("Unable to load waste categories.");
                }

                const result: CategoriesResponse = await response.json();

                if (!result.success || !Array.isArray(result.data)) {
                    throw new Error("Invalid categories response.");
                }

                if (isActive) {
                    setCategories(result.data);
                    setError(null);
                }
            } catch (err) {
                if (isActive) {
                    setError(
                        err instanceof Error
                            ? err.message
                            : "Something went wrong. Please try again.",
                    );
                }
            } finally {
                if (isActive) {
                    setLoading(false);
                }
            }
        };

        void fetchCategories();

        return () => {
            isActive = false;
        };
    }, [retryCount]);

    const handleRetry = () => {
        setLoading(true);
        setError(null);
        setRetryCount((count) => count + 1);
    };

    return (
        <section className="relative overflow-hidden bg-[#F7F8F4] py-24 sm:py-28">
            {/* Decorative Background */}
            <div
                aria-hidden="true"
                className="pointer-events-none absolute -left-40 top-20 h-80 w-80 rounded-full bg-[#DDF3E5]/60 blur-3xl"
            />
            <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-40 bottom-10 h-96 w-96 rounded-full bg-[#DDF3E5]/50 blur-3xl"
            />

            <div className="relative mx-auto max-w-7xl px-5 sm:px-8">
                {/* Section Heading */}
                <div className="mx-auto mb-16 max-w-3xl text-center">
                    <span className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#BCE8CD] bg-white/80 px-5 py-2 text-xs font-bold tracking-[0.16em] text-[#128957] shadow-sm">
                        <Recycle size={15} />
                        WHAT WE COLLECT
                    </span>

                    <h2 className="text-3xl font-bold leading-tight tracking-tight text-[#123B2A] sm:text-4xl lg:text-5xl">
                        Give Waste a{" "}
                        <span className="text-[#16A36A]">Second Life.</span>
                    </h2>

                    <p className="mx-auto mt-5 max-w-2xl text-base leading-8 text-[#64736A] sm:text-lg">
                        Discover the materials we collect and recycle.
                        Together, we can transform everyday waste into
                        valuable resources for a greener tomorrow.
                    </p>

                    <div className="mx-auto mt-7 h-1 w-16 rounded-full bg-[#16A36A]" />
                </div>

                {/* Loading State */}
                {loading && (
                    <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
                        {Array.from({ length: 3 }).map((_, index) => (
                            <div
                                key={index}
                                className="animate-pulse overflow-hidden rounded-[1.75rem] border border-[#E7ECE7] bg-white"
                            >
                                <div className="h-64 bg-[#E5ECE6]" />
                                <div className="space-y-4 p-7">
                                    <div className="h-6 w-2/3 rounded-lg bg-[#E5ECE6]" />
                                    <div className="h-4 w-full rounded bg-[#E5ECE6]" />
                                    <div className="h-4 w-4/5 rounded bg-[#E5ECE6]" />
                                    <div className="mt-6 h-10 w-32 rounded-lg bg-[#E5ECE6]" />
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {/* Error State */}
                {!loading && error && (
                    <div className="rounded-[1.75rem] border border-red-100 bg-white px-6 py-14 text-center shadow-sm">
                        <p className="text-[#202B25]">{error}</p>

                        <button
                            onClick={handleRetry}
                            className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#16A36A] px-6 py-3 font-semibold text-white transition-colors hover:bg-[#128957]"
                        >
                            <RefreshCw size={17} />
                            Try Again
                        </button>
                    </div>
                )}

                {/* Empty State */}
                {!loading && !error && categories.length === 0 && (
                    <div className="rounded-[1.75rem] border border-[#E7ECE7] bg-white px-6 py-14 text-center shadow-sm">
                        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#DDF3E5] text-[#16A36A]">
                            <Recycle size={30} />
                        </div>

                        <h3 className="mt-5 text-xl font-bold text-[#123B2A]">
                            No Categories Available
                        </h3>

                        <p className="mt-2 text-[#64736A]">
                            Waste categories will appear here when they
                            become available.
                        </p>
                    </div>
                )}

                {/* Premium Category Cards */}
                {!loading && !error && categories.length > 0 && (
                    <div className="grid items-stretch gap-7 sm:grid-cols-2 lg:grid-cols-3">
                        {categories.map((category) => (
                            <article
                                key={category._id}
                                className="group flex h-full flex-col overflow-hidden rounded-[1.75rem] border border-[#E6ECE6] bg-white shadow-[0_8px_30px_rgba(18,59,42,0.05)] transition-all duration-500 hover:-translate-y-2 hover:border-[#BCE8CD] hover:shadow-[0_24px_55px_rgba(18,59,42,0.13)]"
                            >
                                {/* Image */}
                                <div className="relative h-64 shrink-0 overflow-hidden bg-[#DDF3E5]">
                                    <Image
                                        src={category.image}
                                        alt={`${category.name} waste collection`}
                                        fill
                                        unoptimized
                                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                                        className="object-cover transition-transform duration-700 ease-out group-hover:scale-110"
                                    />

                                    {/* Image Overlay */}
                                    <div className="absolute inset-0 bg-gradient-to-t from-[#102E21]/80 via-[#102E21]/10 to-transparent" />

                                    {/* Category Badge */}
                                    <div className="absolute left-5 top-5">
                                        <span className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/90 px-4 py-2 text-xs font-bold tracking-wide text-[#123B2A] shadow-lg backdrop-blur-md">
                                            <span className="h-2 w-2 rounded-full bg-[#16A36A]" />
                                            Collection Category
                                        </span>
                                    </div>

                                    {/* Category Name */}
                                    <div className="absolute bottom-0 left-0 right-0 p-6">
                                        <h3 className="text-2xl font-bold tracking-tight text-white drop-shadow-md">
                                            {category.name}
                                        </h3>
                                        <div className="mt-2 h-1 w-10 rounded-full bg-[#65D99A] transition-all duration-300 group-hover:w-16" />
                                    </div>
                                </div>

                                {/* Card Content */}
                                <div className="flex flex-1 flex-col p-7">
                                    <p className="min-h-[5.25rem] text-sm leading-7 text-[#64736A]">
                                        {category.description}
                                    </p>

                                    {/* Card Footer */}
                                    <div className="mt-6 border-t border-[#EDF1ED] pt-5">
                                        <Link
                                            href="/waste-categories"
                                            className="group/link inline-flex w-full items-center justify-between gap-3 rounded-xl bg-[#F1F8F3] px-5 py-3.5 text-sm font-bold text-[#128957] transition-all duration-300 hover:bg-[#16A36A] hover:text-white"
                                        >
                                            <span>Explore Category</span>

                                            <ArrowRight
                                                size={19}
                                                className="transition-transform duration-300 group-hover/link:translate-x-1.5"
                                            />
                                        </Link>
                                    </div>
                                </div>
                            </article>
                        ))}
                    </div>
                )}

                {/* View All Categories */}
                {!loading && !error && categories.length > 0 && (
                    <div className="mt-16 flex flex-col items-center">
                        <p className="mb-5 text-sm text-[#64736A]">
                            Looking for more recyclable materials?
                        </p>

                        <Link
                            href="/waste-categories"
                            className="group inline-flex items-center gap-3 rounded-full bg-[#123B2A] px-8 py-4 text-sm font-bold text-white shadow-lg shadow-[#123B2A]/15 transition-all duration-300 hover:-translate-y-1 hover:bg-[#16A36A] hover:shadow-xl"
                        >
                            View All Categories
                            <ArrowRight
                                size={18}
                                className="transition-transform duration-300 group-hover:translate-x-1"
                            />
                        </Link>
                    </div>
                )}
            </div>
        </section>
    );
}
