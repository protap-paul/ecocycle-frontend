
"use client";

import Link from "next/link";
import {
    ArrowDown,
    ArrowRight,
    Leaf,
    Recycle,
    Sparkles,
} from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import Image from "next/image";

export default function CategoriesHero() {
    const shouldReduceMotion = useReducedMotion();

    return (
        <section className="relative isolate overflow-hidden bg-[#F7F8F4]">
            <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
                <div className="absolute -right-32 -top-32 h-96 w-96 rounded-full bg-[#DDF3E5]/80 blur-3xl" />
                <div className="absolute -bottom-32 -left-32 h-96 w-96 rounded-full bg-[#EAF1D9]/80 blur-3xl" />
            </div>

            <div className="mx-auto grid min-h-[580px] max-w-7xl items-center gap-12 px-5 pb-20 pt-32 sm:px-8 sm:pt-36 lg:grid-cols-2 lg:px-10 lg:pb-24 lg:pt-44">
                <motion.div
                    initial={{ opacity: 0, y: shouldReduceMotion ? 0 : 25 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                        duration: shouldReduceMotion ? 0 : 0.7,
                        ease: "easeOut",
                    }}
                >
                    <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-white/80 px-4 py-2 text-sm font-semibold text-[#167A4A] shadow-sm">
                        <Sparkles size={15} />
                        Explore Our Waste Categories
                    </div>

                    <h1 className="text-5xl font-bold leading-[1.12] tracking-tight text-[#123B2A] sm:text-6xl lg:text-[4.4rem]">
                        Every Category.
                        <span className="mt-2 block text-[#16A36A]">
                            A Greener Future.
                        </span>
                    </h1>

                    <p className="mt-7 max-w-xl text-base leading-8 text-[#64736A] sm:text-lg">
                        Discover the waste materials we collect and learn
                        how responsible sorting can give everyday waste
                        a new purpose.
                    </p>

                    <div className="mt-9 flex flex-wrap gap-4">
                        <Link
                            href="/login"
                            className="group inline-flex items-center gap-3 rounded-full bg-[#123B2A] px-7 py-4 text-sm font-semibold text-white shadow-lg shadow-emerald-950/15 transition-all duration-300 hover:-translate-y-1 hover:bg-[#16A36A]"
                        >
                            Request a Pickup
                            <ArrowRight
                                size={18}
                                className="transition-transform group-hover:translate-x-1"
                            />
                        </Link>

                        <a
                            href="#category-collection"
                            className="inline-flex items-center gap-2 rounded-full border border-[#D5E3D9] bg-white/80 px-7 py-4 text-sm font-semibold text-[#123B2A] transition-all duration-300 hover:-translate-y-1 hover:border-emerald-400"
                        >
                            Explore Categories
                            <ArrowDown size={17} />
                        </a>
                    </div>

                    <div className="mt-12 flex items-center gap-3 text-sm text-[#718078]">
                        <span className="flex size-10 items-center justify-center rounded-full bg-[#DDF3E5] text-[#167A4A]">
                            <Leaf size={19} />
                        </span>
                        Sort responsibly. Recycle sustainably.
                    </div>
                </motion.div>

                {/* Right visual */}
                <motion.div
                    initial={{
                        opacity: 0,
                        scale: shouldReduceMotion ? 1 : 0.92,
                        y: shouldReduceMotion ? 0 : 25,
                    }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    transition={{
                        duration: shouldReduceMotion ? 0 : 0.9,
                        delay: shouldReduceMotion ? 0 : 0.2,
                        ease: "easeOut",
                    }}
                    className="relative mx-auto w-full max-w-[510px]"
                >
                    <div className="relative aspect-square overflow-hidden rounded-[3rem] border border-white/80 bg-[#DDF3E5] shadow-[0_30px_80px_-30px_rgba(18,59,42,0.25)]">
                        <Image
                            src="/images/categories-hero.jpeg"
                            alt="Different recyclable waste materials including plastic, paper, glass, metal and organic waste"
                            fill
                            priority
                            sizes="(max-width: 768px) 100vw, 510px"
                            className="object-cover"
                        />

                        <div className="absolute inset-0 bg-gradient-to-t from-[#123B2A]/25 via-transparent to-transparent" />

                        <motion.div
                            animate={
                                shouldReduceMotion
                                    ? undefined
                                    : { y: [0, -12, 0] }
                            }
                            transition={{
                                duration: 4,
                                repeat: Infinity,
                                ease: "easeInOut",
                            }}
                            className="absolute left-5 top-[16%] flex items-center gap-3 rounded-2xl border border-white/80 bg-white/90 px-4 py-3 shadow-lg backdrop-blur-xl sm:left-7"
                        >
                            <span className="flex size-10 items-center justify-center rounded-xl bg-[#DDF3E5] text-[#16A36A]">
                                <Leaf size={21} />
                            </span>

                            <div>
                                <p className="text-xs text-[#829087]">
                                    Make Better Choices
                                </p>
                                <p className="text-sm font-bold text-[#123B2A]">
                                    Sort Your Waste
                                </p>
                            </div>
                        </motion.div>

                        <motion.div
                            animate={
                                shouldReduceMotion
                                    ? undefined
                                    : { y: [0, 12, 0] }
                            }
                            transition={{
                                duration: 4.5,
                                repeat: Infinity,
                                ease: "easeInOut",
                            }}
                            className="absolute bottom-[15%] right-4 flex items-center gap-3 rounded-2xl border border-white/80 bg-white/90 px-4 py-3 shadow-lg backdrop-blur-xl sm:right-7"
                        >
                            <span className="flex size-10 items-center justify-center rounded-xl bg-[#EAF1D9] text-[#658C38]">
                                <Recycle size={21} />
                            </span>

                            <div>
                                <p className="text-xs text-[#829087]">
                                    Give Waste
                                </p>
                                <p className="text-sm font-bold text-[#123B2A]">
                                    A New Purpose
                                </p>
                            </div>
                        </motion.div>
                    </div>

                    <div className="absolute -bottom-5 left-1/2 -z-10 h-16 w-[85%] -translate-x-1/2 rounded-full bg-[#123B2A]/10 blur-2xl" />
                </motion.div>
            </div>
        </section>
    );
}
