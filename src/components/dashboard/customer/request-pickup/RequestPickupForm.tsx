"use client";

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import {
    AlertCircle,
    ArrowLeft,
    ArrowRight,
    Check,
    CheckCircle2,
    ClipboardList,
    ImageOff,
    Leaf,
    LoaderCircle,
    MapPin,
    Recycle,
    RefreshCw,
    Scale,
    Truck,
    Wallet,
} from "lucide-react";

import { createCustomerCollectionRequest } from "@/lib/api/customer-collection-request";
import {
    getActiveServiceAreas,
    getActiveWasteCategories,
} from "@/lib/api/public-catalog";
import { uploadWasteImage } from "@/lib/api/uploads";

import ImageUploadField from "@/components/shared/ImageUploadField";

import {
    PICKUP_TIME_SLOTS,
    type CollectionRequestDetails,
    type CreateCollectionRequestInput,
    type PickupTimeSlot,
} from "@/types/collection-request";

import type { PublicServiceArea } from "@/types/service-area";
import type { WasteCategory } from "@/types/waste-category";

type StepId = 1 | 2 | 3 | 4 | 5;

type ItemInput = {
    estimatedWeight: string;
    description: string;
    wasteImage: string;
};

const STEPS: Array<{
    id: StepId;
    title: string;
    description: string;
}> = [
    {
        id: 1,
        title: "Waste Categories",
        description: "Choose what to collect",
    },
    {
        id: 2,
        title: "Estimated Quantity",
        description: "Weight, notes and photos",
    },
    {
        id: 3,
        title: "Pickup Information",
        description: "Where and when",
    },
    {
        id: 4,
        title: "Review Request",
        description: "Check every detail",
    },
    {
        id: 5,
        title: "Submit Request",
        description: "Final confirmation",
    },
];

const MAX_CATEGORIES = 20;
const MAX_DESCRIPTION_LENGTH = 500;
const MAX_INSTRUCTIONS_LENGTH = 500;

const EMPTY_ITEM_INPUT: ItemInput = {
    estimatedWeight: "",
    description: "",
    wasteImage: "",
};

const parseWeight = (value: string): number => {
    const parsed = Number(value);

    return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
};

const roundAmount = (value: number): number =>
    Math.round(value * 100) / 100;

const formatCurrency = (value: number): string =>
    `৳${value.toLocaleString("en-BD", {
        maximumFractionDigits: 2,
    })}`;

const formatWeight = (value: number): string =>
    `${value.toLocaleString("en-BD", {
        maximumFractionDigits: 2,
    })} kg`;

const formatPickupDate = (value: string): string => {
    if (!value) {
        return "Not selected";
    }

    const date = new Date(
        value.length === 10 ? `${value}T00:00:00` : value
    );

    if (Number.isNaN(date.getTime())) {
        return value;
    }

    return date.toLocaleDateString("en-BD", {
        weekday: "short",
        year: "numeric",
        month: "short",
        day: "numeric",
    });
};

const getTodayInputValue = (): string => {
    const now = new Date();
    const local = new Date(
        now.getTime() - now.getTimezoneOffset() * 60_000
    );

    return local.toISOString().slice(0, 10);
};

const isValidImageUrl = (value: string): boolean => {
    try {
        const url = new URL(value);

        return url.protocol === "http:" || url.protocol === "https:";
    } catch {
        return false;
    }
};

function FieldError({ message }: { message?: string }) {
    if (!message) {
        return null;
    }

    return (
        <p
            role="alert"
            className="mt-1.5 flex items-start gap-1 text-xs text-red-600"
        >
            <AlertCircle size={12} className="mt-0.5 shrink-0" />
            {message}
        </p>
    );
}

function StepSection({
    icon,
    title,
    description,
    children,
}: {
    icon: ReactNode;
    title: string;
    description: string;
    children: ReactNode;
}) {
    return (
        <section>
            <div className="flex items-start gap-2.5">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
                    {icon}
                </span>

                <div>
                    <h2 className="text-base font-bold text-forest">
                        {title}
                    </h2>

                    <p className="mt-0.5 text-xs leading-5 text-muted-foreground">
                        {description}
                    </p>
                </div>
            </div>

            <div className="mt-4">{children}</div>
        </section>
    );
}

