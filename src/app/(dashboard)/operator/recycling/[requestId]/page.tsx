import OperatorRecyclingDetailsView from "@/components/dashboard/operator/recycling/OperatorRecyclingDetailsView";

export const instant = false;

type OperatorRecyclingDetailsPageProps = {
    params: Promise<{ requestId: string }>;
};

export default async function OperatorRecyclingDetailsPage({
    params,
}: OperatorRecyclingDetailsPageProps) {
    const { requestId } = await params;

    return (
        <div className="mx-auto max-w-6xl p-5 sm:p-8 lg:p-10">
            <OperatorRecyclingDetailsView requestId={requestId} />
        </div>
    );
}
