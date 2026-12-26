
import { Suspense } from "react";
import type { Metadata } from "next";

import CategoriesHero from "@/components/waste-categories/CategoriesHero";
import CategoriesGrid from "@/components/waste-categories/CategoriesGrid";

export const metadata: Metadata = {
    title: "Waste Categories | EcoCycle",
    description:
        "Explore EcoCycle's active waste collection categories, accepted materials, and collection prices. Discover a better way to manage waste.",
};

export default function WasteCategoriesPage() {
    return (
        <main>
            <CategoriesHero />
            <Suspense
                fallback={
                    <div
                        aria-busy="true"
                        aria-label="Loading waste categories"
                        className="min-h-[24rem] bg-white"
                    />
                }
            >
                <CategoriesGrid />
            </Suspense>
        </main>
    );
}
