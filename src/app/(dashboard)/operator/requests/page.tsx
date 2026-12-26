import OperatorRequestsView from "@/components/dashboard/operator/requests/OperatorRequestsView";

export const instant = false;

export default function OperatorRequestsPage() {
    return (
        <div className="mx-auto max-w-[1600px] p-5 sm:p-8 lg:p-10">
            <OperatorRequestsView />
        </div>
    );
}
