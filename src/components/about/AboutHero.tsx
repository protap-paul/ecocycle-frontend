
"use client";

import Link from "next/link";
import { ArrowRight, Leaf, Recycle, Sprout } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";

export default function AboutHero() {
    const shouldReduceMotion = useReducedMotion();

    return (
        <section className="relative isolate overflow-hidden bg-[#F7F8F4]">
            <div className="absolute -left-32 top-20 -z-10 size-80 rounded-full bg-[#DDF3E5]/70 blur-3xl" />
            <div className="absolute -right-24 bottom-0 -z-10 size-96 rounded-full bg-[#DDF3E5]/60 blur-3xl" />

            <div className="mx-auto grid min-h-[620px] max-w-7xl items-center gap-14 px-5 pb-20 pt-32 sm:px-8 sm:pt-36 lg:grid-cols-2 lg:px-10 lg:pb-28 lg:pt-44">
                <motion.div
                    initial={shouldReduceMotion ? false : { opacity: 0, y: 24 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.7, ease: "easeOut" }}
                >
                    <span className="mb-6 inline-flex items-center gap-2 rounded-full border border-[#16A36A]/20 bg-white px-4 py-2 text-sm font-semibold text-[#128957] shadow-sm">
                        <Leaf size={16} />
                        About EcoCycle
                    </span>

                    <h1 className="max-w-xl text-4xl leading-[1.15] font-extrabold tracking-tight text-[#123B2A] sm:text-5xl lg:text-6xl">
                        Building a Cleaner Future,
                        <span className="mt-2 block text-[#16A36A]">
                            One Collection at a Time.
                        </span>
                    </h1>

                    <p className="mt-7 max-w-xl text-base leading-8 text-[#64746A] sm:text-lg">
                        EcoCycle is a smart waste collection and recycling platform
                        designed to make responsible waste management easier for
                        households and businesses. We connect customers, collection
                        operators, and platform administrators through one organized
                        digital experience.
                    </p>

                    <div className="mt-9 flex flex-wrap gap-4">
                        <Link
                            href="/services"
                            className="group inline-flex items-center gap-2 rounded-full bg-[#123B2A] px-7 py-3.5 text-sm font-semibold text-white shadow-lg shadow-[#123B2A]/15 transition-all duration-300 hover:-translate-y-1 hover:bg-[#1B6747]"
                        >
                            Explore Our Services
                            <ArrowRight
                                size={17}
                                className="transition-transform duration-300 group-hover:translate-x-1"
                            />
                        </Link>

                        <Link
                            href="/waste-categories"
                            className="inline-flex items-center gap-2 rounded-full border border-[#123B2A]/15 bg-white px-7 py-3.5 text-sm font-semibold text-[#123B2A] transition-all duration-300 hover:-translate-y-1 hover:border-[#16A36A] hover:text-[#16A36A]"
                        >
                            Explore Categories
                        </Link>
                    </div>
                </motion.div>

                <motion.div
                    initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.94 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.8, delay: 0.15 }}
                    className="relative mx-auto w-full max-w-lg"
                >
                    <div className="relative overflow-hidden rounded-[2.5rem] border border-white bg-white p-3 shadow-[0_30px_90px_-35px_rgba(18,59,42,0.3)]">
                        <div
                            className="relative min-h-[420px] overflow-hidden rounded-[2rem] bg-cover bg-center"
                            style={{
                                backgroundImage:
                                    "linear-gradient(180deg, rgba(18,59,42,0.02), rgba(18,59,42,0.25)), url('/images/hero-waste-management.jpeg')",
                            }}
                        >
                            <div className="absolute inset-x-5 bottom-5 rounded-2xl border border-white/40 bg-white/90 p-5 shadow-xl backdrop-blur-md">
                                <div className="flex items-center gap-3">
                                    <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-[#DDF3E5] text-[#128957]">
                                        <Recycle size={25} />
                                    </span>
                                    <div>
                                        <p className="font-bold text-[#123B2A]">
                                            Smarter Waste Management
                                        </p>
                                        <p className="mt-1 text-sm text-[#64746A]">
                                            Collect. Sort. Recycle. Repeat.
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <motion.div
                        animate={shouldReduceMotion ? undefined : { y: [0, -10, 0] }}
                        transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                        className="absolute -left-5 top-12 flex items-center gap-2 rounded-2xl border border-[#E8EFE9] bg-white px-4 py-3 shadow-xl sm:-left-10"
                    >
                        <span className="flex size-10 items-center justify-center rounded-xl bg-[#DDF3E5] text-[#16A36A]">
                            <Sprout size={21} />
                        </span>
                        <span className="text-sm font-bold text-[#123B2A]">
                            Greener Living
                        </span>
                    </motion.div>

                    <motion.div
                        animate={shouldReduceMotion ? undefined : { y: [0, 10, 0] }}
                        transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut" }}
                        className="absolute -right-3 bottom-28 rounded-2xl border border-[#E8EFE9] bg-white px-4 py-3 shadow-xl sm:-right-8"
                    >
                        <p className="text-xs font-medium text-[#64746A]">
                            Our Approach
                        </p>
                        <p className="mt-1 text-sm font-bold text-[#123B2A]">
                            Responsible Recycling
                        </p>
                    </motion.div>
                </motion.div>
            </div>
        </section>
    );
}
