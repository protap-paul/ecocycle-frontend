
import Link from "next/link";
import {
    Recycle,
    Leaf,
    TreePine,
    Earth,
    ArrowUpRight,
    Sprout,
} from "lucide-react";

const impactAreas = [
    {
        number: "01",
        title: "Reduce Waste",
        description:
            "Encourage responsible waste disposal and reduce the amount of waste that ends up in the environment.",
        icon: Recycle,
    },
    {
        number: "02",
        title: "Support Recycling",
        description:
            "Help recyclable materials find a new purpose instead of becoming unnecessary environmental waste.",
        icon: Leaf,
    },
    {
        number: "03",
        title: "Protect Nature",
        description:
            "Promote cleaner surroundings and responsible habits that help protect our natural environment.",
        icon: TreePine,
    },
    {
        number: "04",
        title: "Build Greener Communities",
        description:
            "Bring households, businesses, and communities together for a more sustainable future.",
        icon: Earth,
    },
];

export default function EnvironmentalImpactSection() {
    return (
        <section className="relative overflow-hidden bg-[#123B2A] py-24 sm:py-28">
            {/* Background decorations */}
            <div className="pointer-events-none absolute -left-40 -top-40 size-[500px] rounded-full border border-white/[0.06]" />
            <div className="pointer-events-none absolute -left-24 -top-24 size-[340px] rounded-full border border-white/[0.06]" />
            <div className="pointer-events-none absolute -bottom-40 -right-32 size-[500px] rounded-full bg-[#16A36A]/15 blur-3xl" />

            <div className="relative mx-auto max-w-7xl px-5 sm:px-8">
                {/* Section heading */}
                <div className="grid gap-8 lg:grid-cols-[1fr_0.8fr] lg:items-end">
                    <div>
                        <span className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-4 py-2 text-sm font-semibold text-[#8BE0B3]">
                            <Sprout size={16} />
                            OUR ENVIRONMENTAL MISSION
                        </span>

                        <h2 className="max-w-2xl text-4xl font-bold leading-tight tracking-tight text-white sm:text-5xl lg:text-6xl">
                            A Better Planet
                            <br />
                            <span className="text-[#70D6A1]">
                                Starts With Us.
                            </span>
                        </h2>
                    </div>

                    <p className="max-w-xl text-base leading-8 text-white/65 lg:justify-self-end sm:text-lg">
                        Environmental change begins with everyday actions.
                        Through responsible waste collection and recycling,
                        we can work together toward cleaner surroundings and
                        a more sustainable future.
                    </p>
                </div>

                {/* Impact cards */}
                <div className="mt-16 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                    {impactAreas.map((area) => {
                        const Icon = area.icon;

                        return (
                            <article
                                key={area.number}
                                className="group relative overflow-hidden rounded-3xl border border-white/10 bg-white/[0.06] p-7 backdrop-blur-sm transition-all duration-500 hover:-translate-y-2 hover:border-[#70D6A1]/40 hover:bg-white/[0.10]"
                            >
                                <div className="flex items-center justify-between">
                                    <span className="text-sm font-bold tracking-widest text-white/35">
                                        {area.number}
                                    </span>

                                    <ArrowUpRight
                                        size={19}
                                        className="text-white/35 transition-all duration-300 group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-[#70D6A1]"
                                    />
                                </div>

                                <div className="mt-9 flex size-16 items-center justify-center rounded-2xl bg-[#16A36A]/20 transition-all duration-300 group-hover:bg-[#16A36A]">
                                    <Icon
                                        size={30}
                                        strokeWidth={1.8}
                                        className="text-[#70D6A1] transition-colors group-hover:text-white"
                                    />
                                </div>

                                <h3 className="mt-7 text-xl font-bold text-white">
                                    {area.title}
                                </h3>

                                <p className="mt-3 text-sm leading-7 text-white/55">
                                    {area.description}
                                </p>

                                <div className="mt-7 h-px w-full bg-white/10">
                                    <div className="h-px w-0 bg-[#70D6A1] transition-all duration-500 group-hover:w-full" />
                                </div>
                            </article>
                        );
                    })}
                </div>

                {/* Closing message */}
                <div className="mt-16 flex flex-col items-start justify-between gap-7 border-t border-white/15 pt-10 sm:flex-row sm:items-center">
                    <div className="max-w-xl">
                        <p className="text-2xl font-bold leading-snug text-white sm:text-3xl">
                            Together, Let&apos;s Make
                            <span className="text-[#70D6A1]">
                                {" "}Every Action Matter.
                            </span>
                        </p>

                        <p className="mt-3 text-sm leading-7 text-white/55">
                            Start making responsible choices for a cleaner
                            community and a greener tomorrow.
                        </p>
                    </div>

                    <Link
                        href="/services"
                        className="group inline-flex shrink-0 items-center gap-2 rounded-full bg-[#16A36A] px-7 py-4 font-semibold text-white transition-all duration-300 hover:-translate-y-1 hover:bg-[#20B879] hover:shadow-xl hover:shadow-black/20"
                    >
                        Make a Difference
                        <ArrowUpRight
                            size={19}
                            className="transition-transform group-hover:translate-x-1 group-hover:-translate-y-1"
                        />
                    </Link>
                </div>
            </div>
        </section>
    );
}
