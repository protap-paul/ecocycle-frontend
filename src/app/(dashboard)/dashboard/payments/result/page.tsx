import PaymentResultView from "@/components/dashboard/customer/payments/PaymentResultView";

export const instant = false;

type PaymentResultPageProps = {
    searchParams: Promise<{ requestId?: string | string[] }>;
};

export default async function PaymentResultPage({
    searchParams,
}: PaymentResultPageProps) {
    const params = await searchParams;
    const rawRequestId = params.requestId;

    // Only the request reference is read. Any payment/status hint is ignored:
    // the result view fetches authoritative state from the backend.
    const requestId = Array.isArray(rawRequestId)
        ? (rawRequestId[0] ?? null)
        : (rawRequestId ?? null);

    return (
        <main className="min-h-[calc(100vh-5rem)] bg-cream p-4 sm:p-8 lg:p-10">
            <div className="mx-auto max-w-5xl">
                <PaymentResultView requestId={requestId} />
            </div>
        </main>
    );
}