export default function RequestPickupForm() {
    const [step, setStep] = useState<StepId>(1);

    const [categories, setCategories] = useState<WasteCategory[]>([]);
    const [areas, setAreas] = useState<PublicServiceArea[]>([]);
    const [isCatalogLoading, setIsCatalogLoading] = useState(true);
    const [catalogError, setCatalogError] = useState("");
    const [catalogReloadKey, setCatalogReloadKey] = useState(0);

    const [selectedCategoryIds, setSelectedCategoryIds] = useState<
        string[]
    >([]);
    const [itemInputs, setItemInputs] = useState<
        Record<string, ItemInput>
    >({});

    const [pickupAddress, setPickupAddress] = useState("");
    const [serviceAreaId, setServiceAreaId] = useState("");
    const [preferredPickupDate, setPreferredPickupDate] = useState("");
    const [preferredPickupTime, setPreferredPickupTime] = useState<
        PickupTimeSlot | ""
    >("");
    const [pickupInstructions, setPickupInstructions] = useState("");

    const [fieldErrors, setFieldErrors] = useState<
        Record<string, string>
    >({});
    const [submitError, setSubmitError] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [createdRequest, setCreatedRequest] =
        useState<CollectionRequestDetails | null>(null);

    const submissionKeyRef = useRef<string | null>(null);

    useEffect(() => {
        const controller = new AbortController();

        const loadCatalog = async () => {
            setIsCatalogLoading(true);
            setCatalogError("");

            try {
                const [categoryResponse, areaResponse] =
                    await Promise.all([
                        getActiveWasteCategories(controller.signal),
                        getActiveServiceAreas(controller.signal),
                    ]);

                if (!controller.signal.aborted) {
                    setCategories(categoryResponse.data);
                    setAreas(areaResponse.data);
                }
            } catch (error) {
                if (controller.signal.aborted) {
                    return;
                }

                setCatalogError(
                    error instanceof Error
                        ? error.message
                        : "Unable to load pickup options."
                );
            } finally {
                if (!controller.signal.aborted) {
                    setIsCatalogLoading(false);
                }
            }
        };

        void loadCatalog();

        return () => controller.abort();
    }, [catalogReloadKey]);

    const selectedCategories = useMemo(
        () =>
            selectedCategoryIds
                .map((id) =>
                    categories.find((category) => category._id === id)
                )
                .filter(
                    (category): category is WasteCategory =>
                        category !== undefined
                ),
        [selectedCategoryIds, categories]
    );

    const areasByCity = useMemo(() => {
        const grouped = new Map<string, PublicServiceArea[]>();

        for (const area of areas) {
            const cityAreas = grouped.get(area.city) ?? [];
            cityAreas.push(area);
            grouped.set(area.city, cityAreas);
        }

        return [...grouped.entries()].sort(([first], [second]) =>
            first.localeCompare(second)
        );
    }, [areas]);

    const selectedArea =
        areas.find((area) => area.id === serviceAreaId) ?? null;

    const getLineTotal = (category: WasteCategory): number =>
        roundAmount(
            parseWeight(
                itemInputs[category._id]?.estimatedWeight ?? ""
            ) * category.pricePerKg
        );

    const estimatedTotal = useMemo(
        () =>
            roundAmount(
                selectedCategories.reduce(
                    (total, category) =>
                        total +
                        parseWeight(
                            itemInputs[category._id]?.estimatedWeight ??
                                ""
                        ) *
                            category.pricePerKg,
                    0
                )
            ),
        [selectedCategories, itemInputs]
    );

    const updateItemInput = (
        categoryId: string,
        patch: Partial<ItemInput>
    ) => {
        setItemInputs((current) => ({
            ...current,
            [categoryId]: {
                ...EMPTY_ITEM_INPUT,
                ...current[categoryId],
                ...patch,
            },
        }));
    };

    const toggleCategory = (category: WasteCategory) => {
        const isSelected = selectedCategoryIds.includes(category._id);

        if (isSelected) {
            setSelectedCategoryIds((current) =>
                current.filter((id) => id !== category._id)
            );

            setItemInputs((current) => {
                const next = { ...current };
                delete next[category._id];
                return next;
            });
        } else {
            if (selectedCategoryIds.length >= MAX_CATEGORIES) {
                setFieldErrors((current) => ({
                    ...current,
                    categories: `You can select up to ${MAX_CATEGORIES} categories.`,
                }));
                return;
            }

            setSelectedCategoryIds((current) => [
                ...current,
                category._id,
            ]);

            setItemInputs((current) => ({
                ...current,
                [category._id]: { ...EMPTY_ITEM_INPUT },
            }));
        }

        setFieldErrors((current) => {
            const next = { ...current };
            delete next.categories;
            return next;
        });
    };

    const validateStep = (stepToValidate: StepId): boolean => {
        const errors: Record<string, string> = {};

        if (stepToValidate === 1) {
            if (selectedCategoryIds.length === 0) {
                errors.categories =
                    "Select at least one waste category to continue.";
            }
        }

        if (stepToValidate === 2) {
            for (const category of selectedCategories) {
                const input =
                    itemInputs[category._id] ?? EMPTY_ITEM_INPUT;

                const weight = Number(input.estimatedWeight);

                if (
                    !input.estimatedWeight.trim() ||
                    !Number.isFinite(weight) ||
                    weight <= 0
                ) {
                    errors[`item.${category._id}.weight`] =
                        "Enter an estimated weight greater than 0 kg.";
                }

                if (
                    input.description.length > MAX_DESCRIPTION_LENGTH
                ) {
                    errors[`item.${category._id}.description`] =
                        `Description cannot exceed ${MAX_DESCRIPTION_LENGTH} characters.`;
                }

                if (
                    input.wasteImage.trim() &&
                    !isValidImageUrl(input.wasteImage.trim())
                ) {
                    errors[`item.${category._id}.image`] =
                        "Enter a valid http(s) image URL or leave it empty.";
                }
            }
        }

        if (stepToValidate === 3) {
            const trimmedAddress = pickupAddress.trim();

            if (trimmedAddress.length < 10) {
                errors.pickupAddress =
                    "Pickup address must be at least 10 characters.";
            } else if (trimmedAddress.length > 300) {
                errors.pickupAddress =
                    "Pickup address cannot exceed 300 characters.";
            }

            if (!serviceAreaId) {
                errors.serviceAreaId =
                    "Select an active service area.";
            }

            if (!preferredPickupDate) {
                errors.preferredPickupDate =
                    "Select a preferred pickup date.";
            } else if (
                new Date(`${preferredPickupDate}T00:00:00`).getTime() <
                new Date(`${getTodayInputValue()}T00:00:00`).getTime()
            ) {
                errors.preferredPickupDate =
                    "Preferred pickup date cannot be in the past.";
            }

            if (!preferredPickupTime) {
                errors.preferredPickupTime =
                    "Select a preferred time slot.";
            }

            if (pickupInstructions.length > MAX_INSTRUCTIONS_LENGTH) {
                errors.pickupInstructions = `Additional instructions cannot exceed ${MAX_INSTRUCTIONS_LENGTH} characters.`;
            }
        }

        setFieldErrors(errors);

        return Object.keys(errors).length === 0;
    };

    const goNext = () => {
        if (!validateStep(step)) {
            return;
        }

        setStep((current) =>
            current < 5 ? ((current + 1) as StepId) : current
        );
    };

    const goBack = () => {
        setFieldErrors({});
        setStep((current) =>
            current > 1 ? ((current - 1) as StepId) : current
        );
    };

    const goToStep = (target: StepId) => {
        setFieldErrors({});
        setStep(target);
    };

    const handleSubmit = async () => {
        if (isSubmitting || createdRequest) {
            return;
        }

        // Validate one step at a time so the customer is returned to the
        // first step that needs attention.
        if (!validateStep(1)) {
            setStep(1);
            return;
        }

        if (!validateStep(2)) {
            setStep(2);
            return;
        }

        if (!validateStep(3)) {
            setStep(3);
            return;
        }

        setIsSubmitting(true);
        setSubmitError("");

        try {
            if (!submissionKeyRef.current) {
                submissionKeyRef.current = crypto.randomUUID();
            }

            const payload: CreateCollectionRequestInput = {
                items: selectedCategories.map((category) => {
                    const input =
                        itemInputs[category._id] ?? EMPTY_ITEM_INPUT;

                    return {
                        categoryId: category._id,
                        estimatedWeight: Number(input.estimatedWeight),
                        ...(input.description.trim()
                            ? {
                                  description:
                                      input.description.trim(),
                              }
                            : {}),
                        ...(input.wasteImage.trim()
                            ? { wasteImage: input.wasteImage.trim() }
                            : {}),
                    };
                }),
                serviceAreaId,
                pickupAddress: pickupAddress.trim(),
                preferredPickupDate,
                preferredPickupTime:
                    preferredPickupTime as PickupTimeSlot,
                ...(pickupInstructions.trim()
                    ? {
                          pickupInstructions:
                              pickupInstructions.trim(),
                      }
                    : {}),
                submissionKey: submissionKeyRef.current,
            };

            const response = await createCustomerCollectionRequest(
                payload
            );

            setCreatedRequest(response.data);
            submissionKeyRef.current = null;
        } catch (error) {
            setSubmitError(
                error instanceof Error
                    ? error.message
                    : "Unable to submit your pickup request."
            );
        } finally {
            setIsSubmitting(false);
        }
    };

    const resetForm = () => {
        setCreatedRequest(null);
        setStep(1);
        setSelectedCategoryIds([]);
        setItemInputs({});
        setPickupAddress("");
        setServiceAreaId("");
        setPreferredPickupDate("");
        setPreferredPickupTime("");
        setPickupInstructions("");
        setFieldErrors({});
        setSubmitError("");
        submissionKeyRef.current = null;
    };

    if (createdRequest) {
        return (
            <div className="mx-auto max-w-3xl">
                <div className="overflow-hidden rounded-3xl border border-emerald-100 bg-white shadow-sm">
                    <div className="bg-gradient-to-br from-forest via-[#174D37] to-[#16734C] p-6 text-white sm:p-8">
                        <div className="flex size-14 items-center justify-center rounded-2xl bg-white/15 backdrop-blur-sm">
                            <CheckCircle2 size={28} />
                        </div>

                        <p className="mt-4 text-xs font-semibold uppercase tracking-[0.2em] text-emerald-200">
                            Pickup Request Submitted
                        </p>

                        <h1 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
                            Thank you! We received your request.
                        </h1>

                        <p className="mt-2 max-w-xl text-sm leading-6 text-emerald-50/80">
                            The Admin team will review it shortly. Keep your
                            request number for reference.
                        </p>
                    </div>

                    <div className="space-y-5 p-5 sm:p-8">
                        <div className="rounded-2xl border border-emerald-100 bg-emerald-50/60 p-4">
                            <p className="text-[11px] font-semibold uppercase tracking-wider text-emerald-700">
                                Request Number
                            </p>

                            <p className="mt-1 font-mono text-xl font-bold text-forest">
                                {createdRequest.requestNumber}
                            </p>
                        </div>

                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                            <div className="rounded-xl border border-border/70 p-3.5">
                                <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                                    Status
                                </p>
                                <p className="mt-1 text-sm font-semibold text-forest">
                                    {createdRequest.status}
                                </p>
                            </div>

                            <div className="rounded-xl border border-border/70 p-3.5">
                                <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                                    Payment
                                </p>
                                <p className="mt-1 text-sm font-semibold text-forest">
                                    {createdRequest.paymentStatus}
                                </p>
                            </div>

                            <div className="rounded-xl border border-border/70 p-3.5">
                                <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                                    Estimated Fee
                                </p>
                                <p className="mt-1 text-sm font-semibold text-forest">
                                    {formatCurrency(
                                        createdRequest.estimatedFee
                                    )}
                                </p>
                            </div>
                        </div>

                        <div className="rounded-xl border border-border/70 p-4">
                            <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                                <MapPin size={12} />
                                Pickup
                            </p>

                            <p className="mt-2 text-sm font-medium text-forest">
                                {createdRequest.serviceArea.name},{" "}
                                {createdRequest.serviceArea.city}
                            </p>

                            <p className="mt-1 text-xs leading-5 text-muted-foreground">
                                {createdRequest.pickupAddress}
                            </p>

                            <p className="mt-2 text-xs font-medium text-foreground">
                                {formatPickupDate(
                                    createdRequest.preferredPickupDate
                                )}{" "}
                                · {createdRequest.preferredPickupTime}
                            </p>
                        </div>

                        <div className="flex flex-col-reverse gap-3 border-t border-border pt-4 sm:flex-row sm:justify-end">
                            <button
                                type="button"
                                onClick={resetForm}
                                className="h-11 rounded-xl border border-border px-5 text-sm font-semibold text-foreground transition-colors hover:bg-muted"
                            >
                                Create another request
                            </button>

                            <Link
                                href="/dashboard"
                                className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-forest px-5 text-sm font-semibold text-white transition-colors hover:bg-[#1B6747]"
                            >
                                Back to dashboard
                                <ArrowRight size={16} />
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="mx-auto max-w-6xl space-y-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                <div>
                    <Link
                        href="/dashboard"
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground transition-colors hover:text-forest"
                    >
                        <ArrowLeft size={13} />
                        Back to dashboard
                    </Link>

                    <h1 className="mt-2 text-2xl font-bold tracking-tight text-forest sm:text-3xl">
                        Request a Pickup
                    </h1>

                    <p className="mt-1.5 max-w-2xl text-sm leading-6 text-muted-foreground">
                        Choose your waste categories, estimate the quantity,
                        and tell us where and when to collect.
                    </p>
                </div>

                <div className="inline-flex items-center gap-2 self-start rounded-full border border-emerald-100 bg-white px-3 py-2 text-xs font-semibold text-emerald-700 shadow-sm sm:self-auto">
                    <Leaf size={14} />
                    Step {step} of {STEPS.length}
                </div>
            </div>

            {/* Stepper */}
            <ol className="grid grid-cols-2 gap-2 sm:grid-cols-5">
                {STEPS.map((item) => {
                    const isActive = item.id === step;
                    const isCompleted = item.id < step;

                    return (
                        <li key={item.id}>
                            <button
                                type="button"
                                onClick={() => {
                                    if (isCompleted) {
                                        goToStep(item.id);
                                    }
                                }}
                                disabled={!isCompleted}
                                aria-current={isActive ? "step" : undefined}
                                className={`w-full rounded-xl border px-3 py-2.5 text-left transition-colors ${
                                    isActive
                                        ? "border-emerald-300 bg-emerald-50"
                                        : isCompleted
                                          ? "border-border bg-white hover:bg-mint/50"
                                          : "border-border bg-white/60"
                                }`}
                            >
                                <span
                                    className={`flex size-6 items-center justify-center rounded-full text-[11px] font-bold ${
                                        isCompleted
                                            ? "bg-emerald-600 text-white"
                                            : isActive
                                              ? "bg-forest text-white"
                                              : "bg-muted text-muted-foreground"
                                    }`}
                                >
                                    {isCompleted ? (
                                        <Check size={12} />
                                    ) : (
                                        item.id
                                    )}
                                </span>

                                <span className="mt-1.5 block truncate text-xs font-semibold text-forest">
                                    {item.title}
                                </span>

                                <span className="mt-0.5 hidden truncate text-[10px] text-muted-foreground sm:block">
                                    {item.description}
                                </span>
                            </button>
                        </li>
                    );
                })}
            </ol>

            <div className="rounded-3xl border border-border/70 bg-white p-4 shadow-sm sm:p-6 lg:p-8">
                {catalogError && (
                    <div
                        role="alert"
                        className="mb-5 flex flex-col gap-3 rounded-xl border border-red-200 bg-red-50 p-4 sm:flex-row sm:items-center sm:justify-between"
                    >
                        <div className="flex items-start gap-2.5">
                            <AlertCircle
                                size={18}
                                className="mt-0.5 shrink-0 text-red-600"
                            />
                            <p className="text-sm leading-6 text-red-700">
                                {catalogError}
                            </p>
                        </div>

                        <button
                            type="button"
                            onClick={() =>
                                setCatalogReloadKey((key) => key + 1)
                            }
                            className="inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-red-700 hover:text-red-900"
                        >
                            <RefreshCw size={14} />
                            Try again
                        </button>
                    </div>
                )}

                {step === 1 && (
                    <StepSection
                        icon={<Recycle size={17} />}
                        title="Select Waste Categories"
                        description="Pick every category you want collected. You can select more than one."
                    >
                        {isCatalogLoading ? (
                            <div className="flex min-h-48 flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-cream/40">
                                <LoaderCircle
                                    size={26}
                                    className="animate-spin text-emerald-600"
                                />
                                <p className="mt-3 text-sm text-muted-foreground">
                                    Loading waste categories...
                                </p>
                            </div>
                        ) : categories.length === 0 ? (
                            <div className="flex min-h-48 flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-cream/40 px-4 text-center">
                                <ImageOff
                                    size={26}
                                    className="text-muted-foreground"
                                />
                                <p className="mt-3 text-sm font-semibold text-forest">
                                    No active waste categories
                                </p>
                                <p className="mt-1 max-w-sm text-xs leading-5 text-muted-foreground">
                                    Categories will appear here once an Admin
                                    activates them.
                                </p>
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
                                {categories.map((category) => {
                                    const isSelected =
                                        selectedCategoryIds.includes(
                                            category._id
                                        );

                                    return (
                                        <button
                                            key={category._id}
                                            type="button"
                                            onClick={() =>
                                                toggleCategory(category)
                                            }
                                            aria-pressed={isSelected}
                                            className={`group relative flex h-full flex-col overflow-hidden rounded-2xl border p-4 text-left transition-all duration-200 ${
                                                isSelected
                                                    ? "border-emerald-400 bg-emerald-50/60 ring-2 ring-emerald-500/15"
                                                    : "border-border bg-white hover:-translate-y-0.5 hover:border-emerald-200 hover:shadow-md"
                                            }`}
                                        >
                                            <span className="flex items-start gap-3">
                                                <span className="flex size-14 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-border bg-emerald-50">
                                                    {category.image ? (
                                                        // eslint-disable-next-line @next/next/no-img-element
                                                        <img
                                                            src={category.image}
                                                            alt={category.name}
                                                            className="size-full object-cover transition-transform duration-300 group-hover:scale-105"
                                                        />
                                                    ) : (
                                                        <ImageOff
                                                            size={18}
                                                            className="text-emerald-700"
                                                        />
                                                    )}
                                                </span>

                                                <span className="min-w-0 flex-1">
                                                    <span className="block truncate text-sm font-semibold text-forest">
                                                        {category.name}
                                                    </span>

                                                    <span className="mt-1 line-clamp-2 block text-xs leading-5 text-muted-foreground">
                                                        {category.description}
                                                    </span>

                                                    <span className="mt-2 block text-xs font-bold text-emerald-700">
                                                        ৳
                                                        {category.pricePerKg.toLocaleString(
                                                            "en-BD"
                                                        )}{" "}
                                                        / kg
                                                    </span>
                                                </span>

                                                <span
                                                    className={`flex size-5 shrink-0 items-center justify-center rounded-full border ${
                                                        isSelected
                                                            ? "border-emerald-600 bg-emerald-600 text-white"
                                                            : "border-border bg-white text-transparent"
                                                    }`}
                                                >
                                                    <Check size={12} />
                                                </span>
                                            </span>

                                            {category.acceptedWaste.length >
                                                0 && (
                                                <span className="mt-3 flex flex-wrap gap-1">
                                                    {category.acceptedWaste
                                                        .slice(0, 3)
                                                        .map((waste) => (
                                                            <span
                                                                key={waste}
                                                                className="rounded-md bg-white px-1.5 py-0.5 text-[10px] font-medium text-emerald-800 ring-1 ring-emerald-100"
                                                            >
                                                                {waste}
                                                            </span>
                                                        ))}

                                                    {category.acceptedWaste
                                                        .length > 3 && (
                                                        <span className="rounded-md bg-muted px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground">
                                                            +
                                                            {category
                                                                .acceptedWaste
                                                                .length -
                                                                3}{" "}
                                                            more
                                                        </span>
                                                    )}
                                                </span>
                                            )}
                                        </button>
                                    );
                                })}
                            </div>
                        )}

                        <FieldError message={fieldErrors.categories} />

                        {selectedCategories.length > 0 && (
                            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-cream/70 px-3.5 py-2.5 text-xs">
                                <span className="font-medium text-muted-foreground">
                                    <span className="font-bold text-forest">
                                        {selectedCategories.length}
                                    </span>{" "}
                                    categories selected
                                </span>

                                <span className="font-semibold text-forest">
                                    Estimated total{" "}
                                    {formatCurrency(estimatedTotal)}
                                </span>
                            </div>
                        )}

                        <div className="mt-6 flex justify-end border-t border-border pt-4">
                            <button
                                type="button"
                                onClick={goNext}
                                className="inline-flex h-11 items-center gap-2 rounded-xl bg-forest px-5 text-sm font-semibold text-white transition-colors hover:bg-[#1B6747]"
                            >
                                Continue
                                <ArrowRight size={16} />
                            </button>
                        </div>
                    </StepSection>
                )}

                {step === 2 && (
                    <StepSection
                        icon={<Scale size={17} />}
                        title="Estimated Waste Quantity"
                        description="Enter an estimated weight for each category. Optional notes and waste photos help the operator prepare."
                    >
                        {selectedCategories.length === 0 ? (
                            <div className="rounded-xl border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
                                Select at least one category first.
                            </div>
                        ) : (
                            <div className="space-y-4">
                                {selectedCategories.map((category) => {
                                    const input =
                                        itemInputs[category._id] ??
                                        EMPTY_ITEM_INPUT;

                                    return (
                                        <div
                                            key={category._id}
                                            className="rounded-2xl border border-border/70 p-4"
                                        >
                                            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                                                <div className="flex min-w-0 items-center gap-2.5">
                                                    <span className="flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-border bg-emerald-50">
                                                        {category.image ? (
                                                            // eslint-disable-next-line @next/next/no-img-element
                                                            <img
                                                                src={
                                                                    category.image
                                                                }
                                                                alt={
                                                                    category.name
                                                                }
                                                                className="size-full object-cover"
                                                            />
                                                        ) : (
                                                            <ImageOff
                                                                size={15}
                                                                className="text-emerald-700"
                                                            />
                                                        )}
                                                    </span>

                                                    <div className="min-w-0">
                                                        <p className="truncate text-sm font-semibold text-forest">
                                                            {category.name}
                                                        </p>

                                                        <p className="text-[11px] text-muted-foreground">
                                                            ৳
                                                            {category.pricePerKg.toLocaleString(
                                                                "en-BD"
                                                            )}{" "}
                                                            per kg
                                                        </p>
                                                    </div>
                                                </div>

                                                <p className="text-sm font-bold text-forest">
                                                    Line estimate:{" "}
                                                    {formatCurrency(
                                                        getLineTotal(category)
                                                    )}
                                                </p>
                                            </div>

                                            <div className="mt-4 grid gap-4 lg:grid-cols-2">
                                                <div className="space-y-1.5">
                                                    <label
                                                        htmlFor={`weight-${category._id}`}
                                                        className="text-xs font-semibold text-forest"
                                                    >
                                                        Estimated Weight
                                                        (kg) *
                                                    </label>

                                                    <input
                                                        id={`weight-${category._id}`}
                                                        type="number"
                                                        inputMode="decimal"
                                                        min="0.01"
                                                        step="0.01"
                                                        required
                                                        value={
                                                            input.estimatedWeight
                                                        }
                                                        onChange={(event) =>
                                                            updateItemInput(
                                                                category._id,
                                                                {
                                                                    estimatedWeight:
                                                                        event
                                                                            .target
                                                                            .value,
                                                                }
                                                            )
                                                        }
                                                        aria-invalid={Boolean(
                                                            fieldErrors[
                                                                `item.${category._id}.weight`
                                                            ]
                                                        )}
                                                        placeholder="e.g. 2.5"
                                                        className="h-11 w-full rounded-xl border border-border bg-white px-3.5 text-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/10"
                                                    />

                                                    <FieldError
                                                        message={
                                                            fieldErrors[
                                                                `item.${category._id}.weight`
                                                            ]
                                                        }
                                                    />
                                                </div>

                                                <ImageUploadField
                                                    id={`image-${category._id}`}
                                                    label="Waste Image (optional)"
                                                    value={input.wasteImage}
                                                    onChange={(value) =>
                                                        updateItemInput(
                                                            category._id,
                                                            {
                                                                wasteImage:
                                                                    value,
                                                            }
                                                        )
                                                    }
                                                    onUpload={uploadWasteImage}
                                                    disabled={isSubmitting}
                                                    errorMessage={
                                                        fieldErrors[
                                                            `item.${category._id}.image`
                                                        ]
                                                    }
                                                    helpText="Upload a photo of this waste, or paste a public image URL."
                                                />
                                            </div>

                                            <div className="mt-4 space-y-1.5">
                                                <label
                                                    htmlFor={`description-${category._id}`}
                                                    className="text-xs font-semibold text-forest"
                                                >
                                                    Waste Description
                                                    (optional)
                                                </label>

                                                <textarea
                                                    id={`description-${category._id}`}
                                                    value={
                                                        input.description
                                                    }
                                                    onChange={(event) =>
                                                        updateItemInput(
                                                            category._id,
                                                            {
                                                                description:
                                                                    event
                                                                        .target
                                                                        .value,
                                                            }
                                                        )
                                                    }
                                                    maxLength={
                                                        MAX_DESCRIPTION_LENGTH
                                                    }
                                                    rows={2}
                                                    placeholder="e.g. Bottles, containers and packaging..."
                                                    className="w-full resize-none rounded-xl border border-border bg-white px-3.5 py-2.5 text-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/10"
                                                />

                                                <div className="flex items-center justify-between">
                                                    <FieldError
                                                        message={
                                                            fieldErrors[
                                                                `item.${category._id}.description`
                                                            ]
                                                        }
                                                    />

                                                    <span className="ml-auto text-[10px] text-muted-foreground">
                                                        {
                                                            input.description
                                                                .length
                                                        }
                                                        /
                                                        {
                                                            MAX_DESCRIPTION_LENGTH
                                                        }
                                                    </span>
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })}

                                <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-forest px-4 py-3 text-white">
                                    <span className="text-xs font-medium text-emerald-100">
                                        Estimated collection fee
                                    </span>

                                    <span className="text-lg font-bold">
                                        {formatCurrency(estimatedTotal)}
                                    </span>
                                </div>
                            </div>
                        )}

                        <div className="mt-6 flex flex-col-reverse gap-3 border-t border-border pt-4 sm:flex-row sm:justify-between">
                            <button
                                type="button"
                                onClick={goBack}
                                className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-border px-5 text-sm font-semibold text-foreground transition-colors hover:bg-muted"
                            >
                                <ArrowLeft size={16} />
                                Back
                            </button>

                            <button
                                type="button"
                                onClick={goNext}
                                className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-forest px-5 text-sm font-semibold text-white transition-colors hover:bg-[#1B6747]"
                            >
                                Continue
                                <ArrowRight size={16} />
                            </button>
                        </div>
                    </StepSection>
                )}

                {step === 3 && (
                    <StepSection
                        icon={<MapPin size={17} />}
                        title="Pickup Information"
                        description="Tell us where to collect the waste and when you would like the pickup."
                    >
                        <div className="space-y-5">
                            <div className="space-y-1.5">
                                <label
                                    htmlFor="pickup-address"
                                    className="text-sm font-semibold text-forest"
                                >
                                    Pickup Address *
                                </label>

                                <textarea
                                    id="pickup-address"
                                    required
                                    minLength={10}
                                    maxLength={300}
                                    rows={3}
                                    value={pickupAddress}
                                    onChange={(event) =>
                                        setPickupAddress(event.target.value)
                                    }
                                    aria-invalid={Boolean(
                                        fieldErrors.pickupAddress
                                    )}
                                    placeholder="House, road, block and any landmark..."
                                    className="w-full resize-y rounded-xl border border-border bg-white px-3.5 py-2.5 text-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/10"
                                />

                                <div className="flex items-center justify-between">
                                    <FieldError
                                        message={fieldErrors.pickupAddress}
                                    />

                                    <span className="ml-auto text-[10px] text-muted-foreground">
                                        {pickupAddress.length}/300
                                    </span>
                                </div>
                            </div>

                            <div className="space-y-1.5">
                                <label
                                    htmlFor="service-area"
                                    className="text-sm font-semibold text-forest"
                                >
                                    City / Service Area *
                                </label>

                                {isCatalogLoading ? (
                                    <div className="flex h-11 items-center gap-2 rounded-xl border border-border bg-white px-3.5 text-sm text-muted-foreground">
                                        <LoaderCircle
                                            size={15}
                                            className="animate-spin"
                                        />
                                        Loading active areas...
                                    </div>
                                ) : areas.length === 0 ? (
                                    <p className="rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-3 text-sm text-amber-800">
                                        No active service area is available
                                        right now. Please try again later.
                                    </p>
                                ) : (
                                    <select
                                        id="service-area"
                                        required
                                        value={serviceAreaId}
                                        onChange={(event) =>
                                            setServiceAreaId(
                                                event.target.value
                                            )
                                        }
                                        aria-invalid={Boolean(
                                            fieldErrors.serviceAreaId
                                        )}
                                        className="h-11 w-full rounded-xl border border-border bg-white px-3 text-sm font-medium text-forest outline-none transition-colors focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/10"
                                    >
                                        <option value="">
                                            Select a city / area...
                                        </option>

                                        {areasByCity.map(
                                            ([city, cityAreas]) => (
                                                <optgroup
                                                    key={city}
                                                    label={city}
                                                >
                                                    {cityAreas.map((area) => (
                                                        <option
                                                            key={area.id}
                                                            value={area.id}
                                                        >
                                                            {area.name} —{" "}
                                                            {area.city}
                                                        </option>
                                                    ))}
                                                </optgroup>
                                            )
                                        )}
                                    </select>
                                )}

                                <FieldError
                                    message={fieldErrors.serviceAreaId}
                                />
                            </div>

                            <div className="grid gap-4 sm:grid-cols-2">
                                <div className="space-y-1.5">
                                    <label
                                        htmlFor="pickup-date"
                                        className="text-sm font-semibold text-forest"
                                    >
                                        Preferred Pickup Date *
                                    </label>

                                    <input
                                        id="pickup-date"
                                        type="date"
                                        required
                                        min={getTodayInputValue()}
                                        value={preferredPickupDate}
                                        onChange={(event) =>
                                            setPreferredPickupDate(
                                                event.target.value
                                            )
                                        }
                                        aria-invalid={Boolean(
                                            fieldErrors.preferredPickupDate
                                        )}
                                        className="h-11 w-full rounded-xl border border-border bg-white px-3.5 text-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/10"
                                    />

                                    <FieldError
                                        message={
                                            fieldErrors.preferredPickupDate
                                        }
                                    />
                                </div>

                                <div className="space-y-1.5">
                                    <label
                                        htmlFor="pickup-time"
                                        className="text-sm font-semibold text-forest"
                                    >
                                        Preferred Time Slot *
                                    </label>

                                    <select
                                        id="pickup-time"
                                        required
                                        value={preferredPickupTime}
                                        onChange={(event) =>
                                            setPreferredPickupTime(
                                                event.target.value as
                                                    | PickupTimeSlot
                                                    | ""
                                            )
                                        }
                                        aria-invalid={Boolean(
                                            fieldErrors.preferredPickupTime
                                        )}
                                        className="h-11 w-full rounded-xl border border-border bg-white px-3 text-sm font-medium text-forest outline-none transition-colors focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/10"
                                    >
                                        <option value="">
                                            Select a time slot...
                                        </option>

                                        {PICKUP_TIME_SLOTS.map((slot) => (
                                            <option
                                                key={slot}
                                                value={slot}
                                            >
                                                {slot}
                                            </option>
                                        ))}
                                    </select>

                                    <FieldError
                                        message={
                                            fieldErrors.preferredPickupTime
                                        }
                                    />
                                </div>
                            </div>

                            <div className="space-y-1.5">
                                <label
                                    htmlFor="pickup-instructions"
                                    className="text-sm font-semibold text-forest"
                                >
                                    Additional Instructions (optional)
                                </label>

                                <textarea
                                    id="pickup-instructions"
                                    maxLength={MAX_INSTRUCTIONS_LENGTH}
                                    rows={3}
                                    value={pickupInstructions}
                                    onChange={(event) =>
                                        setPickupInstructions(
                                            event.target.value
                                        )
                                    }
                                    placeholder="Gate code, floor, best entrance, or anything the operator should know..."
                                    className="w-full resize-y rounded-xl border border-border bg-white px-3.5 py-2.5 text-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/10"
                                />

                                <div className="flex items-center justify-between">
                                    <FieldError
                                        message={
                                            fieldErrors.pickupInstructions
                                        }
                                    />

                                    <span className="ml-auto text-[10px] text-muted-foreground">
                                        {pickupInstructions.length}/
                                        {MAX_INSTRUCTIONS_LENGTH}
                                    </span>
                                </div>
                            </div>
                        </div>

                        <div className="mt-6 flex flex-col-reverse gap-3 border-t border-border pt-4 sm:flex-row sm:justify-between">
                            <button
                                type="button"
                                onClick={goBack}
                                className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-border px-5 text-sm font-semibold text-foreground transition-colors hover:bg-muted"
                            >
                                <ArrowLeft size={16} />
                                Back
                            </button>

                            <button
                                type="button"
                                onClick={goNext}
                                className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-forest px-5 text-sm font-semibold text-white transition-colors hover:bg-[#1B6747]"
                            >
                                Review Request
                                <ArrowRight size={16} />
                            </button>
                        </div>
                    </StepSection>
                )}

                {step === 4 && (
                    <StepSection
                        icon={<ClipboardList size={17} />}
                        title="Review Your Request"
                        description="Check everything before submitting. The final fee estimate is recalculated securely by the server."
                    >
                        <div className="space-y-4">
                            <div className="rounded-2xl border border-border/70">
                                <div className="flex items-center justify-between gap-2 border-b border-border px-4 py-3">
                                    <p className="flex items-center gap-2 text-sm font-bold text-forest">
                                        <Recycle
                                            size={15}
                                            className="text-emerald-600"
                                        />
                                        Waste Categories
                                    </p>

                                    <button
                                        type="button"
                                        onClick={() => goToStep(2)}
                                        className="text-xs font-semibold text-emerald-700 hover:underline"
                                    >
                                        Edit
                                    </button>
                                </div>

                                <div className="divide-y divide-border/70">
                                    {selectedCategories.map((category) => {
                                        const input =
                                            itemInputs[category._id] ??
                                            EMPTY_ITEM_INPUT;

                                        return (
                                            <div
                                                key={category._id}
                                                className="flex flex-col gap-1.5 px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
                                            >
                                                <div className="min-w-0">
                                                    <p className="text-sm font-semibold text-forest">
                                                        {category.name}
                                                    </p>

                                                    <p className="mt-0.5 text-xs text-muted-foreground">
                                                        {
                                                            input.estimatedWeight
                                                        }{" "}
                                                        kg ×{" "}
                                                        {formatCurrency(
                                                            category.pricePerKg
                                                        )}
                                                        /kg
                                                        {input.description.trim()
                                                            ? ` · ${input.description.trim()}`
                                                            : ""}
                                                    </p>

                                                    {input.wasteImage.trim() && (
                                                        <a
                                                            href={input.wasteImage.trim()}
                                                            target="_blank"
                                                            rel="noreferrer"
                                                            className="mt-0.5 inline-block text-[11px] font-semibold text-emerald-700 underline underline-offset-2"
                                                        >
                                                            View waste image
                                                        </a>
                                                    )}
                                                </div>

                                                <p className="shrink-0 text-sm font-bold text-forest">
                                                    {formatCurrency(
                                                        getLineTotal(category)
                                                    )}
                                                </p>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>

                            <div className="rounded-2xl border border-border/70">
                                <div className="flex items-center justify-between gap-2 border-b border-border px-4 py-3">
                                    <p className="flex items-center gap-2 text-sm font-bold text-forest">
                                        <MapPin
                                            size={15}
                                            className="text-emerald-600"
                                        />
                                        Pickup Details
                                    </p>

                                    <button
                                        type="button"
                                        onClick={() => goToStep(3)}
                                        className="text-xs font-semibold text-emerald-700 hover:underline"
                                    >
                                        Edit
                                    </button>
                                </div>

                                <div className="grid gap-4 px-4 py-3 sm:grid-cols-2">
                                    <div className="sm:col-span-2">
                                        <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                                            Address
                                        </p>
                                        <p className="mt-0.5 text-sm text-foreground">
                                            {pickupAddress || "Not provided"}
                                        </p>
                                    </div>

                                    <div>
                                        <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                                            Service Area
                                        </p>
                                        <p className="mt-0.5 text-sm text-foreground">
                                            {selectedArea
                                                ? `${selectedArea.name}, ${selectedArea.city}`
                                                : "Not selected"}
                                        </p>
                                    </div>

                                    <div>
                                        <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                                            Preferred Date
                                        </p>
                                        <p className="mt-0.5 text-sm text-foreground">
                                            {formatPickupDate(
                                                preferredPickupDate
                                            )}
                                        </p>
                                    </div>

                                    <div>
                                        <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                                            Time Slot
                                        </p>
                                        <p className="mt-0.5 text-sm text-foreground">
                                            {preferredPickupTime ||
                                                "Not selected"}
                                        </p>
                                    </div>

                                    <div>
                                        <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                                            Instructions
                                        </p>
                                        <p className="mt-0.5 text-sm text-foreground">
                                            {pickupInstructions ||
                                                "None provided"}
                                        </p>
                                    </div>
                                </div>
                            </div>

                            <div className="rounded-2xl bg-forest p-5 text-white">
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                    <div>
                                        <p className="text-xs font-medium uppercase tracking-wider text-emerald-200">
                                            Total Estimated Fee
                                        </p>

                                        <p className="mt-1 text-3xl font-bold tracking-tight">
                                            {formatCurrency(estimatedTotal)}
                                        </p>
                                    </div>

                                    <div className="text-right">
                                        <p className="text-xs text-emerald-100">
                                            {selectedCategories.length}{" "}
                                            categories ·{" "}
                                            {formatWeight(
                                                selectedCategories.reduce(
                                                    (total, category) =>
                                                        total +
                                                        parseWeight(
                                                            itemInputs[
                                                                category._id
                                                            ]
                                                                ?.estimatedWeight ??
                                                                ""
                                                        ),
                                                    0
                                                )
                                            )}
                                        </p>

                                        <p className="mt-1 text-[11px] text-emerald-100/70">
                                            Final estimate is calculated on
                                            the server.
                                        </p>
                                    </div>
                                </div>
                            </div>

                        </div>

                        <div className="mt-6 flex flex-col-reverse gap-3 border-t border-border pt-4 sm:flex-row sm:justify-between">
                            <button
                                type="button"
                                onClick={goBack}
                                className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-border px-5 text-sm font-semibold text-foreground transition-colors hover:bg-muted"
                            >
                                <ArrowLeft size={16} />
                                Back
                            </button>

                            <button
                                type="button"
                                onClick={goNext}
                                className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-forest px-5 text-sm font-semibold text-white transition-colors hover:bg-[#1B6747]"
                            >
                                Continue to Submit
                                <ArrowRight size={16} />
                            </button>
                        </div>
                    </StepSection>
                )}

                {step === 5 && (
                    <StepSection
                        icon={<Truck size={17} />}
                        title="Submit Your Request"
                        description="One final confirmation. Submitting creates the request and sends it to the Admin team for review."
                    >
                        <div className="space-y-4">
                            <div className="rounded-2xl border border-emerald-100 bg-emerald-50/50 p-4 sm:p-5">
                                <div className="flex flex-wrap items-center justify-between gap-3">
                                    <div>
                                        <p className="text-[11px] font-semibold uppercase tracking-wider text-emerald-700">
                                            Total Estimated Fee
                                        </p>

                                        <p className="mt-1 text-3xl font-bold tracking-tight text-forest">
                                            {formatCurrency(estimatedTotal)}
                                        </p>
                                    </div>

                                    <div className="text-right text-xs text-muted-foreground">
                                        <p>
                                            {selectedCategories.length}{" "}
                                            categories ·{" "}
                                            {formatWeight(
                                                selectedCategories.reduce(
                                                    (total, category) =>
                                                        total +
                                                        parseWeight(
                                                            itemInputs[
                                                                category._id
                                                            ]
                                                                ?.estimatedWeight ??
                                                                ""
                                                        ),
                                                    0
                                                )
                                            )}
                                        </p>

                                        <p className="mt-1">
                                            {selectedArea
                                                ? `${selectedArea.name}, ${selectedArea.city}`
                                                : "No service area"}
                                        </p>

                                        <p className="mt-0.5">
                                            {formatPickupDate(
                                                preferredPickupDate
                                            )}{" "}
                                            ·{" "}
                                            {preferredPickupTime ||
                                                "No time slot"}
                                        </p>
                                    </div>
                                </div>
                            </div>

                            <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-3.5">
                                <p className="flex items-start gap-2 text-xs leading-5 text-amber-800">
                                    <AlertCircle
                                        size={15}
                                        className="mt-0.5 shrink-0"
                                    />
                                    By submitting, you confirm the pickup
                                    address, selected categories and
                                    estimated weights are correct. The
                                    final estimated fee is recalculated from
                                    the current Admin pricing on the server.
                                </p>
                            </div>

                            {submitError && (
                                <div
                                    role="alert"
                                    className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-3 text-sm leading-6 text-red-700"
                                >
                                    <AlertCircle
                                        size={16}
                                        className="mt-0.5 shrink-0"
                                    />
                                    {submitError}
                                </div>
                            )}
                        </div>

                        <div className="mt-6 flex flex-col-reverse gap-3 border-t border-border pt-4 sm:flex-row sm:justify-between">
                            <button
                                type="button"
                                onClick={goBack}
                                disabled={isSubmitting}
                                className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-border px-5 text-sm font-semibold text-foreground transition-colors hover:bg-muted disabled:opacity-50"
                            >
                                <ArrowLeft size={16} />
                                Back to Review
                            </button>

                            <button
                                type="button"
                                onClick={() => void handleSubmit()}
                                disabled={isSubmitting}
                                className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-forest px-5 text-sm font-semibold text-white transition-colors hover:bg-[#1B6747] disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                {isSubmitting ? (
                                    <LoaderCircle
                                        size={16}
                                        className="animate-spin"
                                    />
                                ) : (
                                    <Truck size={16} />
                                )}

                                {isSubmitting
                                    ? "Submitting..."
                                    : "Confirm & Submit Request"}
                            </button>
                        </div>
                    </StepSection>
                )}
            </div>

            <p className="flex items-center justify-center gap-1.5 pb-2 text-[11px] text-muted-foreground">
                <Wallet size={12} />
                Prices are set by Admin and recalculated on the server at
                submission.
            </p>
        </div>
    );
}
