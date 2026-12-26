
import Link from "next/link";
import {
    Recycle,
    Leaf,
    Trash2,
    Droplets,
    ArrowUpRight,
    Sprout,
} from "lucide-react";

const awarenessTips = [
    {
        number: "01",
        title: "Separate Recyclable Waste",
        description:
            "Keep paper, plastic, glass, and metal separate from general waste to make recycling easier and more effective.",
        icon: Recycle,
        tag: "Recycle Smart",
    },
    {
        number: "02",
        title: "Choose Reusable Products",
        description:
            "Reduce single-use plastics by choosing reusable bags, bottles, containers, and everyday alternatives.",
        icon: Leaf,
        tag: "Reduce Waste",
    },
    {
        number: "03",
        title: "Dispose Waste Responsibly",
        description:
            "Use proper collection systems and designated disposal points instead of dumping waste in public spaces.",
        icon: Trash2,
        tag: "Dispose Right",
    },
    {
        number: "04",
        title: "Keep Hazardous Waste Separate",
        description:
            "Batteries, chemicals, and electronic waste need special handling. Never mix them with regular household waste.",
        icon: Droplets,
        tag: "Stay Safe",
    },
];

export default function RecyclingAwarenessSection() {
    return (
        <section className="relative overflow-hidden bg-[#F7F8F4] py-24 sm:py-28">
            {/* Decorative background elements */}
            <div className="pointer-events-none absolute -left-32 top-20 size-80 rounded-full bg-[#DDF3E5]/60 blur-3xl" />
            <div className="pointer-events-none absolute -right-32 bottom-10 size-96 rounded-full bg-[#DDF3E5]/50 blur-3xl" />

            <div className="relative mx-auto max-w-7xl px-5 sm:px-8">
                {/* Section heading */}
                <div className="mb-16 grid gap-8 lg:grid-cols-[1fr_0.7fr] lg:items-end">
                    <div>
                        <span className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#CDE7D5] bg-white/80 px-4 py-2 text-sm font-semibold text-[#128957] shadow-sm">
                            <Sprout size={16} />
                            RECYCLE FOR A BETTER TOMORROW
                        </span>

                        <h2 className="max-w-2xl text-4xl font-bold leading-tight tracking-tight text-[#123B2A] sm:text-5xl lg:text-6xl">
                            Small Actions,
                            <br />
                            <span className="text-[#16A36A]">
                                Greener Planet.
                            </span>
                        </h2>
                    </div>

                    <p className="max-w-xl text-base leading-8 text-[#64736A] lg:justify-self-end lg:text-lg">
                        A cleaner environment starts with the choices we make
                        every day. Build better waste habits and become part of
                        a more sustainable future.
                    </p>
                </div>

                {/* Awareness cards */}
                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                    {awarenessTips.map((tip) => {
                        const Icon = tip.icon;

                        return (
                            <article
                                key={tip.number}
                                className="group relative overflow-hidden rounded-3xl border border-[#E2EAE2] bg-white p-7 shadow-sm transition-all duration-500 hover:-translate-y-2 hover:border-[#B9DCC7] hover:shadow-xl hover:shadow-[#123B2A]/10"
                            >
                                <div className="absolute right-6 top-5 text-5xl font-bold tracking-tighter text-[#F0F5F0] transition-colors duration-300 group-hover:text-[#DDF3E5]">
                                    {tip.number}
                                </div>

                                <div className="relative flex size-16 items-center justify-center rounded-2xl bg-[#DDF3E5] transition-all duration-300 group-hover:bg-[#16A36A] group-hover:shadow-lg group-hover:shadow-[#16A36A]/20">
                                    <Icon
                                        size={29}
                                        strokeWidth={1.8}
                                        className="text-[#128957] transition-colors duration-300 group-hover:text-white"
                                    />
                                </div>

                                <span className="mt-8 inline-flex rounded-full bg-[#F0F7F1] px-3 py-1.5 text-xs font-semibold text-[#128957]">
                                    {tip.tag}
                                </span>

                                <h3 className="mt-4 text-xl font-bold leading-snug text-[#123B2A]">
                                    {tip.title}
                                </h3>

                                <p className="mt-3 text-sm leading-7 text-[#64736A]">
                                    {tip.description}
                                </p>

                                <div className="mt-7 h-1 w-10 rounded-full bg-[#B9DCC7] transition-all duration-300 group-hover:w-full group-hover:bg-[#16A36A]" />
                            </article>
                        );
                    })}
                </div>

                {/* Bottom CTA */}
                <div className="relative mt-16 overflow-hidden rounded-[2rem] bg-[#123B2A] px-7 py-12 sm:px-12 lg:px-16">
                    <div className="pointer-events-none absolute -right-10 -top-28 size-80 rounded-full border-[45px] border-white/[0.04]" />
                    <div className="pointer-events-none absolute -bottom-32 right-52 size-64 rounded-full bg-[#16A36A]/20 blur-3xl" />

                    <div className="relative flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
                        <div className="max-w-2xl">
                            <span className="inline-flex items-center gap-2 text-sm font-semibold tracking-wide text-[#8BE0B3]">
                                <Leaf size={17} />
                                MAKE EVERY ACTION COUNT
                            </span>

                            <h3 className="mt-4 text-3xl font-bold leading-tight text-white sm:text-4xl">
                                Be Part of the
                                <span className="text-[#70D6A1]">
                                    {" "}Green Movement.
                                </span>
                            </h3>

                            <p className="mt-4 max-w-xl leading-7 text-white/65">
                                Take the first step toward responsible waste
                                management. Together, we can make our
                                communities cleaner and greener.
                            </p>
                        </div>

                        <Link
                            href="/services"
                            className="group inline-flex shrink-0 items-center gap-3 rounded-full bg-[#16A36A] px-7 py-4 font-semibold text-white shadow-lg shadow-black/10 transition-all duration-300 hover:-translate-y-1 hover:bg-[#20B879] hover:shadow-xl"
                        >
                            Explore Services
                            <ArrowUpRight
                                size={19}
                                className="transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1"
                            />
                        </Link>
                    </div>
                </div>
            </div>
        </section>
    );
}
