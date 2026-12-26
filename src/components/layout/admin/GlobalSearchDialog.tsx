"use client";

import {
    useCallback,
    useEffect,
    useMemo,
    useRef,
    useState,
    type KeyboardEvent,
} from "react";
import { useRouter } from "next/navigation";
import {
    AlertCircle,
    ArrowRight,
    ClipboardList,
    LoaderCircle,
    MapPin,
    RefreshCw,
    Search,
    Tags,
    UserRound,
    X,
    type LucideIcon,
} from "lucide-react";

import { searchAdminResources } from "@/lib/api/admin-search";
import {
    requestOpenDetails,
    type AdminDetailResource,
} from "@/lib/hooks/use-open-details";

import type { AdminSearchResults } from "@/types/admin-search";

type GlobalSearchDialogProps = {
    onClose: () => void;
};

type SearchResultItem = {
    resource: AdminDetailResource;
    id: string;
    title: string;
    subtitle: string;
    meta: string;
    icon: LucideIcon;
};

type SearchGroup = {
    resource: AdminDetailResource;
    label: string;
    icon: LucideIcon;
};

const SEARCH_GROUPS: SearchGroup[] = [
    {
        resource: "category",
        label: "Waste Categories",
        icon: Tags,
    },
    {
        resource: "operator",
        label: "Operators",
        icon: UserRound,
    },
    {
        resource: "area",
        label: "Collection Areas",
        icon: MapPin,
    },
    {
        resource: "request",
        label: "Collection Requests",
        icon: ClipboardList,
    },
];

const RESOURCE_PATHS: Record<AdminDetailResource, string> = {
    category: "/admin/categories",
    operator: "/admin/operators",
    area: "/admin/areas",
    request: "/admin/requests",
};

const MIN_QUERY_LENGTH = 2;
const SEARCH_DEBOUNCE_MS = 300;

const escapeRegExp = (value: string): string =>
    value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

function HighlightMatch({
    text,
    query,
}: {
    text: string;
    query: string;
}) {
    const trimmedQuery = query.trim();

    if (!trimmedQuery) {
        return <>{text}</>;
    }

    const parts = text.split(
        new RegExp(`(${escapeRegExp(trimmedQuery)})`, "ig")
    );

    return (
        <>
            {parts.map((part, index) =>
                part.toLowerCase() === trimmedQuery.toLowerCase() ? (
                    <mark
                        key={`${part}-${index}`}
                        className="rounded bg-amber-100 px-0.5 text-inherit"
                    >
                        {part}
                    </mark>
                ) : (
                    <span key={`${part}-${index}`}>{part}</span>
                )
            )}
        </>
    );
}

