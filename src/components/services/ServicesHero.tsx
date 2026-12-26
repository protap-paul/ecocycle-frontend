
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

export default function ServicesHero() {
    const shouldReduceMotion = useReducedMotion();

    const fadeUp = {
        hidden: { opacity: 0, y: shouldReduceMotion ? 0 : 30 },
        visible: {
            opacity: 1,
            y: 0,
            transition: {
                duration: shouldReduceMotion ? 0 : 0.7,
                ease: "easeOut" as const,
            },
        },
    };

    return (
        <section className="relative isolate overflow-hidden bg-[#F7F8F4]">
            {/* Decorative background */}
            <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
                <div className="absolute -right-32 -top-32 h-[28rem] w-[28rem] rounded-full bg-[#DDF3E5] opacity-70 blur-3xl" />
                <div className="absolute -bottom-40 -left-32 h-[25rem] w-[25rem] rounded-full bg-[#E6F1D9] opacity-70 blur-3xl" />

                <motion.div
                    animate={
                        shouldReduceMotion
                            ? undefined
                            : { y: [0, -18, 0], rotate: [0, 8, 0] }
                    }
                    transition={{
                        duration: 8,
                        repeat: Infinity,
                        ease: "easeInOut",
                    }}
                    className="absolute right-[12%] top-28 hidden h-24 w-24 rounded-[2rem] border border-emerald-200/70 bg-white/40 backdrop-blur-sm lg:block"
                />

                <motion.div
                    animate={
                        shouldReduceMotion
                            ? undefined
                            : { y: [0, 20, 0], rotate: [0, -10, 0] }
                    }
                    transition={{
                        duration: 7,
                        repeat: Infinity,
                        ease: "easeInOut",
                    }}
                    className="absolute bottom-20 left-[10%] hidden h-16 w-16 rounded-full border border-emerald-200/70 bg-white/40 backdrop-blur-sm lg:block"
                />
            </div>

            <div className="mx-auto grid min-h-[620px] max-w-7xl items-center gap-14 px-5 pt-32 pb-20 sm:px-8 sm:pt-36 lg:grid-cols-2 lg:px-10 lg:pt-44 lg:pb-28">
                {/* Left content */}
                <motion.div
                    initial="hidden"
                    animate="visible"
                    variants={fadeUp}
                    className="relative z-10 max-w-2xl"
                >
                    <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-white/80 px-4 py-2 text-sm font-semibold text-[#167A4A] shadow-sm">
                        <Sparkles size={15} />
                        Smarter Waste Management
                    </div>

                    <h1 className="text-5xl font-bold leading-[1.12] tracking-tight text-[#123B2A] sm:text-6xl lg:text-[4.5rem]">
                        Waste Less.
                        <br />
                        <span className="text-[#16A36A]">
                            Live Greener.
                        </span>
                    </h1>

                    <p className="mt-7 max-w-xl text-base leading-8 text-[#64736A] sm:text-lg">
                        Discover smarter waste collection and responsible
                        recycling services. We make it easier to manage
                        everyday waste and create a cleaner tomorrow.
                    </p>

                    <div className="mt-9 flex flex-wrap items-center gap-4">
                        <Link
                            href="/login"
                            className="group inline-flex items-center gap-3 rounded-full bg-[#123B2A] px-7 py-4 text-sm font-semibold text-white shadow-lg shadow-emerald-950/15 transition-all duration-300 hover:-translate-y-1 hover:bg-[#16A36A] hover:shadow-xl"
                        >
                            Request a Pickup
                            <ArrowRight
                                size={18}
                                className="transition-transform duration-300 group-hover:translate-x-1"
                            />
                        </Link>

                        <a
                            href="#available-services"
                            className="inline-flex items-center gap-2 rounded-full border border-[#D5E3D9] bg-white/70 px-7 py-4 text-sm font-semibold text-[#123B2A] transition-all duration-300 hover:-translate-y-1 hover:border-emerald-400 hover:bg-white"
                        >
                            Explore Services
                            <ArrowDown size={17} />
                        </a>
                    </div>

                    <div className="mt-12 flex items-center gap-3 text-sm text-[#718078]">
                        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#DDF3E5] text-[#167A4A]">
                            <Leaf size={18} />
                        </span>
                        <span>
                            Every responsible choice makes a difference.
                        </span>
                    </div>
                </motion.div>


                {/* Right visual */}
                <motion.div
                    initial={
                        shouldReduceMotion
                            ? { opacity: 0 }
                            : { opacity: 0, scale: 0.92, y: 25 }
                    }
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
                            src="/images/services-hero.jpeg"
                            alt="EcoCycle waste collection service with a collection operator and recycling truck"
                            fill
                            priority
                            sizes="(max-width: 768px) 100vw, 510px"
                            className="object-cover"
                        />

                        <div className="absolute inset-0 bg-gradient-to-t from-[#123B2A]/25 via-transparent to-transparent" />

                        <motion.div
                            animate={
                                shouldReduceMotion ? undefined : { y: [0, -12, 0] }
                            }
                            transition={{
                                duration: 4,
                                repeat: Infinity,
                                ease: "easeInOut",
                            }}
                            className="absolute left-4 top-5 flex items-center gap-3 rounded-2xl border border-white/80 bg-white/90 px-4 py-3 shadow-lg backdrop-blur-xl sm:left-6 sm:top-7"
                        >
                            <span className="flex size-10 items-center justify-center rounded-xl bg-[#DDF3E5] text-[#16A36A]">
                                <Leaf size={21} />
                            </span>
                            <div>
                                <p className="text-xs font-medium text-[#829087]">
                                    Choose Better
                                </p>
                                <p className="text-sm font-bold text-[#123B2A]">
                                    Go Green
                                </p>
                            </div>
                        </motion.div>

                        <motion.div
                            animate={
                                shouldReduceMotion ? undefined : { y: [0, 12, 0] }
                            }
                            transition={{
                                duration: 4.5,
                                repeat: Infinity,
                                ease: "easeInOut",
                            }}
                            className="absolute bottom-5 right-4 flex items-center gap-3 rounded-2xl border border-white/80 bg-white/90 px-4 py-3 shadow-lg backdrop-blur-xl sm:bottom-7 sm:right-6"
                        >
                            <span className="flex size-10 items-center justify-center rounded-xl bg-[#EAF1D9] text-[#658C38]">
                                <Recycle size={21} />
                            </span>
                            <div>
                                <p className="text-xs font-medium text-[#829087]">
                                    Convenient Pickup
                                </p>
                                <p className="text-sm font-bold text-[#123B2A]">
                                    Recycle More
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
