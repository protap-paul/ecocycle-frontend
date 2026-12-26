// Shared waste category fields
export interface WasteCategory {
    _id: string;
    name: string;
    description: string;
    image: string;
    acceptedWaste: string[];
    pricePerKg: number;
}

// Admin category includes management fields
export interface AdminWasteCategory extends WasteCategory {
    isActive: boolean;
    createdAt: string;
    updatedAt: string;
}

// Create category payload
export interface CreateWasteCategoryInput {
    name: string;
    description: string;
    image: string;
    acceptedWaste: string[];
    pricePerKg: number;
    isActive: boolean;
}

// Update category payload
export type UpdateWasteCategoryInput =
    Partial<Omit<CreateWasteCategoryInput, "isActive">>;

// API response for public categories
export interface CategoriesResponse {
    success: boolean;
    message: string;
    data: WasteCategory[];
}

// API response for admin categories
export interface AdminCategoriesResponse {
    success: boolean;
    message: string;
    data: AdminWasteCategory[];
}

// API response for a single admin category (details / delete)
export interface AdminCategoryResponse {
    success: boolean;
    message: string;
    data: AdminWasteCategory;
}