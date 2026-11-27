import { faClose, faFilter, faMagnifyingGlass, faRotateLeft } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { t } from "i18next";
import { type ReactNode, useMemo, useState } from "react";
import type { useTable } from "../../hooks/useTable.js";
import Button from "../Button.js";
import DebouncedInput from "../form-fields/DebouncedInput.js";
import TableFiltersDrawer from "./TableFiltersDrawer.js";

export interface TableSearchProps<T> extends ReturnType<typeof useTable<T>> {
    actions?: ReactNode;
    expandSearch?: boolean;
}

export default function TableSearch<T>({ table, resetFilters, globalFilter, columnFilters, actions, expandSearch }: TableSearchProps<T>) {
    const [drawerOpen, setDrawerOpen] = useState(false);

    const activeFiltersCount = useMemo(() => {
        let count = 0;

        for (const cf of columnFilters) {
            if (cf.value != null && cf.value !== "") {
                count++;
            }
        }

        return count;
    }, [columnFilters]);

    return (
        <div
            data-expand-search={expandSearch || undefined}
            className={`flex flex-row flex-wrap flex-1 items-center gap-x-3 gap-y-2 text-sm${expandSearch ? " min-w-0 max-sm:gap-x-2 max-sm:gap-y-0" : ""}`}
        >
            <div className={`join${expandSearch ? " min-w-0 grow basis-48 max-sm:min-h-12 max-sm:basis-full max-sm:items-center" : ""}`}>
                <label className={`input input-sm join-item ${expandSearch ? "w-auto min-w-0 flex-1" : "min-w-48 lg:min-w-64"}`}>
                    <FontAwesomeIcon icon={faMagnifyingGlass} />
                    <DebouncedInput onChange={table.setGlobalFilter} placeholder={t(($) => $.search)} value={globalFilter} />
                </label>
                <Button
                    item=""
                    onClick={table.setGlobalFilter}
                    className="btn btn-sm btn-square btn-warning btn-outline join-item tooltip-bottom"
                    title={t(($) => $.clear)}
                    disabled={globalFilter == null || globalFilter === ""}
                >
                    <FontAwesomeIcon icon={faClose} />
                </Button>
            </div>
            <div className="drawer drawer-end w-auto">
                <input
                    id="table-filters-drawer"
                    type="checkbox"
                    className="drawer-toggle"
                    checked={drawerOpen}
                    onChange={(event) => setDrawerOpen(event.target.checked)}
                />
                <div className="drawer-content">
                    <div className="join">
                        <label
                            htmlFor="table-filters-drawer"
                            className={`drawer-button btn btn-sm join-item tooltip tooltip-bottom ${expandSearch ? "btn-primary btn-soft" : "btn-info btn-outline"}`}
                            data-tip={t(($) => $.advanced_search)}
                            aria-label={t(($) => $.advanced_search)}
                        >
                            <FontAwesomeIcon icon={faFilter} />
                            <span className={expandSearch ? "max-[25rem]:hidden" : undefined}>{t(($) => $.advanced_search)}</span>
                            {activeFiltersCount > 0 ? <span className="badge badge-info badge-xs">{activeFiltersCount}</span> : null}
                        </label>
                        <Button<void>
                            className="btn btn-sm btn-square btn-warning btn-outline join-item tooltip-bottom"
                            title={t(($) => $.reset)}
                            onClick={() => {
                                resetFilters();
                            }}
                            disabled={activeFiltersCount === 0}
                        >
                            <FontAwesomeIcon icon={faRotateLeft} />
                        </Button>
                    </div>
                </div>
                <div className="drawer-side">
                    <label htmlFor="table-filters-drawer" aria-label="close sidebar" className="drawer-overlay" />
                    <aside className="flex h-dvh w-80 max-w-[100dvw] flex-col bg-base-100">
                        {drawerOpen && (
                            <TableFiltersDrawer
                                columns={table.getAllLeafColumns()}
                                resetFilters={resetFilters}
                                onClose={() => setDrawerOpen(false)}
                            />
                        )}
                    </aside>
                </div>
            </div>
            <div className={expandSearch ? "max-sm:ms-auto" : undefined}>
                <span className="label">
                    {t(($) => $.entries)}: {table.getRowModel().rows.length}
                </span>
            </div>
            {actions}
        </div>
    );
}
