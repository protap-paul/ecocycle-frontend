import CustomerRequestDetailsView from "@/components/dashboard/customer/requests/CustomerRequestDetailsView";

export const instant = false;

type CustomerRequestDetailsPageProps = {
    params: Promise<{ id: string }>;
};

export default async function CustomerRequestDetailsPage({
    params,
}: CustomerRequestDetailsPageProps) {
    const { id } = await params;

    return (
        <main className="min-h-[calc(100vh-5rem)] bg-cream p-4 sm:p-8 lg:p-10">
            <div className="mx-auto max-w-6xl">
                <CustomerRequestDetailsView requestId={id} />
            </div>
        </main>
    );
}
