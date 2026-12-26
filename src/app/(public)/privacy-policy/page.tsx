
import type { Metadata } from "next";

import LegalPageContent from "@/components/shared/LegalPageContent";
import { FOOTER_CONTACT } from "@/components/shared/footer-utils";

export const metadata: Metadata = {
    title: "Privacy Policy | EcoCycle",
    description:
        "Informational overview of how EcoCycle handles account, collection request and recycling information on the platform.",
};

export default function PrivacyPolicyPage() {
    return (
        <LegalPageContent
            title="Privacy Policy"
            lastUpdated="December 2026"
            intro="This page explains what information EcoCycle uses to operate waste collection and recycling services, and the choices available to account holders. It is a platform informational overview, not legal advice."
            sections={[
                {
                    heading: "Information you provide",
                    paragraphs: [
                        "When you create an account, EcoCycle stores the name, email address, phone number and sign-in credentials needed to identify your account and contact you about collections.",
                        "When you request a pickup, the platform records the selected waste categories, estimated weights, pickup address, preferred schedule, optional description and optional waste photo so the request can be reviewed and assigned.",
                    ],
                },
                {
                    heading: "How information is used",
                    paragraphs: [
                        "Account and request details are used to create and manage pickup requests, assign collection operators, record collection and recycling results, show payment status and provide support.",
                        "Active waste category listings, service areas and collection prices are displayed publicly so visitors can understand the service before signing in.",
                    ],
                },
                {
                    heading: "Sharing within the platform",
                    paragraphs: [
                        "Assigned operators and administrators can view the request information needed to complete a collection, such as the pickup address, categories and scheduling details.",
                        "If you choose to pay online, payment details are handled by the connected payment gateway. EcoCycle displays payment confirmation status rather than storing full card details.",
                    ],
                },
                {
                    heading: "Your choices",
                    paragraphs: [
                        "You can review and update your profile information from the customer profile page, and you can sign out of your account at any time from the navigation bar or dashboard.",
                        "Contact the platform team using the placeholder address below if you need help accessing or correcting account information.",
                    ],
                },
                {
                    heading: "Contact information",
                    paragraphs: [
                        `The email and phone details shown in the footer (${FOOTER_CONTACT.email} and ${FOOTER_CONTACT.phone}) are placeholders until official EcoCycle contact details are published.`,
                    ],
                },
            ]}
        />
    );
}
