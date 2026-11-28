import { flexRender, type Row } from "@tanstack/react-table";
import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { type TableComponents, TableVirtuoso } from "react-virtuoso";
import type { UseTableProps, useTable } from "../../hooks/useTable.js";
import TableHeader from "./TableHeader.js";

const tableComponents: TableComponents<Row<unknown>, boolean> = {
    Table: function ScrollableTable({ style, context: showTopScrollbar, ...props }) {
        const { t } = useTranslation("common");
        const top = useRef<HTMLDivElement>(null);
        const bottom = useRef<HTMLDivElement>(null);
        const bottomEdge = useRef<HTMLDivElement>(null);
        const [scrollWidth, setScrollWidth] = useState(0);
        const [bottomVisible, setBottomVisible] = useState(true);
        const showTop = showTopScrollbar && scrollWidth > 0 && !bottomVisible;

        useEffect(() => {
            const scroller = bottom.current;
            const table = scroller?.firstElementChild;
            if (!showTopScrollbar || !scroller || !table) {
                return;
            }

            const update = () => setScrollWidth(scroller.scrollWidth > scroller.clientWidth ? scroller.scrollWidth : 0);
            const observer = new ResizeObserver(update);
            observer.observe(scroller);
            observer.observe(table);
            update();
            return () => observer.disconnect();
        }, [showTopScrollbar]);

        useEffect(() => {
            const edge = bottomEdge.current;
            if (!showTopScrollbar || !edge) {
                return;
            }

            const observer = new IntersectionObserver((entries) => {
                const entry = entries.at(-1);
                if (entry) setBottomVisible(entry.isIntersecting);
            });
            observer.observe(edge);
            return () => observer.disconnect();
        }, [showTopScrollbar]);

        useEffect(() => {
            if (showTop && top.current && bottom.current) {
                top.current.scrollLeft = bottom.current.scrollLeft;
            }
        }, [showTop]);

        return (
            <>
                {showTop && (
                    <section
                        ref={top}
                        aria-label={t(($) => $.columns)}
                        // biome-ignore lint/a11y/noNoninteractiveTabindex: the overflow region must be focusable for keyboard scrolling
                        tabIndex={0}
                        className="mb-1 overflow-x-auto overflow-y-hidden rounded-field"
                        onScroll={(event) => {
                            if (bottom.current && bottom.current.scrollLeft !== event.currentTarget.scrollLeft) {
                                bottom.current.scrollLeft = event.currentTarget.scrollLeft;
                            }
                        }}
                    >
                        <div className="h-1 bg-base-content/10 pointer-coarse:h-5" style={{ width: scrollWidth }} />
                    </section>
                )}
                <div
                    ref={bottom}
                    className="overflow-x-auto overflow-y-hidden"
                    onScroll={
                        showTopScrollbar
                            ? (event) => {
                                  if (top.current && top.current.scrollLeft !== event.currentTarget.scrollLeft) {
                                      top.current.scrollLeft = event.currentTarget.scrollLeft;
                                  }
                              }
                            : undefined
                    }
                >
                    <table {...props} className="table table-sm mb-5 min-w-full" style={{ ...style, tableLayout: "fixed" }} />
                </div>
                {showTopScrollbar && <div ref={bottomEdge} aria-hidden="true" className="h-px" />}
            </>
        );
    },
    TableHead: ({ context, children, style, ...props }) => <thead {...props}>{children}</thead>,
    TableRow: ({ item, context, ...props }) => (
        <tr
            {...props}
            className={`${props["data-index"] % 2 === 1 ? "bg-base-content/3" : ""} hover:bg-primary/8 focus-within:bg-primary/8 motion-safe:transition-colors motion-safe:duration-300 motion-safe:ease-in-out`}
        >
            {item.getVisibleCells().map((cell) => (
                <td key={cell.id}>{flexRender(cell.column.columnDef.cell, cell.getContext())}</td>
            ))}
        </tr>
    ),
};

interface TableProps<T> extends Pick<UseTableProps<T>, "id">, ReturnType<typeof useTable<T>> {
    showTopScrollbar?: boolean;
}

export default function Table<T>({ id, table, showTopScrollbar = false }: TableProps<T>) {
    return (
        <>
            <TableHeader key={id} id={id} table={table} />

            <TableVirtuoso<Row<T>, boolean>
                useWindowScroll
                context={showTopScrollbar}
                id={id}
                className="mt-1.5"
                data={table.getRowModel().rows}
                components={tableComponents as TableComponents<Row<T>, boolean>}
                defaultItemHeight={73}
                increaseViewportBy={{ top: 100, bottom: 100 }}
                fixedHeaderContent={() =>
                    table.getHeaderGroups().map((group) => (
                        <tr key={group.id} className="bg-base-200">
                            {group.headers.map((header) => {
                                const sorting = header.column.getIsSorted();
                                const sortingText = sorting === "asc" ? " ↑" : sorting === "desc" ? " ↓" : null;

                                return (
                                    <th key={header.id} colSpan={header.colSpan} style={{ width: header.getSize() }}>
                                        {header.isPlaceholder ? null : (
                                            <>
                                                {/** biome-ignore lint/a11y/noStaticElementInteractions: special case */}
                                                <div
                                                    className={
                                                        header.column.getCanSort()
                                                            ? "cursor-pointer select-none whitespace-normal"
                                                            : "whitespace-normal"
                                                    }
                                                    onClick={header.column.getToggleSortingHandler()}
                                                >
                                                    {flexRender(header.column.columnDef.header, header.getContext())}
                                                    {sortingText}
                                                </div>
                                            </>
                                        )}
                                    </th>
                                );
                            })}
                        </tr>
                    ))
                }
            />
        </>
    );
}
