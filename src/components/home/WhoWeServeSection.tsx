
import Link from "next/link";
import {
    House,
    Building2,
    Store,
    Users,
    ArrowUpRight,
    Leaf,
} from "lucide-react";

const audiences = [
    {
        number: "01",
        title: "Households",
        subtitle: "Cleaner Living Spaces",
        description:
            "Make your home cleaner and healthier with convenient waste collection and responsible recycling services.",
        icon: House,
        accent: "from-[#DDF3E5] to-[#EFF9F1]",
    },
    {
        number: "02",
        title: "Businesses & Offices",
        subtitle: "Smarter Workplace Waste",
        description:
            "Manage everyday commercial waste efficiently and build a more sustainable workplace environment.",
        icon: Building2,
        accent: "from-[#E0F0E8] to-[#F0F8F3]",
    },
    {
        number: "03",
        title: "Shops & Retailers",
        subtitle: "Responsible Retail",
        description:
            "Handle packaging, cardboard, plastic, and other retail waste through organized collection services.",
        icon: Store,
        accent: "from-[#E4F2E6] to-[#F4F8ED]",
    },
    {
        number: "04",
        title: "Communities",
        subtitle: "Together for a Greener Future",
        description:
            "Encourage responsible waste habits and help create cleaner, greener neighborhoods for everyone.",
        icon: Users,
        accent: "from-[#DDF1E8] to-[#EFF7F4]",
    },
];

export default function WhoWeServeSection() {
    return (
        <section className="relative overflow-hidden bg-white py-24 sm:py-28">
            {/* Background decoration */}
            <div className="pointer-events-none absolute -left-40 top-20 size-96 rounded-full bg-[#DDF3E5]/50 blur-3xl" />
            <div className="pointer-events-none absolute -right-40 bottom-0 size-96 rounded-full bg-[#EAF5EB]/70 blur-3xl" />

            <div className="relative mx-auto max-w-7xl px-5 sm:px-8">
                {/* Heading */}
                <div className="mb-16 grid gap-8 lg:grid-cols-2 lg:items-end">
                    <div>
                        <span className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#CDE7D5] bg-[#F7FBF7] px-4 py-2 text-sm font-semibold text-[#128957]">
                            <Leaf size={16} />
                            BUILT FOR EVERYONE
                        </span>

                        <h2 className="max-w-xl text-4xl font-bold leading-tight tracking-tight text-[#123B2A] sm:text-5xl lg:text-6xl">
                            Making Green Living
                            <span className="text-[#16A36A]">
                                {" "}Accessible to All.
                            </span>
                        </h2>
                    </div>

                    <div className="lg:justify-self-end">
                        <p className="max-w-xl text-base leading-8 text-[#64736A] sm:text-lg">
                            Whether you manage a home, run a business, or care
                            for an entire community, EcoCycle makes responsible
                            waste management simpler and more accessible.
                        </p>

                        <div className="mt-6 flex items-center gap-3 text-sm font-semibold text-[#128957]">
                            <span className="h-px w-10 bg-[#16A36A]" />
                            ONE PLATFORM, A GREENER COMMUNITY
                        </div>
                    </div>
                </div>

                {/* Audience cards */}
                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                    {audiences.map((audience) => {
                        const Icon = audience.icon;

                        return (
                            <article
                                key={audience.number}
                                className="group relative flex min-h-[350px] flex-col overflow-hidden rounded-[1.75rem] border border-[#E5ECE5] bg-[#FCFDFC] p-7 transition-all duration-500 hover:-translate-y-2 hover:border-[#B9DCC7] hover:bg-white hover:shadow-2xl hover:shadow-[#123B2A]/10"
                            >
                                {/* Number */}
                                <div className="flex items-center justify-between">
                                    <span className="text-sm font-bold tracking-widest text-[#A2B7A7]">
                                        {audience.number}
                                    </span>

                                    <ArrowUpRight
                                        size={20}
                                        className="text-[#A2B7A7] transition-all duration-300 group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-[#16A36A]"
                                    />
                                </div>

                                {/* Icon */}
                                <div
                                    className={`mt-9 flex size-[76px] items-center justify-center rounded-[1.5rem] bg-gradient-to-br ${audience.accent} shadow-sm transition-all duration-500 group-hover:scale-110 group-hover:rotate-3`}
                                >
                                    <Icon
                                        size={34}
                                        strokeWidth={1.7}
                                        className="text-[#128957]"
                                    />
                                </div>

                                {/* Content */}
                                <div className="mt-8">
                                    <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#16A36A]">
                                        {audience.subtitle}
                                    </p>

                                    <h3 className="mt-3 text-xl font-bold tracking-tight text-[#123B2A]">
                                        {audience.title}
                                    </h3>

                                    <p className="mt-3 text-sm leading-7 text-[#64736A]">
                                        {audience.description}
                                    </p>
                                </div>

                                {/* Bottom accent */}
                                <div className="mt-auto pt-7">
                                    <div className="h-1 w-10 rounded-full bg-[#CDE7D5] transition-all duration-500 group-hover:w-full group-hover:bg-[#16A36A]" />
                                </div>
                            </article>
                        );
                    })}
                </div>

                {/* Bottom CTA */}
                <div className="mt-14 flex flex-col items-center justify-between gap-6 rounded-3xl border border-[#DDEBE0] bg-[#F5F9F5] px-7 py-9 text-center sm:px-10 lg:flex-row lg:text-left">
                    <div>
                        <h3 className="text-2xl font-bold text-[#123B2A]">
                            A Cleaner Community Starts With You.
                        </h3>
                        <p className="mt-2 text-sm leading-7 text-[#64736A]">
                            Join EcoCycle and take a step toward responsible waste management.
                        </p>
                    </div>

                    <Link
                        href="/services"
                        className="group inline-flex shrink-0 items-center gap-2 rounded-full bg-[#123B2A] px-7 py-4 font-semibold text-white transition-all duration-300 hover:-translate-y-1 hover:bg-[#16A36A]"
                    >
                        Discover Our Services
                        <ArrowUpRight
                            size={18}
                            className="transition-transform group-hover:translate-x-1 group-hover:-translate-y-1"
                        />
                    </Link>
                </div>
            </div>
        </section>
    );
}
