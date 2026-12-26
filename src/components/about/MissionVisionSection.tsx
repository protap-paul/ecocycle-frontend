
"use client";

import { motion, useReducedMotion } from "motion/react";
import { Eye, HeartHandshake, Leaf, Target } from "lucide-react";

const values = [
    {
        icon: Target,
        title: "Our Mission",
        description:
            "To make waste collection and recycling more accessible through an organized digital platform that connects customers, operators, and administrators.",
        color: "bg-[#DDF3E5] text-[#128957]",
    },
    {
        icon: Eye,
        title: "Our Vision",
        description:
            "To encourage responsible waste management, improve recycling practices, and support cleaner communities through smarter collection solutions.",
        color: "bg-[#E8F0FF] text-[#4775C7]",
    },
    {
        icon: HeartHandshake,
        title: "Our Commitment",
        description:
            "To provide a transparent and reliable experience where every collection request can be managed, tracked, and processed systematically.",
        color: "bg-[#FFF1DB] text-[#C17A22]",
    },
];

export default function MissionVisionSection() {
    const shouldReduceMotion = useReducedMotion();

    return (
        <section className="bg-white px-5 py-24 sm:px-8 lg:px-10">
            <div className="mx-auto max-w-7xl">
                <motion.div
                    initial={shouldReduceMotion ? false : { opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{ duration: 0.6 }}
                    className="mx-auto mb-16 max-w-2xl text-center"
                >
                    <span className="inline-flex items-center gap-2 rounded-full bg-[#DDF3E5] px-4 py-2 text-sm font-semibold text-[#128957]">
                        <Leaf size={16} />
                        What Drives Us
                    </span>

                    <h2 className="mt-5 text-3xl font-extrabold tracking-tight text-[#123B2A] sm:text-4xl">
                        Our Purpose, Vision & Commitment
                    </h2>

                    <p className="mt-5 text-base leading-8 text-[#64746A]">
                        EcoCycle brings people and waste management operations together
                        with a shared purpose: making responsible waste collection and
                        recycling easier to manage.
                    </p>
                </motion.div>

                <div className="grid gap-7 md:grid-cols-2 lg:grid-cols-3">
                    {values.map((item, index) => {
                        const Icon = item.icon;

                        return (
                            <motion.article
                                key={item.title}
                                initial={shouldReduceMotion ? false : { opacity: 0, y: 25 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true, amount: 0.2 }}
                                transition={{
                                    duration: 0.55,
                                    delay: shouldReduceMotion ? 0 : index * 0.12,
                                }}
                                whileHover={shouldReduceMotion ? undefined : { y: -7 }}
                                className="rounded-[2rem] border border-[#E8EFE9] bg-[#F0F7F1] p-8 shadow-[0_12px_40px_-30px_rgba(18,59,42,0.25)] transition-shadow duration-300 hover:shadow-[0_24px_55px_-30px_rgba(18,59,42,0.3)]"
                            >
                                <div
                                    className={`flex size-14 items-center justify-center rounded-2xl ${item.color}`}
                                >
                                    <Icon size={26} strokeWidth={1.8} />
                                </div>

                                <h3 className="mt-7 text-xl font-bold text-[#123B2A]">
                                    {item.title}
                                </h3>

                                <p className="mt-4 text-sm leading-7 text-[#64746A]">
                                    {item.description}
                                </p>
                            </motion.article>
                        );
                    })}
                </div>
            </div>
        </section>
    );
}
