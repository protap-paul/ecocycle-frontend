
import Link from "next/link";
import { ArrowRight, Leaf, Recycle } from "lucide-react";

export default function AboutCtaSection() {
    return (
        <section className="px-5 py-20 sm:px-8 lg:px-10">
            <div className="relative mx-auto max-w-7xl overflow-hidden rounded-[2.5rem] bg-[#123B2A] px-7 py-16 text-center shadow-[0_30px_80px_-35px_rgba(18,59,42,0.5)] sm:px-12 lg:py-20">
                <div className="absolute -left-20 -top-24 size-72 rounded-full bg-[#16A36A]/20 blur-3xl" />
                <div className="absolute -bottom-32 -right-16 size-80 rounded-full bg-[#16A36A]/20 blur-3xl" />

                <div className="relative mx-auto max-w-2xl">
                    <div className="mx-auto flex size-16 items-center justify-center rounded-2xl border border-white/15 bg-white/10 text-[#8AF0B5]">
                        <Recycle size={32} />
                    </div>

                    <span className="mt-7 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-2 text-sm font-medium text-[#B9F4D0]">
                        <Leaf size={15} />
                        Be Part of the Change
                    </span>

                    <h2 className="mt-6 text-3xl leading-tight font-extrabold tracking-tight text-white sm:text-4xl lg:text-5xl">
                        A Cleaner Community Starts With You.
                    </h2>

                    <p className="mx-auto mt-5 max-w-xl text-base leading-8 text-white/70">
                        Take a responsible step toward better waste management.
                        Explore our collection services and discover how EcoCycle
                        can help you manage waste more conveniently.
                    </p>

                    <div className="mt-9 flex flex-wrap justify-center gap-4">
                        <Link
                            href="/services"
                            className="group inline-flex items-center gap-2 rounded-full bg-[#8AF0B5] px-7 py-3.5 text-sm font-bold text-[#123B2A] transition-all duration-300 hover:-translate-y-1 hover:bg-white"
                        >
                            Explore Services
                            <ArrowRight
                                size={17}
                                className="transition-transform duration-300 group-hover:translate-x-1"
                            />
                        </Link>

                        <Link
                            href="/login"
                            className="inline-flex items-center gap-2 rounded-full border border-white/25 px-7 py-3.5 text-sm font-semibold text-white transition-all duration-300 hover:-translate-y-1 hover:bg-white/10"
                        >
                            Request a Pickup
                        </Link>
                    </div>
                </div>
            </div>
        </section>
    );
}
