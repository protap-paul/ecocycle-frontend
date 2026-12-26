
import {
    ArrowUpRight,
    Leaf,
    Recycle,
    ShieldCheck,
    Sprout,
} from "lucide-react";

export default function AuthVisual() {
    return (
        <section className="relative hidden h-dvh min-h-0 overflow-hidden bg-forest p-8 text-white lg:flex lg:flex-col lg:justify-between xl:p-10">
            {/* Background decorations */}
            <div className="pointer-events-none absolute -right-40 -top-40 size-[550px] rounded-full border border-white/10" />
            <div className="pointer-events-none absolute -right-24 -top-24 size-[400px] rounded-full border border-white/10" />
            <div className="pointer-events-none absolute -bottom-40 -left-40 size-[500px] rounded-full bg-emerald/10 blur-3xl" />

            {/* Brand */}
            <div className="relative z-10 flex shrink-0 items-center gap-3">
                <div className="flex size-11 items-center justify-center rounded-xl bg-emerald text-white shadow-lg shadow-black/10">
                    <Recycle size={25} strokeWidth={2.2} />
                </div>

                <div>
                    <h1 className="text-2xl font-bold tracking-tight">
                        EcoCycle
                    </h1>
                    <p className="text-xs tracking-[0.2em] text-mint/70">
                        SMART WASTE MANAGEMENT
                    </p>
                </div>
            </div>

            {/* Main content */}
            <div className="relative z-10 mx-auto flex w-full max-w-xl flex-1 flex-col justify-center py-5">
                <div className="mb-5 inline-flex w-fit items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-2 text-sm text-mint backdrop-blur">
                    <Sprout size={16} />
                    Building a greener tomorrow
                </div>

                <h2 className="text-5xl leading-[1.12] font-bold tracking-tight">
                    A cleaner planet
                    <span className="mt-2 block text-emerald">
                        starts with
                    </span>
                    your actions.
                </h2>

                <p className="mt-5 max-w-md text-base leading-7 text-white/65">
                    Make waste collection smarter, recycling easier,
                    and your community more sustainable with EcoCycle.
                </p>

                {/* Compact animated visual */}
                <div className="relative mx-auto mt-7 flex h-[190px] w-full max-w-sm shrink-0 items-center justify-center">
                    <div className="absolute size-48 animate-pulse rounded-full bg-emerald/10 blur-3xl" />
                    <div className="absolute size-44 rounded-full border border-mint/15" />
                    <div className="absolute size-32 rounded-full border border-mint/20" />

                    <div className="relative flex size-28 animate-[float_5s_ease-in-out_infinite] items-center justify-center rounded-[1.75rem] border border-white/15 bg-white/10 shadow-2xl shadow-black/20 backdrop-blur-xl">
                        <div className="flex size-20 items-center justify-center rounded-3xl bg-emerald shadow-lg shadow-emerald/30">
                            <Recycle size={44} strokeWidth={1.5} />
                        </div>
                    </div>

                    <div className="absolute left-2 top-5 flex animate-[float_6s_ease-in-out_infinite] items-center gap-2 rounded-2xl border border-white/15 bg-white/10 px-3 py-2.5 shadow-xl backdrop-blur-xl">
                        <Leaf className="text-emerald" size={19} />
                        <span className="text-sm font-medium">Recycle</span>
                    </div>

                    <div className="absolute right-2 bottom-5 flex animate-[float_7s_ease-in-out_infinite] items-center gap-2 rounded-2xl border border-white/15 bg-white/10 px-3 py-2.5 shadow-xl backdrop-blur-xl">
                        <Sprout className="text-mint" size={19} />
                        <span className="text-sm font-medium">Regenerate</span>
                    </div>
                </div>
            </div>

            {/* Bottom information */}
            <div className="relative z-10 flex shrink-0 items-center justify-between border-t border-white/15 pt-4">
                <div className="flex items-center gap-3">
                    <ShieldCheck className="text-emerald" size={20} />
                    <span className="text-sm text-white/65">
                        A smarter way to manage waste
                    </span>
                </div>

                <ArrowUpRight className="text-white/50" size={20} />
            </div>
        </section>
    );
}
