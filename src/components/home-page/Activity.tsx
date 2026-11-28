import { memo, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router";
import { useAppStore } from "../../store.js";
import type { Device } from "../../types.js";
import SourceDot from "../SourceDot.js";
import SectionHeading from "./SectionHeading.js";

export interface ActivityProps {
    devices: Record<number, Device[]>;
    maxRows: number;
}

const Activity = memo(({ devices, maxRows }: ActivityProps) => {
    const { t } = useTranslation(["common", "logs"]);
    const recentActivityFeed = useAppStore((state) => state.recentActivityFeed);
    const placeholderRows = useMemo(() => [...new Array(Math.max(0, maxRows - recentActivityFeed.length))], [maxRows, recentActivityFeed.length]);

    return (
        <section className="card border border-base-content/10 bg-base-200/35">
            <div className="card-body @container py-3">
                <SectionHeading>{t(($) => $.recent_activity)}</SectionHeading>
                {recentActivityFeed.length === 0 && (
                    <p className="pointer-events-none absolute inset-x-6 top-1/2 -translate-y-1/2 text-center text-sm text-base-content/60">
                        {t(($) => $.empty_logs_message, { ns: "logs" })}
                    </p>
                )}
                <ul className={`grid grid-rows-${maxRows} gap-1 w-full min-h-10`}>
                    {recentActivityFeed.map((entry, i) => {
                        let ieeeAddress: string | undefined = entry.ieeeAddress;

                        if (!ieeeAddress) {
                            const device = devices[entry.sourceIdx].find((d) => d.friendly_name === entry.friendlyName);
                            ieeeAddress = device?.ieee_address;
                        }

                        return (
                            <li
                                // biome-ignore lint/suspicious/noArrayIndexKey: not alone
                                key={`${entry.friendlyName}-${entry.sourceIdx}-${entry.activity}-${entry.time}-${i}`}
                                className={`grid min-w-0 grid-cols-[minmax(0,1fr)_auto] gap-x-2 gap-y-0.5 rounded-field px-1 py-1.5 @md:py-0 hover:bg-primary/8 focus-within:bg-primary/8 motion-safe:transition-colors motion-safe:duration-300 motion-safe:ease-in-out ${i % 2 === 1 ? "bg-base-content/3" : ""}`}
                            >
                                <div className="contents min-w-0 wrap-anywhere text-xs font-semibold text-base-content/60 @md:block">
                                    <span className="min-w-0">
                                        <SourceDot idx={entry.sourceIdx} autoHide hideTooltipWhenNamed namePostfix=" –" className="me-1" />
                                        {ieeeAddress ? (
                                            <Link
                                                to={`/device/${entry.sourceIdx}/${ieeeAddress}/info`}
                                                className="link link-hover font-semibold truncate"
                                            >
                                                {entry.friendlyName}
                                            </Link>
                                        ) : (
                                            <span className="font-semibold truncate">{entry.friendlyName}</span>
                                        )}
                                    </span>
                                    <span className="col-span-2 row-start-2 min-w-0 @md:inline">
                                        <span className="hidden @md:inline"> — </span>
                                        {entry.activity}
                                    </span>
                                </div>
                                <p className="col-start-2 row-start-1 whitespace-nowrap text-xs text-base-content/50 tabular-nums">{entry.time}</p>
                            </li>
                        );
                    })}
                    {placeholderRows.map((_v, i) => (
                        /** biome-ignore lint/suspicious/noArrayIndexKey: placeholders */
                        <li key={`placeholder-${i}`} aria-hidden="true" className="flex flex-row gap-3 items-center">
                            <div className="w-full font-semibold text-xs text-base-content/0">-</div>
                        </li>
                    ))}
                </ul>
            </div>
        </section>
    );
});

export default Activity;
