import { faCaretDown, faCheck, faFilter, faRotateLeft, faXmark } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import type { Column } from "@tanstack/react-table";
import { type JSX, useEffect, useId, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import Select, { components, type InputProps } from "react-select";
import { REACT_SELECT_DEFAULT_CLASSNAMES } from "../../consts.js";
import type { useTable } from "../../hooks/useTable.js";
import { MULTI_INSTANCE } from "../../store.js";
import Button from "../Button.js";
import DebouncedInput from "../form-fields/DebouncedInput.js";
import PopoverDropdown, { FIELD_DROPDOWN_REVEAL_STYLE, supportsAnchoredPopover } from "../PopoverDropdown.js";

interface FilterProps<T> {
    column: Column<T>;
    label: string;
}

type FilterOption = { value: string; label: string };

function TextFilterInput(props: InputProps<FilterOption, false>) {
    // The filter text stays in the input even after selecting a suggestion.
    return <components.Input {...props} isHidden={false} />;
}

function FilterSelect<T>({ column, label, options, value }: FilterProps<T> & { options: FilterOption[]; value: string }) {
    const { t } = useTranslation("common");
    const id = useId();
    const all = t(($) => $.all);
    const choices = [{ value: "", label: all }, ...options];
    const select = (next: string) => column.setFilterValue(next || undefined);

    if (!supportsAnchoredPopover) {
        return (
            <>
                <label htmlFor={id} className="text-xs font-medium text-base-content/70">
                    {label}
                </label>
                <select id={id} className="select select-sm w-full" value={value} onChange={(event) => select(event.target.value)}>
                    {choices.map((option) => (
                        <option key={option.value} value={option.value}>
                            {option.label}
                        </option>
                    ))}
                </select>
            </>
        );
    }

    return (
        <>
            <span className="text-xs font-medium text-base-content/70">{label}</span>
            <PopoverDropdown
                name={`filter-${id.replaceAll(":", "")}`}
                buttonStyle="btn-sm btn-outline w-full justify-between border-base-content/25"
                buttonChildren={
                    <span className="flex w-full min-w-0 items-center justify-between gap-2">
                        <span className="sr-only">{label}: </span>
                        <span className="truncate">{options.find((option) => option.value === value)?.label ?? (value || all)}</span>
                        <FontAwesomeIcon icon={faCaretDown} />
                    </span>
                }
                dropdownStyle={FIELD_DROPDOWN_REVEAL_STYLE}
            >
                {choices.map((option) => (
                    <li key={option.value}>
                        <button
                            type="button"
                            aria-pressed={option.value === value}
                            className="wrap-anywhere aria-pressed:bg-primary/20"
                            onClick={option.value === value ? undefined : () => select(option.value)}
                        >
                            <FontAwesomeIcon icon={faCheck} className={option.value === value ? "text-primary" : "invisible"} />
                            {option.label}
                        </button>
                    </li>
                ))}
            </PopoverDropdown>
        </>
    );
}

function RangeFilter<T>({ column, label }: FilterProps<T>) {
    const { t } = useTranslation("common");
    const value = column.getFilterValue() as [number, number] | undefined;
    const minMax = column.getFacetedMinMaxValues();
    const min = minMax?.[0];
    const max = minMax?.[1];
    const vMin = Number.isNaN(Number(value?.[0])) ? undefined : value?.[0];
    const vMax = Number.isNaN(Number(value?.[1])) ? undefined : value?.[1];

    return (
        <>
            <span className="text-xs font-medium text-base-content/70">{label}</span>
            <div className="grid grid-cols-2 gap-2">
                <input
                    type="number"
                    aria-label={`${label} — ${t(($) => $.min)}`}
                    className="input input-sm w-full"
                    value={vMin ?? ""}
                    placeholder={min !== undefined ? String(min) : "Min"}
                    min={min !== undefined ? Math.round(Number(min)) : undefined}
                    max={vMax ?? (max !== undefined ? Math.round(Number(max)) : undefined)}
                    onChange={(event) => {
                        column.setFilterValue((old: [number, number]) => {
                            const newMin = Number.parseInt(event.target.value, 10);

                            return [Number.isNaN(newMin) ? undefined : newMin, old?.[1]];
                        });
                    }}
                />
                <input
                    type="number"
                    aria-label={`${label} — ${t(($) => $.max)}`}
                    className="input input-sm w-full"
                    value={vMax ?? ""}
                    placeholder={max !== undefined ? String(max) : "Max"}
                    min={vMin ?? (min !== undefined ? Math.round(Number(min)) : undefined)}
                    max={max !== undefined ? Math.round(Number(max)) : undefined}
                    onChange={(event) => {
                        column.setFilterValue((old: [number, number]) => {
                            const newMax = Number.parseInt(event.target.value, 10);

                            return [old?.[0], Number.isNaN(newMax) ? undefined : newMax];
                        });
                    }}
                />
            </div>
        </>
    );
}

function ArrSelectFilter<T>({ column, label }: FilterProps<T>) {
    const meta = column.columnDef.meta ?? {};
    const rawValue = column.getFilterValue();
    const normValue = rawValue && (typeof rawValue === "string" || typeof rawValue === "number") ? rawValue : undefined;
    const values: FilterOption[] = [];
    // prevent dupe keys (getFacetedUniqueValues doesn't work well with arrays since it appears to just match eq)
    const added = new Set<string>();
    const facetedUniqueValues = column.getFacetedUniqueValues();

    // bypass in case not containing arrays
    if (Array.isArray(facetedUniqueValues.keys().next().value)) {
        for (const [val, occurrences] of column.getFacetedUniqueValues()) {
            if (val != null) {
                for (const entry of val) {
                    if (entry == null || added.has(entry)) {
                        continue;
                    }

                    values.push({ value: String(entry), label: meta.showFacetedOccurrences ? `${entry} (${occurrences})` : String(entry) });
                    added.add(entry);

                    if (meta.maxFacetOptions && values.length >= meta.maxFacetOptions) {
                        break;
                    }
                }
            }
        }

        values.sort((a, b) => a.value.localeCompare(b.value));
    }

    return <FilterSelect column={column} label={label} options={values} value={String(normValue ?? "")} />;
}

function SelectFilter<T>({ column, label }: FilterProps<T>) {
    if (!MULTI_INSTANCE && column.id === "source") {
        return null;
    }

    const meta = column.columnDef.meta ?? {};
    const rawValue = column.getFilterValue();
    const normValue = rawValue && (typeof rawValue === "string" || typeof rawValue === "number") ? rawValue : undefined;
    const values: FilterOption[] = [];

    for (const [val, occurrences] of column.getFacetedUniqueValues()) {
        if (val != null) {
            values.push({ value: String(val), label: meta.showFacetedOccurrences ? `${val} (${occurrences})` : String(val) });

            if (meta.maxFacetOptions && values.length >= meta.maxFacetOptions) {
                break;
            }
        }
    }

    values.sort((a, b) => a.value.localeCompare(b.value));

    return <FilterSelect column={column} label={label} options={values} value={String(normValue ?? "")} />;
}

function TextFilter<T>({ column, label }: FilterProps<T>) {
    const inputId = useId();
    const meta = column.columnDef.meta ?? {};
    const value = column.getFilterValue() as string | undefined;
    const [draft, setDraft] = useState(value ?? "");
    const pendingFilter = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
    const options: FilterOption[] = [];

    useEffect(() => {
        setDraft(value ?? "");
        return () => clearTimeout(pendingFilter.current);
    }, [value]);

    if (meta.textFaceted) {
        for (const [val, occurrences] of column.getFacetedUniqueValues()) {
            if (val != null) {
                options.push({ value: String(val), label: meta.showFacetedOccurrences ? `${val} (${occurrences})` : String(val) });

                if (meta.maxFacetOptions && options.length >= meta.maxFacetOptions) {
                    break;
                }
            }
        }

        options.sort((a, b) => a.value.localeCompare(b.value));
    }

    return (
        <>
            <label htmlFor={inputId} className="text-xs font-medium text-base-content/70">
                {label}
            </label>
            {meta.textFaceted ? (
                <Select<FilterOption>
                    unstyled
                    inputId={inputId}
                    placeholder=""
                    value={null}
                    inputValue={draft}
                    components={{ Input: TextFilterInput }}
                    options={options}
                    openMenuOnFocus
                    tabSelectsValue={false}
                    menuPlacement="auto"
                    menuPosition="fixed"
                    menuPortalTarget={document.body}
                    maxMenuHeight={224}
                    noOptionsMessage={() => null}
                    classNames={{
                        ...REACT_SELECT_DEFAULT_CLASSNAMES,
                        control: () => "input input-sm w-full",
                        menuPortal: () => "z-50!",
                        menu: () =>
                            "w-full! rounded-field border border-primary/45 bg-[color-mix(in_srgb,var(--color-base-200),var(--color-primary)_8%)] text-base-content shadow-lg",
                    }}
                    onInputChange={(input, { action }) => {
                        if (action === "input-change") {
                            setDraft(input);
                            clearTimeout(pendingFilter.current);
                            pendingFilter.current = setTimeout(() => column.setFilterValue(input || undefined), 500);
                        }
                    }}
                    onChange={(option) => {
                        clearTimeout(pendingFilter.current);
                        setDraft(option?.value ?? "");
                        column.setFilterValue(option?.value || undefined);
                    }}
                />
            ) : (
                <DebouncedInput
                    id={inputId}
                    className="input input-sm w-full"
                    value={value ?? ""}
                    onChange={(v) => column.setFilterValue(v || undefined)}
                />
            )}
        </>
    );
}

function BooleanFilter<T>({ column, label }: FilterProps<T>) {
    return (
        <label className="flex items-center justify-between gap-2 rounded-field bg-base-200/60 px-2 py-2 text-sm">
            <span>{label}</span>
            <input
                type="checkbox"
                className="checkbox checkbox-sm"
                checked={Boolean(column.getFilterValue())}
                onChange={(event) => column.setFilterValue(event.target.checked ? true : undefined)}
            />
        </label>
    );
}

interface TableFiltersDrawerProps<T> extends Pick<ReturnType<typeof useTable<T>>, "resetFilters"> {
    columns: Column<T>[];
    onClose: () => void;
}

export default function TableFiltersDrawer<T>({ columns, resetFilters, onClose }: TableFiltersDrawerProps<T>): JSX.Element {
    const { t } = useTranslation("common");
    const [resetVersion, setResetVersion] = useState(0);

    return (
        <>
            <div className="flex items-center gap-2 border-b border-base-content/10 px-4 py-3">
                <FontAwesomeIcon icon={faFilter} className="text-primary" />
                <h2 className="grow text-sm font-semibold">{t(($) => $.advanced_search)}</h2>
                <button type="button" className="btn btn-ghost btn-sm btn-square" aria-label={t(($) => $.close)} onClick={onClose}>
                    <FontAwesomeIcon icon={faXmark} />
                </button>
            </div>
            <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto px-4 py-3">
                {columns.map((col) => {
                    const meta = col.columnDef.meta;

                    if (!meta?.filterVariant) {
                        return null;
                    }

                    const label =
                        typeof col.columnDef.header === "string" && col.columnDef.header
                            ? col.columnDef.header
                            : t(($) => $[col.id as keyof typeof $]);

                    return (
                        <div key={col.id} className="flex flex-col gap-1 empty:hidden">
                            {meta.filterVariant === "range" ? (
                                <RangeFilter column={col} label={label} />
                            ) : meta.filterVariant === "select" ? (
                                <SelectFilter column={col} label={label} />
                            ) : meta.filterVariant === "boolean" ? (
                                <BooleanFilter column={col} label={label} />
                            ) : meta.filterVariant === "arrSelect" ? (
                                <ArrSelectFilter column={col} label={label} />
                            ) : (
                                <TextFilter key={resetVersion} column={col} label={label} />
                            )}
                            {meta.tooltip && <p className="text-xs text-base-content/60">{meta.tooltip}</p>}
                        </div>
                    );
                })}
            </div>
            <div className="border-t border-base-content/10 px-4 py-3">
                <Button
                    className="btn btn-sm btn-soft w-full"
                    onClick={() => {
                        resetFilters();
                        setResetVersion((version) => version + 1);
                    }}
                >
                    <FontAwesomeIcon icon={faRotateLeft} />
                    {t(($) => $.reset)}
                </Button>
            </div>
        </>
    );
}