export default function GlobalSearchDialog({
    onClose,
}: GlobalSearchDialogProps) {
    const router = useRouter();

    const [query, setQuery] = useState("");
    const [debouncedQuery, setDebouncedQuery] = useState("");
    const [results, setResults] = useState<AdminSearchResults | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [errorMessage, setErrorMessage] = useState("");
    const [activeIndex, setActiveIndex] = useState(-1);
    const [reloadKey, setReloadKey] = useState(0);

    const inputRef = useRef<HTMLInputElement>(null);
    // Incremented on every input change so late responses cannot overwrite
    // results for a newer query.
    const searchSequenceRef = useRef(0);

    // Focus the input as soon as the palette opens
    useEffect(() => {
        inputRef.current?.focus();
    }, []);

    // Prevent background scrolling while the palette is open
    useEffect(() => {
        const previousOverflow = document.body.style.overflow;

        document.body.style.overflow = "hidden";

        return () => {
            document.body.style.overflow = previousOverflow;
        };
    }, []);

    // Debounce typing so each keystroke does not hit the API
    useEffect(() => {
        const timeout = window.setTimeout(() => {
            setDebouncedQuery(query.trim());
        }, SEARCH_DEBOUNCE_MS);

        return () => window.clearTimeout(timeout);
    }, [query]);

    useEffect(() => {
        if (debouncedQuery.length < MIN_QUERY_LENGTH) {
            return;
        }

        let isCancelled = false;
        const controller = new AbortController();
        const sequence = searchSequenceRef.current;

        const isCurrentRequest = (): boolean =>
            !isCancelled && sequence === searchSequenceRef.current;

        const runSearch = async () => {
            setIsLoading(true);
            setErrorMessage("");

            try {
                const response = await searchAdminResources(
                    debouncedQuery,
                    controller.signal
                );

                if (isCurrentRequest()) {
                    setResults(response.data);
                    setActiveIndex(-1);
                }
            } catch (error) {
                if (!isCurrentRequest()) {
                    return;
                }

                if (
                    error instanceof DOMException &&
                    error.name === "AbortError"
                ) {
                    return;
                }

                setResults(null);
                setErrorMessage(
                    error instanceof Error
                        ? error.message
                        : "Unable to search right now."
                );
            } finally {
                if (isCurrentRequest()) {
                    setIsLoading(false);
                }
            }
        };

        void runSearch();

        return () => {
            isCancelled = true;
            controller.abort();
        };
    }, [debouncedQuery, reloadKey]);

    const flatItems = useMemo<SearchResultItem[]>(() => {
        if (!results) {
            return [];
        }

        return [
            ...results.categories.map((category) => ({
                resource: "category" as const,
                id: category.id,
                title: category.name,
                subtitle: category.description,
                meta: `৳${category.pricePerKg.toLocaleString("en-BD")}/kg · ${
                    category.isActive ? "Active" : "Inactive"
                }`,
                icon: Tags,
            })),
            ...results.operators.map((operator) => ({
                resource: "operator" as const,
                id: operator.id,
                title: operator.name,
                subtitle: operator.email,
                meta: `${operator.phoneNumber || "No phone"} · ${
                    operator.isActive ? "Active" : "Inactive"
                }`,
                icon: UserRound,
            })),
            ...results.areas.map((area) => ({
                resource: "area" as const,
                id: area.id,
                title: area.name,
                subtitle: area.city,
                meta: area.isActive ? "Active" : "Inactive",
                icon: MapPin,
            })),
            ...results.requests.map((request) => ({
                resource: "request" as const,
                id: request.id,
                title: request.requestNumber,
                subtitle: request.customerName,
                meta: `${request.serviceAreaName}, ${request.serviceAreaCity} · ${request.status}`,
                icon: ClipboardList,
            })),
        ];
    }, [results]);

    const indexedItems = useMemo(
        () =>
            flatItems.map((item, index) => ({
                ...item,
                index,
            })),
        [flatItems]
    );

    const handleQueryChange = (value: string) => {
        searchSequenceRef.current += 1;

        setQuery(value);
        setResults(null);
        setErrorMessage("");
        setActiveIndex(-1);

        // Show the loading state immediately for a valid query; the
        // debounced request below keeps it until the response arrives.
        setIsLoading(value.trim().length >= MIN_QUERY_LENGTH);
    };

    const handleSelect = useCallback(
        (item: SearchResultItem) => {
            onClose();

            // Same-page selections open the existing modal via an event;
            // cross-page selections also carry ?view=<id> for the target.
            requestOpenDetails(item.resource, item.id);

            router.push(
                `${RESOURCE_PATHS[item.resource]}?view=${encodeURIComponent(
                    item.id
                )}`
            );
        },
        [onClose, router]
    );

    const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
        if (event.key === "Escape") {
            event.preventDefault();
            onClose();
            return;
        }

        if (event.key === "ArrowDown") {
            event.preventDefault();
            setActiveIndex((current) =>
                flatItems.length === 0
                    ? -1
                    : (current + 1) % flatItems.length
            );
            return;
        }

        if (event.key === "ArrowUp") {
            event.preventDefault();
            setActiveIndex((current) =>
                flatItems.length === 0
                    ? -1
                    : current <= 0
                      ? flatItems.length - 1
                      : current - 1
            );
            return;
        }

        if (event.key === "Enter" && activeIndex >= 0) {
            const activeItem = flatItems[activeIndex];

            if (activeItem) {
                event.preventDefault();
                handleSelect(activeItem);
            }
        }
    };

    // Keep the keyboard-highlighted result visible
    useEffect(() => {
        if (activeIndex < 0) {
            return;
        }

        document
            .getElementById(`admin-search-result-${activeIndex}`)
            ?.scrollIntoView({ block: "nearest" });
    }, [activeIndex]);

    const trimmedQuery = query.trim();
    const hasQuery = trimmedQuery.length >= MIN_QUERY_LENGTH;
    const hasResults = flatItems.length > 0;

    return (
        <div
            className="fixed inset-0 z-[70] flex items-start justify-center overflow-y-auto bg-black/50 p-3 pt-[5vh] backdrop-blur-sm sm:p-6 sm:pt-[8vh]"
            onMouseDown={(event) => {
                if (event.target === event.currentTarget) {
                    onClose();
                }
            }}
        >
            <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="global-search-title"
                onKeyDown={handleKeyDown}
                className="w-full max-w-2xl overflow-hidden rounded-2xl border border-border bg-white shadow-2xl"
            >
                <h2 id="global-search-title" className="sr-only">
                    Global Admin Search
                </h2>

                {/* Search input */}
                <div className="flex items-center gap-3 border-b border-border px-4 py-3 sm:px-5">
                    <Search
                        size={20}
                        className="shrink-0 text-emerald-600"
                    />

                    <input
                        ref={inputRef}
                        type="text"
                        value={query}
                        onChange={(event) =>
                            handleQueryChange(event.target.value)
                        }
                        placeholder="Search categories, operators, areas, requests..."
                        aria-label="Search all Admin resources"
                        aria-controls="admin-search-results"
                        aria-activedescendant={
                            activeIndex >= 0
                                ? `admin-search-result-${activeIndex}`
                                : undefined
                        }
                        autoComplete="off"
                        spellCheck={false}
                        className="h-11 min-w-0 flex-1 bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground sm:text-base"
                    />

                    {isLoading && (
                        <LoaderCircle
                            size={17}
                            aria-label="Searching"
                            className="shrink-0 animate-spin text-emerald-600"
                        />
                    )}

                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Close search"
                        className="flex size-8 shrink-0 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                    >
                        <X size={17} />
                    </button>
                </div>

                {/* Results */}
                <div
                    id="admin-search-results"
                    role="listbox"
                    aria-label="Search results"
                    className="max-h-[min(60vh,480px)] overflow-y-auto overscroll-contain p-2 sm:p-3"
                >
                    {!hasQuery ? (
                        <div className="flex flex-col items-center justify-center px-4 py-12 text-center">
                            <div className="flex size-12 items-center justify-center rounded-2xl bg-mint text-forest">
                                <Search size={22} />
                            </div>

                            <p className="mt-4 text-sm font-semibold text-forest">
                                Search the Admin workspace
                            </p>

                            <p className="mt-1 max-w-sm text-xs leading-5 text-muted-foreground">
                                Type at least {MIN_QUERY_LENGTH} characters to
                                search waste categories, operators,
                                collection areas and collection requests.
                            </p>
                        </div>
                    ) : isLoading && !hasResults ? (
                        <div
                            role="status"
                            className="flex flex-col items-center justify-center px-4 py-12 text-center"
                        >
                            <LoaderCircle
                                size={26}
                                className="animate-spin text-emerald-600"
                            />

                            <p className="mt-3 text-sm font-medium text-muted-foreground">
                                Searching for “{trimmedQuery}”...
                            </p>
                        </div>
                    ) : errorMessage ? (
                        <div
                            role="alert"
                            className="flex flex-col items-center justify-center px-4 py-10 text-center"
                        >
                            <div className="flex size-12 items-center justify-center rounded-2xl bg-red-50 text-red-600">
                                <AlertCircle size={22} />
                            </div>

                            <p className="mt-4 text-sm font-semibold text-forest">
                                Search failed
                            </p>

                            <p className="mt-1 max-w-sm text-xs leading-5 text-muted-foreground">
                                {errorMessage}
                            </p>

                            <button
                                type="button"
                                onClick={() =>
                                    setReloadKey((key) => key + 1)
                                }
                                className="mt-4 inline-flex h-9 items-center gap-2 rounded-lg border border-border px-3 text-xs font-semibold text-forest transition-colors hover:bg-mint"
                            >
                                <RefreshCw size={14} />
                                Try again
                            </button>
                        </div>
                    ) : !hasResults ? (
                        <div className="flex flex-col items-center justify-center px-4 py-12 text-center">
                            <div className="flex size-12 items-center justify-center rounded-2xl bg-cream text-muted-foreground">
                                <Search size={22} />
                            </div>

                            <p className="mt-4 text-sm font-semibold text-forest">
                                No results found
                            </p>

                            <p className="mt-1 max-w-sm text-xs leading-5 text-muted-foreground">
                                Nothing matched “{trimmedQuery}”. Try a
                                different category name, operator, area or
                                request number.
                            </p>
                        </div>
                    ) : (
                        <div className="space-y-3">
                            {SEARCH_GROUPS.map((group) => {
                                const groupItems = indexedItems.filter(
                                    (item) =>
                                        item.resource === group.resource
                                );

                                if (groupItems.length === 0) {
                                    return null;
                                }

                                const GroupIcon = group.icon;

                                return (
                                    <section
                                        key={group.resource}
                                        role="group"
                                        aria-label={group.label}
                                    >
                                        <div className="flex items-center justify-between gap-2 px-2 py-1.5">
                                            <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                                                <GroupIcon
                                                    size={12}
                                                    className="text-emerald-600"
                                                />
                                                {group.label}
                                            </p>

                                            <span className="rounded-full bg-cream px-2 py-0.5 text-[10px] font-semibold text-muted-foreground">
                                                {groupItems.length}
                                            </span>
                                        </div>

                                        <div className="space-y-1">
                                            {groupItems.map((item) => {
                                                const ItemIcon = item.icon;
                                                const isActive =
                                                    item.index ===
                                                    activeIndex;

                                                return (
                                                    <button
                                                        key={`${item.resource}-${item.id}`}
                                                        id={`admin-search-result-${item.index}`}
                                                        type="button"
                                                        role="option"
                                                        aria-selected={
                                                            isActive
                                                        }
                                                        onClick={() =>
                                                            handleSelect(
                                                                item
                                                            )
                                                        }
                                                        onMouseEnter={() =>
                                                            setActiveIndex(
                                                                item.index
                                                            )
                                                        }
                                                        className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors ${
                                                            isActive
                                                                ? "bg-emerald-50 text-forest"
                                                                : "hover:bg-cream/70"
                                                        }`}
                                                    >
                                                        <span
                                                            className={`flex size-9 shrink-0 items-center justify-center rounded-lg ${
                                                                isActive
                                                                    ? "bg-forest text-white"
                                                                    : "bg-emerald-50 text-emerald-700"
                                                            }`}
                                                        >
                                                            <ItemIcon
                                                                size={16}
                                                            />
                                                        </span>

                                                        <span className="min-w-0 flex-1">
                                                            <span className="block truncate text-sm font-semibold text-forest">
                                                                <HighlightMatch
                                                                    text={
                                                                        item.title
                                                                    }
                                                                    query={
                                                                        trimmedQuery
                                                                    }
                                                                />
                                                            </span>

                                                            <span className="mt-0.5 block truncate text-xs text-muted-foreground">
                                                                <HighlightMatch
                                                                    text={
                                                                        item.subtitle
                                                                    }
                                                                    query={
                                                                        trimmedQuery
                                                                    }
                                                                />
                                                            </span>
                                                        </span>

                                                        <span className="hidden max-w-44 truncate text-right text-[11px] text-muted-foreground sm:block">
                                                            {item.meta}
                                                        </span>

                                                        <ArrowRight
                                                            size={14}
                                                            className={`shrink-0 text-emerald-600 transition-opacity ${
                                                                isActive
                                                                    ? "opacity-100"
                                                                    : "opacity-0"
                                                            }`}
                                                        />
                                                    </button>
                                                );
                                            })}
                                        </div>
                                    </section>
                                );
                            })}
                        </div>
                    )}
                </div>

                {/* Keyboard hints */}
                <div className="hidden items-center justify-between gap-3 border-t border-border bg-cream/30 px-5 py-2.5 text-[11px] text-muted-foreground sm:flex">
                    <div className="flex items-center gap-4">
                        <span className="flex items-center gap-1.5">
                            <kbd className="rounded border border-border bg-white px-1.5 py-0.5 font-sans text-[10px] font-semibold">
                                ↑↓
                            </kbd>
                            Navigate
                        </span>

                        <span className="flex items-center gap-1.5">
                            <kbd className="rounded border border-border bg-white px-1.5 py-0.5 font-sans text-[10px] font-semibold">
                                ↵
                            </kbd>
                            Open
                        </span>

                        <span className="flex items-center gap-1.5">
                            <kbd className="rounded border border-border bg-white px-1.5 py-0.5 font-sans text-[10px] font-semibold">
                                Esc
                            </kbd>
                            Close
                        </span>
                    </div>

                    <span className="flex items-center gap-1.5">
                        <kbd className="rounded border border-border bg-white px-1.5 py-0.5 font-sans text-[10px] font-semibold">
                            Ctrl K
                        </kbd>
                        Toggle
                    </span>
                </div>
            </div>
        </div>
    );
}
