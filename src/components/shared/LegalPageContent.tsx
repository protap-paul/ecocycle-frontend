
import Link from "next/link";
import { ArrowLeft, FileText, Recycle } from "lucide-react";

import { FOOTER_CONTACT } from "./footer-utils";

export type LegalSection = {
    heading: string;
    paragraphs: string[];
};

type LegalPageContentProps = {
    title: string;
    intro: string;
    lastUpdated: string;
    sections: LegalSection[];
};

const focusRing =
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#16A36A] focus-visible:ring-offset-2";

export default function LegalPageContent({
    title,
    intro,
    lastUpdated,
    sections,
}: LegalPageContentProps) {
    return (
        <main className="relative overflow-hidden bg-[#F7F8F4] pb-24 pt-32 sm:pt-36 lg:pt-44">
            <div
                aria-hidden="true"
                className="pointer-events-none absolute -left-40 top-24 h-96 w-96 rounded-full bg-[#DDF3E5]/60 blur-3xl"
            />
            <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-40 bottom-0 h-96 w-96 rounded-full bg-[#DDF3E5]/50 blur-3xl"
            />

            <div className="relative mx-auto max-w-4xl px-5 sm:px-8">
                <Link
                    href="/"
                    className={`inline-flex items-center gap-2 rounded-full text-sm font-semibold text-[#128957] transition-colors hover:text-[#123B2A] ${focusRing}`}
                >
                    <ArrowLeft size={16} />
                    Back to Home
                </Link>

                <article className="mt-8 rounded-[2rem] border border-[#E6ECE6] bg-white p-7 shadow-[0_12px_40px_rgba(18,59,42,0.06)] sm:p-12">
                    <div className="inline-flex items-center gap-2 rounded-full border border-[#BCE8CD] bg-[#F1F8F3] px-4 py-2 text-xs font-bold tracking-[0.14em] text-[#128957]">
                        <FileText size={15} />
                        ECOCYCLE INFORMATION
                    </div>

                    <h1 className="mt-6 text-3xl font-bold tracking-tight text-[#123B2A] sm:text-4xl lg:text-5xl">
                        {title}
                    </h1>

                    <p className="mt-5 max-w-2xl text-base leading-8 text-[#64736A]">
                        {intro}
                    </p>

                    <p className="mt-5 text-xs font-semibold uppercase tracking-[0.16em] text-[#829188]">
                        Last updated: {lastUpdated}
                    </p>

                    <div className="mt-10 h-1 w-16 rounded-full bg-[#16A36A]" />

                    <div className="mt-10 space-y-9">
                        {sections.map((section, index) => (
                            <section key={section.heading}>
                                <h2 className="text-lg font-bold text-[#123B2A] sm:text-xl">
                                    {index + 1}. {section.heading}
                                </h2>

                                <div className="mt-3 space-y-3">
                                    {section.paragraphs.map((paragraph) => (
                                        <p
                                            key={paragraph}
                                            className="text-sm leading-7 text-[#64736A] sm:text-base"
                                        >
                                            {paragraph}
                                        </p>
                                    ))}
                                </div>
                            </section>
                        ))}
                    </div>

                    <div className="mt-12 rounded-2xl bg-[#F1F8F3] p-5 sm:p-6">
                        <p className="text-sm leading-7 text-[#47745A]">
                            Questions about this information? Reach out to{" "}
                            <a
                                href={FOOTER_CONTACT.emailHref}
                                className={`font-semibold text-[#128957] underline decoration-[#BCE8CD] underline-offset-4 hover:text-[#123B2A] ${focusRing}`}
                            >
                                {FOOTER_CONTACT.email}
                            </a>
                            .
                        </p>
                    </div>

                    <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-[#EDF1ED] pt-6">
                        <span className="inline-flex items-center gap-2 text-xs font-semibold text-[#829188]">
                            <Recycle size={14} className="text-[#16A36A]" />
                            Collect Smart. Recycle Better. Live Greener.
                        </span>

                        <div className="flex flex-wrap gap-5 text-xs font-semibold text-[#128957]">
                            <Link
                                href="/privacy-policy"
                                className={`rounded-sm hover:text-[#123B2A] ${focusRing}`}
                            >
                                Privacy Policy
                            </Link>
                            <Link
                                href="/terms-and-conditions"
                                className={`rounded-sm hover:text-[#123B2A] ${focusRing}`}
                            >
                                Terms &amp; Conditions
                            </Link>
                        </div>
                    </div>
                </article>
            </div>
        </main>
    );
}
