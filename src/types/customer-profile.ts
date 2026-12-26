export type ProfileRole = "admin" | "operator" | "customer";

export interface CustomerProfile {
    id: string;
    name: string;
    email: string;
    phoneNumber: string;
    role: ProfileRole;
    image: string | null;
    isActive: boolean;
}

export interface CustomerProfileResponse {
    success: boolean;
    message: string;
    data: CustomerProfile;
}

export interface UpdateCustomerProfileInput {
    name?: string;
    phoneNumber?: string;
}
