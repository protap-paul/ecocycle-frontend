import OperatorRequestDetailsView from "@/components/dashboard/operator/requests/OperatorRequestDetailsView";

export const instant = false;

type OperatorRequestDetailsPageProps = {
    params: Promise<{ id: string }>;
};

export default async function OperatorRequestDetailsPage({
    params,
}: OperatorRequestDetailsPageProps) {
    const { id } = await params;

    return (
        <div className="mx-auto max-w-6xl p-5 sm:p-8 lg:p-10">
            <OperatorRequestDetailsView requestId={id} />
        </div>
    );
}
