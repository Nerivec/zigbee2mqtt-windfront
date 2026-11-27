import { faClose, faMagnifyingGlass, faTrashCan } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { memo, useCallback, useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { NavLink, type NavLinkRenderProps, useNavigate, useParams } from "react-router";
import { useShallow } from "zustand/react/shallow";
import Button from "../components/Button.js";
import ConfirmButton from "../components/ConfirmButton.js";
import DebouncedInput from "../components/form-fields/DebouncedInput.js";
import FieldPicker from "../components/pickers/FieldPicker.js";
import SourceDot from "../components/SourceDot.js";
import { LOG_LEVELS, LOG_LEVELS_CMAP, LOG_LIMITS } from "../consts.js";
import { useSearch } from "../hooks/useSearch.js";
import { NavBarContent } from "../layout/NavBarContext.js";
import { API_URLS, MULTI_INSTANCE, useAppStore } from "../store.js";
import type { LogMessage } from "../types.js";
import { getValidSourceIdx } from "../utils.js";
import { sendMessage } from "../websocket/WebSocketManager.js";

const LOG_LEVEL_OPTIONS = LOG_LEVELS.map((level) => ({ value: level, label: level }));
const LOG_LIMIT_OPTIONS = LOG_LIMITS.map((limit) => ({ value: String(limit), label: String(limit) }));

const HIGHLIGHT_LEVEL_CMAP = {
    error: "bg-error text-error-content",
    warning: "bg-warning text-warning-content",
    info: "bg-info text-info-content",
    debug: "bg-accent text-accent-content opacity-50",
};

type UrlParams = {
    sourceIdx: `${number}`;
};

type LogsTabProps = {
    sourceIdx: number;
};

const LogsTab = memo(({ sourceIdx }: LogsTabProps) => {
    const { t } = useTranslation(["logs", "common", "navbar", "settingsSchemaDescriptions"]);
    const logLevelConfig = useAppStore(useShallow((state) => state.bridgeInfo[sourceIdx].config.advanced.log_level));
    const logs = useAppStore(useShallow((state) => state.logs[sourceIdx]));
    const logsLimit = useAppStore((state) => state.logsLimit);
    const setLogsLimit = useAppStore((state) => state.setLogsLimit);
    const clearLogs = useAppStore((state) => state.clearLogs);
    const clearAllLogs = useAppStore((state) => state.clearAllLogs);
    const [searchTerm, normalizedSearchTerm, setSearchTerm] = useSearch();
    const [logLevel, setLogLevel] = useState<string>("all");
    const [highlightOnly, setHighlightOnly] = useState<boolean>(false);

    const filteredLogs = useMemo(
        () =>
            logs.filter(
                (log) =>
                    (logLevel === "all" || log.level === logLevel) &&
                    (highlightOnly || normalizedSearchTerm.length === 0 || log.message.toLowerCase().includes(normalizedSearchTerm)),
            ),
        [normalizedSearchTerm, highlightOnly, logLevel, logs],
    );

    const colorLog = useCallback(
        (message: LogMessage["message"], level: LogMessage["level"]) =>
            normalizedSearchTerm.length > 0 && message.toLowerCase().includes(normalizedSearchTerm)
                ? HIGHLIGHT_LEVEL_CMAP[level]
                : LOG_LEVELS_CMAP[level],
        [normalizedSearchTerm],
    );

    const setLogLevelConfig = useCallback(
        async (level: string) => {
            await sendMessage(sourceIdx, "bridge/request/options", { options: { advanced: { log_level: level } } });
        },
        [sourceIdx],
    );

    return (
        <>
            <div className="@container rounded-field border border-base-content/10 bg-base-200/35 px-3 py-2">
                <div className="grid grid-cols-2 items-end gap-x-3 gap-y-1 @lg:grid-cols-3 @3xl:grid-cols-[minmax(0,2fr)_repeat(4,minmax(0,1fr))] [&>fieldset]:min-w-0 [&>fieldset]:pb-0">
                    <fieldset className="fieldset col-span-full min-w-0 @lg:col-span-2 @3xl:col-span-1">
                        <legend className="fieldset-legend">{t(($) => $.filter_by_text)}</legend>
                        <div className="join w-full">
                            <label className="input min-w-0 flex-1 join-item">
                                <FontAwesomeIcon icon={faMagnifyingGlass} />
                                <DebouncedInput onChange={setSearchTerm} placeholder={t(($) => $.search, { ns: "common" })} value={searchTerm} />
                            </label>
                            <Button
                                item=""
                                onClick={setSearchTerm}
                                className="btn btn-square btn-warning btn-outline join-item shrink-0"
                                title={t(($) => $.clear, { ns: "common" })}
                                disabled={searchTerm.length === 0}
                            >
                                <FontAwesomeIcon icon={faClose} />
                            </Button>
                        </div>
                    </fieldset>
                    <FieldPicker
                        label={t(($) => $.show_only, { ns: "common" })}
                        value={logLevel}
                        options={[{ value: "all", label: t(($) => $.all, { ns: "common" }) }, ...LOG_LEVEL_OPTIONS]}
                        onChange={setLogLevel}
                    />
                    <label className="fieldset min-w-0 cursor-pointer pb-0">
                        <span className="fieldset-legend">{t(($) => $.highlight_only)}</span>
                        <span className="flex min-h-10 items-center rounded-field border border-base-content/15 px-2">
                            <input
                                name="highlight_only"
                                type="checkbox"
                                checked={highlightOnly}
                                onChange={(event) => setHighlightOnly(event.target.checked)}
                                className="toggle toggle-sm toggle-primary"
                            />
                        </span>
                    </label>
                    <FieldPicker
                        label={t(($) => $.logs_limit)}
                        value={String(logsLimit)}
                        options={LOG_LIMIT_OPTIONS}
                        onChange={(value) => setLogsLimit(Number(value))}
                    />
                    <FieldPicker
                        label={t(($) => $["advanced-log_level"], { ns: "settingsSchemaDescriptions" })}
                        value={logLevelConfig}
                        options={LOG_LEVEL_OPTIONS}
                        onChange={setLogLevelConfig}
                    />
                </div>
            </div>

            <div className="my-3 rounded-box bg-neutral">
                <section
                    className="mockup-code rounded-b-none h-[max(14rem,60dvh)] w-full min-w-0 overflow-auto overscroll-contain py-3 before:content-none focus-visible:outline-2 focus-visible:outline-primary [&_pre]:w-full [&_pre]:whitespace-pre-wrap [&_pre]:wrap-anywhere"
                    aria-label={t(($) => $.logs, { ns: "navbar" })}
                    // biome-ignore lint/a11y/noNoninteractiveTabindex: the overflow region must be focusable for keyboard scrolling
                    tabIndex={0}
                >
                    {filteredLogs.length > 0 ? (
                        filteredLogs.map((log, idx) => (
                            // biome-ignore lint/suspicious/noArrayIndexKey: not alone
                            <pre key={`${idx}-${log.timestamp}`} data-prefix={idx} className={colorLog(log.message, log.level)}>
                                <code>
                                    [{log.timestamp}] {log.message}
                                </code>
                            </pre>
                        ))
                    ) : (
                        <pre data-prefix="~">
                            <code>
                                [{new Date().toLocaleString()}] {t(($) => $.empty_logs_message)}
                            </code>
                        </pre>
                    )}
                </section>
                <footer className="flex flex-wrap justify-end gap-2 border-t border-neutral-content/15 px-3 py-2">
                    <Button<number> item={sourceIdx} onClick={clearLogs} className="btn btn-sm btn-outline btn-warning" disabled={logs.length === 0}>
                        <FontAwesomeIcon icon={faTrashCan} />
                        {t(($) => $.clear, { ns: "common" })}
                    </Button>
                    {MULTI_INSTANCE && (
                        <ConfirmButton<void>
                            onClick={clearAllLogs}
                            className="btn btn-sm btn-outline btn-warning tooltip-bottom tooltip-end"
                            title={t(($) => $.clear_all, { ns: "common" })}
                            modalDescription={t(($) => $.dialog_confirmation_prompt, { ns: "common" })}
                            modalCancelLabel={t(($) => $.cancel, { ns: "common" })}
                        >
                            <FontAwesomeIcon icon={faTrashCan} />
                            {t(($) => $.clear_all, { ns: "common" })}
                        </ConfirmButton>
                    )}
                </footer>
            </div>
        </>
    );
});

const isNavActive = ({ isActive }: NavLinkRenderProps) => (isActive ? "menu-active" : undefined);

export default function LogsPage() {
    const navigate = useNavigate();
    const { sourceIdx } = useParams<UrlParams>();
    const [numSourceIdx, validSourceIdx] = getValidSourceIdx(sourceIdx);

    useEffect(() => {
        if (!sourceIdx || !validSourceIdx) {
            void navigate("/logs/0", { replace: true });
        }
    }, [sourceIdx, validSourceIdx, navigate]);

    return (
        <>
            <NavBarContent>
                {MULTI_INSTANCE && (
                    <div className="flex min-w-0 flex-1 flex-wrap items-center justify-between gap-x-2">
                        <div className="menu menu-horizontal flex-wrap p-0">
                            {API_URLS.map((v, idx) => (
                                <li key={v}>
                                    <NavLink to={`/logs/${idx}`} className={isNavActive}>
                                        <SourceDot idx={idx} alwaysShowName />
                                    </NavLink>
                                </li>
                            ))}
                        </div>
                    </div>
                )}
            </NavBarContent>

            <LogsTab key={sourceIdx} sourceIdx={numSourceIdx} />
        </>
    );
}
