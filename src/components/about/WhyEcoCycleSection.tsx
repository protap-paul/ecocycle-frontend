
"use client";

import { motion, useReducedMotion } from "motion/react";
import {
    CalendarCheck,
    ClipboardList,
    Leaf,
    MapPin,
    Recycle,
    ShieldCheck,
    Wallet,
} from "lucide-react";

const benefits = [
    {
        icon: CalendarCheck,
        title: "Convenient Pickup Requests",
        description:
            "Customers can submit waste collection requests and choose their preferred pickup date and time.",
    },
    {
        icon: Wallet,
        title: "Transparent Pricing",
        description:
            "Collection charges are calculated using category-based pricing and the actual collected waste weight.",
    },
    {
        icon: ClipboardList,
        title: "Organized Tracking",
        description:
            "Follow collection request progress through clearly defined statuses from approval to completion.",
    },
    {
        icon: ShieldCheck,
        title: "Reliable Operations",
        description:
            "Admin approval and operator assignment help keep collection activities organized and accountable.",
    },
    {
        icon: Recycle,
        title: "Responsible Recycling",
        description:
            "Collected waste can be recorded by recyclable and non-recyclable quantities for better processing management.",
    },
    {
        icon: MapPin,
        title: "Area-Based Service",
        description:
            "Collection requests can be managed according to supported service areas and customer locations.",
    },
];

export default function WhyEcoCycleSection() {
    const shouldReduceMotion = useReducedMotion();

    return (
        <section className="relative overflow-hidden bg-[#F7F8F4] px-5 py-24 sm:px-8 lg:px-10">
            <div className="absolute -right-32 top-0 size-80 rounded-full bg-[#DDF3E5]/60 blur-3xl" />

            <div className="relative mx-auto max-w-7xl">
                <motion.div
                    initial={shouldReduceMotion ? false : { opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{ duration: 0.6 }}
                    className="mx-auto mb-16 max-w-2xl text-center"
                >
                    <span className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-semibold text-[#128957] shadow-sm">
                        <Leaf size={16} />
                        The EcoCycle Difference
                    </span>

                    <h2 className="mt-5 text-3xl font-extrabold tracking-tight text-[#123B2A] sm:text-4xl">
                        Why Choose EcoCycle?
                    </h2>

                    <p className="mt-5 text-base leading-8 text-[#64746A]">
                        A structured approach to waste collection helps customers,
                        administrators, and operators manage the entire process with
                        greater clarity and convenience.
                    </p>
                </motion.div>

                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                    {benefits.map((benefit, index) => {
                        const Icon = benefit.icon;

                        return (
                            <motion.article
                                key={benefit.title}
                                initial={shouldReduceMotion ? false : { opacity: 0, y: 22 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true, amount: 0.15 }}
                                transition={{
                                    duration: 0.5,
                                    delay: shouldReduceMotion ? 0 : index * 0.08,
                                }}
                                whileHover={shouldReduceMotion ? undefined : { y: -6 }}
                                className="group rounded-[1.75rem] border border-[#E8EFE9] bg-white p-7 shadow-[0_12px_35px_-28px_rgba(18,59,42,0.3)] transition-all duration-300 hover:border-[#16A36A]/30 hover:shadow-[0_22px_45px_-25px_rgba(18,59,42,0.22)]"
                            >
                                <div className="flex size-12 items-center justify-center rounded-xl bg-[#DDF3E5] text-[#128957] transition-colors duration-300 group-hover:bg-[#123B2A] group-hover:text-white">
                                    <Icon size={23} strokeWidth={1.8} />
                                </div>

                                <h3 className="mt-6 text-lg font-bold text-[#123B2A]">
                                    {benefit.title}
                                </h3>

                                <p className="mt-3 text-sm leading-7 text-[#64746A]">
                                    {benefit.description}
                                </p>
                            </motion.article>
                        );
                    })}
                </div>
            </div>
        </section>
    );
}
