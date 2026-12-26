
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Truck } from "lucide-react";

export default function HeroSection() {
    return (
        <section
            id="home"
            className="relative isolate flex min-h-[760px] items-center overflow-hidden bg-[#123B2A]"
        >
            {/* Background Image */}
            <Image
                src="/images/hero-waste-management.jpeg"
                alt="EcoCycle waste collection truck in a green landscape"
                fill
                priority
                sizes="100vw"
                className="object-cover object-center"
            />

            {/* Dark Gradient Overlay */}
            <div className="absolute inset-0 -z-0 bg-gradient-to-r from-[#071F17]/85 via-[#071F17]/55 to-[#071F17]/15" />

            {/* Hero Content */}
            <div className="relative z-10 mx-auto w-full max-w-7xl px-5 pb-24 pt-44 sm:px-8 sm:pt-48 md:pb-32 lg:px-8 lg:pt-52">
                <div className="max-w-3xl">
                    {/* Eyebrow */}
                    <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-4 py-2 text-sm font-medium text-[#DDF3E5] backdrop-blur-sm">
                        <span className="size-2 rounded-full bg-[#6EE7A8]" />
                        Cleaner City, Healthier Life
                    </div>

                    {/* Heading */}
                    <h1 className="text-4xl leading-[1.15] font-bold tracking-tight text-white sm:text-5xl md:text-6xl lg:text-7xl">
                        Reduce Waste,
                        <br />
                        Build a{" "}
                        <span className="text-[#6EE7A8]">Greener</span>
                        <br />
                        Tomorrow.
                    </h1>

                    {/* Description */}
                    <p className="mt-6 max-w-xl text-base leading-7 text-white/85 sm:text-lg sm:leading-8">
                        EcoCycle makes waste management simple and responsible.
                        Schedule waste pickups, discover recycling services, and
                        contribute to a cleaner, greener Bangladesh.
                    </p>

                    {/* CTA Buttons */}
                    <div className="mt-9 flex flex-col gap-4 sm:flex-row">
                        <Link
                            href="/login"
                            className="group inline-flex min-h-14 items-center justify-center gap-3 rounded-full bg-[#16A36A] px-7 py-4 text-sm font-semibold text-white shadow-lg shadow-black/20 transition-all duration-300 hover:-translate-y-1 hover:bg-[#128957] sm:text-base"
                        >
                            <Truck size={20} />
                            Request Waste Pickup
                            <ArrowRight
                                size={18}
                                className="transition-transform group-hover:translate-x-1"
                            />
                        </Link>

                        <Link
                            href="/services"
                            className="inline-flex min-h-14 items-center justify-center gap-3 rounded-full border border-white/60 bg-white/10 px-7 py-4 text-sm font-semibold text-white backdrop-blur-sm transition-all duration-300 hover:-translate-y-1 hover:bg-white hover:text-[#123B2A] sm:text-base"
                        >
                            Explore Services
                            <ArrowUpRight size={18} />
                        </Link>
                    </div>
                </div>
            </div>

            {/* Bottom decorative gradient */}
            <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-20 bg-gradient-to-t from-[#071F17]/30 to-transparent" />
        </section>
    );
}
