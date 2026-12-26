
import {
    CalendarCheck,
    CircleDollarSign,
    Recycle,
    ClipboardCheck,
    ArrowUpRight,
} from "lucide-react";

const benefits = [
    {
        number: "01",
        title: "Convenient Pickup",
        description:
            "Schedule waste collection from your home with just a few clicks. Choose your preferred date and time without any hassle.",
        icon: CalendarCheck,
    },
    {
        number: "02",
        title: "Transparent Pricing",
        description:
            "Know your waste collection costs clearly. Our pricing is based on waste categories and actual collected weight.",
        icon: CircleDollarSign,
    },
    {
        number: "03",
        title: "Reliable Tracking",
        description:
            "Stay informed at every step. Track your pickup requests, collection progress, and payment status in one place.",
        icon: ClipboardCheck,
    },
    {
        number: "04",
        title: "Eco-Friendly Recycling",
        description:
            "Help reduce environmental waste through responsible sorting, collection, and recycling practices.",
        icon: Recycle,
    },
];

export default function WhyChooseUsSection() {
    return (
        <section className="relative isolate overflow-hidden bg-[#123B2A] py-24 sm:py-28">
            {/* Background Image */}
            <div
                className="absolute inset-0 bg-cover bg-center bg-no-repeat"
                style={{
                    backgroundImage: "url('/images/why-choose-us-bg.jpeg')",
                }}
            />

            {/* Dark Overlay */}
            <div className="absolute inset-0 backdrop-blur-[2px]" />

            <div className="relative mx-auto max-w-7xl px-5 sm:px-8 lg:px-8">
                {/* Section Heading */}
                <div className="mx-auto mb-14 max-w-3xl text-center">
                    <span className="mb-5 inline-block rounded-full border border-[#DDF3E5]/30 bg-[#DDF3E5]/10 px-5 py-2 text-sm font-semibold tracking-wider text-[#A7F3C5] backdrop-blur-md">
                        WHY ECOCYCLE
                    </span>

                    <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-5xl">
                        Why Choose{" "}
                        <span className="text-[#6EE7A8]">Us?</span>
                    </h2>

                    <p className="mx-auto mt-5 max-w-2xl text-base leading-8 text-white/80 sm:text-lg">
                        We make waste management easier, smarter, and more
                        sustainable. Discover how EcoCycle helps you make a
                        positive difference every day.
                    </p>
                </div>

                {/* Glassmorphism Cards */}
                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                    {benefits.map((benefit) => {
                        const Icon = benefit.icon;

                        return (
                            <article
                                key={benefit.number}
                                className="group rounded-2xl border border-white/20 bg-white/10 p-7 shadow-xl shadow-black/10 backdrop-blur-xl transition-all duration-500 hover:-translate-y-3 hover:border-[#6EE7A8] hover:bg-[#16A36A]/90 hover:shadow-2xl hover:shadow-[#16A36A]/20"
                            >
                                <div className="flex items-center justify-between">
                                    <div className="flex size-14 items-center justify-center rounded-2xl border border-white/20 bg-white/15 text-[#A7F3C5] transition-all duration-300 group-hover:border-white/30 group-hover:bg-white group-hover:text-[#128957]">
                                        <Icon size={27} strokeWidth={1.8} />
                                    </div>

                                    <span className="text-3xl font-bold text-white/30 transition-colors group-hover:text-white/60">
                                        {benefit.number}
                                    </span>
                                </div>

                                <h3 className="mt-8 text-xl font-bold text-white">
                                    {benefit.title}
                                </h3>

                                <p className="mt-4 min-h-28 text-sm leading-7 text-white/75 transition-colors group-hover:text-white">
                                    {benefit.description}
                                </p>

                                <div className="mt-5 flex items-center justify-end text-[#A7F3C5] transition-colors group-hover:text-white">
                                    <ArrowUpRight
                                        size={22}
                                        className="transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1"
                                    />
                                </div>
                            </article>
                        );
                    })}
                </div>
            </div>
        </section>
    );
}
