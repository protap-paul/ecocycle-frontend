
import Link from "next/link";
import {
    ClipboardList,
    ShieldCheck,
    Truck,
    CreditCard,
    Recycle,
    ArrowRight,
    Leaf,
} from "lucide-react";

const steps = [
    {
        number: "01",
        title: "Submit a Request",
        description:
            "Choose your waste categories, provide estimated quantities, and submit your preferred pickup address and schedule.",
        icon: ClipboardList,
        label: "Customer",
    },
    {
        number: "02",
        title: "Admin Approval",
        description:
            "The Admin reviews your request, approves it, and assigns an available Operator for collection.",
        icon: ShieldCheck,
        label: "Admin",
    },
    {
        number: "03",
        title: "Waste Collection",
        description:
            "The assigned Operator schedules the pickup, collects your waste, and records the actual quantities.",
        icon: Truck,
        label: "Operator",
    },
    {
        number: "04",
        title: "Pay Collection Fee",
        description:
            "After collection, the final fee is calculated from the actual collected weight. Complete your payment securely.",
        icon: CreditCard,
        label: "Customer",
    },
    {
        number: "05",
        title: "Sort & Recycle",
        description:
            "The Operator records recyclable and non-recyclable quantities and completes the recycling process.",
        icon: Recycle,
        label: "Recycling",
    },
];

export default function HowItWorksSection() {
    return (
        <section className="relative overflow-hidden bg-[#F7F8F4] py-24 sm:py-28">
            {/* Background decorations */}
            <div className="pointer-events-none absolute -left-32 top-20 size-80 rounded-full bg-[#DDF3E5]/60 blur-3xl" />
            <div className="pointer-events-none absolute -right-32 bottom-10 size-96 rounded-full bg-[#DDF3E5]/50 blur-3xl" />

            <div className="relative mx-auto max-w-7xl px-5 sm:px-8">
                {/* Section Heading */}
                <div className="mb-16 grid gap-8 lg:grid-cols-[1fr_0.75fr] lg:items-end">
                    <div>
                        <span className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#CDE7D5] bg-white/80 px-4 py-2 text-sm font-semibold text-[#128957] shadow-sm">
                            <Leaf size={16} />
                            SIMPLE & TRANSPARENT PROCESS
                        </span>

                        <h2 className="max-w-2xl text-4xl font-bold leading-tight tracking-tight text-[#123B2A] sm:text-5xl lg:text-6xl">
                            How{" "}
                            <span className="text-[#16A36A]">EcoCycle</span>
                            <br />
                            Makes a Difference.
                        </h2>
                    </div>

                    <p className="max-w-xl text-base leading-8 text-[#64736A] lg:justify-self-end sm:text-lg">
                        Getting started is simple. Follow five straightforward
                        steps to turn your everyday waste into an opportunity
                        for a cleaner and greener environment.
                    </p>
                </div>

                {/* Process Timeline */}
                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
                    {steps.map((step, index) => {
                        const Icon = step.icon;

                        return (
                            <article
                                key={step.number}
                                className="group relative flex flex-col overflow-hidden rounded-[1.75rem] border border-[#E2EAE2] bg-white p-7 shadow-sm transition-all duration-500 hover:-translate-y-2 hover:border-[#B9DCC7] hover:shadow-xl hover:shadow-[#123B2A]/10"
                            >
                                {/* Step number and connector */}
                                <div className="flex items-center justify-between">
                                    <span className="text-sm font-bold tracking-[0.2em] text-[#16A36A]">
                                        STEP {step.number}
                                    </span>

                                    {index !== steps.length - 1 && (
                                        <ArrowRight
                                            size={18}
                                            className="hidden text-[#B9DCC7] lg:block"
                                        />
                                    )}
                                </div>

                                {/* Icon */}
                                <div className="mt-9 flex size-[76px] items-center justify-center rounded-[1.5rem] bg-gradient-to-br from-[#DDF3E5] to-[#F0F8F1] shadow-sm transition-all duration-500 group-hover:scale-110 group-hover:bg-[#16A36A] group-hover:shadow-lg group-hover:shadow-[#16A36A]/20">
                                    <Icon
                                        size={33}
                                        strokeWidth={1.7}
                                        className="text-[#128957] transition-colors duration-300 group-hover:text-green-500"
                                    />
                                </div>

                                {/* Role */}
                                <div className="mt-8">
                                    <span className="inline-flex rounded-full border border-[#DCEDE0] bg-[#F3F9F4] px-3 py-1.5 text-xs font-semibold text-[#128957]">
                                        {step.label}
                                    </span>
                                </div>

                                {/* Content */}
                                <h3 className="mt-5 text-xl font-bold leading-snug text-[#123B2A]">
                                    {step.title}
                                </h3>

                                <p className="mt-3 text-sm leading-7 text-[#64736A]">
                                    {step.description}
                                </p>

                                {/* Bottom accent */}
                                <div className="mt-auto pt-8">
                                    <div className="h-1 w-10 rounded-full bg-[#CDE7D5] transition-all duration-500 group-hover:w-full group-hover:bg-[#16A36A]" />
                                </div>
                            </article>
                        );
                    })}
                </div>

                {/* Bottom CTA */}
                <div className="relative mt-16 overflow-hidden rounded-[2rem] bg-[#123B2A] px-7 py-12 text-center sm:px-12 lg:px-16">
                    <div className="pointer-events-none absolute -right-16 -top-28 size-80 rounded-full border-[45px] border-white/[0.04]" />
                    <div className="pointer-events-none absolute -bottom-32 left-20 size-64 rounded-full bg-[#16A36A]/20 blur-3xl" />

                    <div className="relative mx-auto max-w-2xl">
                        <span className="inline-flex items-center gap-2 text-sm font-semibold text-[#8BE0B3]">
                            <Leaf size={17} />
                            YOUR JOURNEY STARTS HERE
                        </span>

                        <h3 className="mt-5 text-3xl font-bold leading-tight text-white sm:text-4xl">
                            Ready to Make a
                            <span className="text-[#70D6A1]">
                                {" "}Positive Impact?
                            </span>
                        </h3>

                        <p className="mx-auto mt-4 max-w-xl leading-7 text-white/65">
                            Take the first step toward responsible waste
                            management. Let&apos;s build a cleaner community together.
                        </p>

                        <Link
                            href="/login"
                            className="group mt-8 inline-flex items-center gap-3 rounded-full bg-[#16A36A] px-8 py-4 font-semibold text-white shadow-lg shadow-black/10 transition-all duration-300 hover:-translate-y-1 hover:bg-[#20B879] hover:shadow-xl"
                        >
                            Request a Waste Pickup
                            <ArrowRight
                                size={19}
                                className="transition-transform duration-300 group-hover:translate-x-1"
                            />
                        </Link>
                    </div>
                </div>
            </div>
        </section>
    );
}
