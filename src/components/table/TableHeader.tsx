import { faChevronDown } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import type { Table } from "@tanstack/react-table";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import store2 from "store2";
import { TABLE_COLUMNS_OPEN_KEY } from "../../localStoreConsts.js";

export interface TableHeaderProps<T> {
    id: string;
    table: Table<T>;
}

export default function TableHeader<T>({ id, table }: TableHeaderProps<T>) {
    const { t } = useTranslation("common");
    const storageKey = `${TABLE_COLUMNS_OPEN_KEY}-${id}`;
    const [open, setOpen] = useState(() => store2.get(storageKey, false) === true);

    return (
        <details
            className="group min-w-0 rounded-field border border-base-content/10 bg-base-200/35"
            open={open}
            onToggle={(event) => {
                const next = event.currentTarget.open;
                setOpen(next);
                store2.set(storageKey, next);
            }}
        >
            <summary className="flex cursor-pointer list-none items-center justify-between gap-2 rounded-field px-3 py-2 text-xs font-semibold text-base-content/80 hover:bg-base-200 [&::-webkit-details-marker]:hidden">
                {t(($) => $.columns)}
                <FontAwesomeIcon icon={faChevronDown} className="text-primary motion-safe:transition-transform group-open:rotate-180" />
            </summary>
            <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,10rem),1fr))] gap-x-3 gap-y-1 border-t border-base-content/10 px-3 py-2 text-xs">
                {table.getAllLeafColumns().map((column) =>
                    column.id === "select" ? null : (
                        <label key={column.id} className="flex min-w-0 items-start gap-2 rounded-field px-1 py-1 hover:bg-base-200">
                            <input
                                checked={column.getIsVisible()}
                                disabled={!column.getCanHide()}
                                onChange={column.getToggleVisibilityHandler()}
                                type="checkbox"
                                className="checkbox checkbox-xs mt-0.5 shrink-0"
                            />
                            <span className="min-w-0 wrap-anywhere">
                                {typeof column.columnDef.header === "string" && column.columnDef.header
                                    ? column.columnDef.header
                                    : t(($) => $[column.id as keyof typeof $])}
                            </span>
                        </label>
                    ),
                )}
            </div>
        </details>
    );
}
