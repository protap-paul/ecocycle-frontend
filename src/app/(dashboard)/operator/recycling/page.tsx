import OperatorRecyclingView from "@/components/dashboard/operator/recycling/OperatorRecyclingView";

export const instant = false;

export default function OperatorRecyclingPage() {
    return (
        <div className="mx-auto max-w-[1600px] p-5 sm:p-8 lg:p-10">
            <OperatorRecyclingView />
        </div>
    );
}
