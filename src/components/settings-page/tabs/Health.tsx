import { faCircleInfo, faDotCircle, faServer } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import type { ColumnDef } from "@tanstack/react-table";
import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router";
import type { Zigbee2MQTTAPI } from "zigbee2mqtt";
import { useShallow } from "zustand/react/shallow";
import { CONNECTION_STATUS, LOAD_AVERAGE_DOCS_URL } from "../../../consts.js";
import { useTable } from "../../../hooks/useTable.js";
import { MULTI_INSTANCE, useAppStore } from "../../../store.js";
import type { Device } from "../../../types.js";
import { toHex } from "../../../utils.js";
import DeviceImage from "../../device/DeviceImage.js";
import InfoAlert from "../../InfoAlert.js";
import SourceDot from "../../SourceDot.js";
import Table from "../../table/Table.js";
import TableSearch from "../../table/TableSearch.js";
import Duration from "../../value-decorators/Duration.js";
import TimeAgo from "../../value-decorators/TimeAgo.js";

const METRIC_CARD = "flex min-w-0 flex-col items-start gap-1 rounded-field border border-base-content/10 bg-base-100 p-3 wrap-anywhere";

type HealthProps = { sourceIdx: number };

type HealthDeviceTableData = {
    device: Device;
    health: Zigbee2MQTTAPI["bridge/health"]["devices"][string];
};

export default function Health({ sourceIdx }: HealthProps) {
    const { t, i18n } = useTranslation(["health", "settings", "common", "zigbee"]);
    const bridgeHealth = useAppStore(useShallow((state) => state.bridgeHealth[sourceIdx]));
    const devices = useAppStore(useShallow((state) => state.devices[sourceIdx]));
    const webSocketMetrics = useAppStore(useShallow((state) => state.webSocketMetrics[sourceIdx]));
    const readyState = useAppStore(useShallow((state) => state.readyStates[sourceIdx]));
    const status = CONNECTION_STATUS[readyState];

    const tableData = useMemo(() => {
        const healthDevices: HealthDeviceTableData[] = [];

        if (bridgeHealth) {
            for (const ieee in bridgeHealth.devices) {
                const device = devices.find((d) => d.ieee_address === ieee);

                if (!device) {
                    continue;
                }

                healthDevices.push({
                    device: device,
                    health: bridgeHealth.devices[ieee],
                });
            }
        }

        return healthDevices;
    }, [bridgeHealth, devices]);

    const columns = useMemo<ColumnDef<HealthDeviceTableData, unknown>[]>(
        () => [
            {
                id: "friendly_name",
                minSize: 175,
                header: t(($) => $.friendly_name, { ns: "common" }),
                accessorFn: ({ device }) => `${device.friendly_name} ${device.description ?? ""}`,
                cell: ({
                    row: {
                        original: { device },
                    },
                }) => (
                    <div className="flex items-center gap-3">
                        <div className="avatar">
                            <div className="h-11 w-11" style={{ overflow: "visible" }}>
                                <DeviceImage device={device} disabled={false} />
                            </div>
                        </div>
                        {/* min-w-0 serves to properly truncate content */}
                        <div className="flex flex-col min-w-0">
                            <Link to={`/device/${sourceIdx}/${device.ieee_address}/info`} className="link link-hover truncate">
                                {device.friendly_name}
                            </Link>
                            {device.friendly_name !== device.ieee_address ? device.ieee_address : null}
                        </div>
                    </div>
                ),
                sortingFn: (rowA, rowB) => rowA.original.device.friendly_name.localeCompare(rowB.original.device.friendly_name),
                filterFn: "includesString",
                meta: {
                    filterVariant: "text",
                    textFaceted: true,
                },
            },
            {
                id: "ieee_address",
                minSize: 175,
                header: t(($) => $.ieee_address, { ns: "zigbee" }),
                accessorFn: ({ device }) => `${device.ieee_address} ${toHex(device.network_address, 4)} ${device.network_address}`,
                cell: ({
                    row: {
                        original: { device },
                    },
                }) => (
                    <>
                        <div>
                            <Link to={`/device/${sourceIdx}/${device.ieee_address}/info`} className="link link-hover font-mono">
                                {device.ieee_address}
                            </Link>
                        </div>
                        <div className="flex flex-row gap-1">
                            <span
                                className="badge badge-ghost badge-sm cursor-default font-mono"
                                title={t(($) => $.network_address_hex, { ns: "zigbee" })}
                            >
                                {toHex(device.network_address, 4)}
                            </span>
                            <span
                                className="badge badge-ghost badge-sm cursor-default font-mono"
                                title={t(($) => $.network_address_dec, { ns: "zigbee" })}
                            >
                                {device.network_address}
                            </span>
                        </div>
                    </>
                ),
                sortingFn: (rowA, rowB) => rowA.original.device.ieee_address.localeCompare(rowB.original.device.ieee_address),
                filterFn: "includesString",
                meta: {
                    filterVariant: "text",
                },
            },
            {
                id: "messages",
                header: t(($) => $.messages),
                accessorFn: ({ health }) => health.messages,
                cell: ({ getValue }) => <div className="text-center">{getValue<number>()}</div>,
                filterFn: "inNumberRange",
                meta: {
                    filterVariant: "range",
                },
            },
            {
                id: "messages_per_sec",
                header: t(($) => $.messages_per_sec),
                accessorFn: ({ health }) => health.messages_per_sec,
                cell: ({
                    row: {
                        original: { health },
                    },
                }) => (
                    <span
                        className={
                            health.messages_per_sec > 1
                                ? health.messages_per_sec > 3
                                    ? "text-error"
                                    : "text-warning"
                                : health.messages_per_sec < 0.2
                                  ? "text-success"
                                  : ""
                        }
                    >
                        {health.messages_per_sec <= 0.001 ? t(($) => $.very_low) : health.messages_per_sec}
                    </span>
                ),
                filterFn: "inNumberRange",
                meta: {
                    filterVariant: "range",
                },
            },
            {
                id: "leave_count",
                header: t(($) => $.leave_count),
                accessorFn: ({ health }) => health.leave_count,
                cell: ({ getValue }) => <div className="text-center">{getValue<number>()}</div>,
                filterFn: "inNumberRange",
                meta: {
                    filterVariant: "range",
                },
            },
            {
                id: "network_address_changes",
                header: t(($) => $.network_address_changes),
                accessorFn: ({ health }) => health.network_address_changes,
                cell: ({ getValue }) => <div className="text-center">{getValue<number>()}</div>,
                filterFn: "inNumberRange",
                meta: {
                    filterVariant: "range",
                },
            },
        ],
        [sourceIdx, t],
    );

    const table = useTable({ id: "health-devices", columns, data: tableData, sorting: [{ id: "friendly_name", desc: false }] });

    if (bridgeHealth.response_time === 0) {
        return (
            <div className="alert alert-info alert-soft" role="alert">
                <FontAwesomeIcon icon={faCircleInfo} size="2xl" />
                {t(($) => $.awaiting_next_check)}
            </div>
        );
    }

    const bridgeResponseTime = new Date(bridgeHealth.response_time);
    const wsLastMessageTime = new Date(webSocketMetrics.lastMessageTs);

    return (
        <>
            <InfoAlert>{t(($) => $.interview_info)}</InfoAlert>

            <div className="collapse collapse-arrow mb-3 rounded-field border border-base-content/10 bg-base-200/35">
                <input type="checkbox" />
                <div className="collapse-title font-semibold">
                    {t(($) => $.os)} / {t(($) => $.process)} / MQTT
                </div>
                <div className="collapse-content">
                    <div className="grid min-w-0 gap-2">
                        <p className="text-sm" title={bridgeResponseTime.toLocaleString()}>
                            {t(($) => $.last_check)}: <TimeAgo datetime={bridgeResponseTime} locale={i18n.language} />
                        </p>
                        <h3 className="text-sm font-semibold">{t(($) => $.os)}</h3>
                        <div className="grid min-w-0 grid-cols-[repeat(auto-fit,minmax(min(100%,10rem),1fr))] gap-2">
                            {/* not available on Windows */}
                            {bridgeHealth.os.load_average.some((v) => v !== 0) && (
                                <div className={METRIC_CARD}>
                                    <div className="text-xs text-base-content/70">{t(($) => $.load_average)}</div>
                                    <div className="text-sm font-semibold tabular-nums">{bridgeHealth.os.load_average.join(", ")}</div>
                                    <div className="text-xs text-base-content/70">
                                        <a href={LOAD_AVERAGE_DOCS_URL} target="_blank" rel="noreferrer" className="link link-hover">
                                            1min, 5min, 15min
                                        </a>
                                    </div>
                                </div>
                            )}
                            <div className={METRIC_CARD}>
                                <div className="text-xs text-base-content/70">{t(($) => $.ram_usage)}</div>
                                <div className="text-sm font-semibold tabular-nums">{bridgeHealth.os.memory_percent} %</div>
                                <div className="text-xs text-base-content/70">{bridgeHealth.os.memory_used_mb} MB</div>
                            </div>
                        </div>
                        <h3 className="text-sm font-semibold">{t(($) => $.process)}</h3>
                        <div className="grid min-w-0 grid-cols-[repeat(auto-fit,minmax(min(100%,10rem),1fr))] gap-2">
                            <div className={METRIC_CARD}>
                                <div className="text-xs text-base-content/70">{t(($) => $.uptime)}</div>
                                <div className="text-sm font-semibold tabular-nums">
                                    <Duration durationSec={bridgeHealth.process.uptime_sec} />
                                </div>
                            </div>
                            <div className={METRIC_CARD}>
                                <div className="text-xs text-base-content/70">{t(($) => $.ram_usage)}</div>
                                <div className="text-sm font-semibold tabular-nums">{bridgeHealth.process.memory_percent} %</div>
                                <div className="text-xs text-base-content/70">{bridgeHealth.process.memory_used_mb} MB</div>
                            </div>
                        </div>
                        <h3 className="text-sm font-semibold">{t(($) => $.mqtt, { ns: "settings" })}</h3>
                        <div className="grid min-w-0 grid-cols-[repeat(auto-fit,minmax(min(100%,10rem),1fr))] gap-2">
                            <div className={METRIC_CARD}>
                                <div className="text-sm font-semibold tabular-nums">
                                    <FontAwesomeIcon icon={faDotCircle} className={bridgeHealth.mqtt.connected ? "text-success" : "text-error"} />
                                </div>
                                <div className="text-xs text-base-content/70">
                                    {t(($) => $.queued)}: {bridgeHealth.mqtt.queued}
                                </div>
                            </div>
                            <div className={METRIC_CARD}>
                                <div className="text-xs text-base-content/70">{t(($) => $.published)}</div>
                                <div className="text-sm font-semibold tabular-nums">{bridgeHealth.mqtt.published}</div>
                            </div>
                            <div className={METRIC_CARD}>
                                <div className="text-xs text-base-content/70">{t(($) => $.received)}</div>
                                <div className="text-sm font-semibold tabular-nums">{bridgeHealth.mqtt.received}</div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="collapse collapse-arrow mb-3 rounded-field border border-base-content/10 bg-base-200/35">
                <input type="checkbox" />
                <div className="collapse-title font-semibold">WebSocket</div>
                <div className="collapse-content">
                    <div className="grid min-w-0 gap-2">
                        <div className="grid min-w-0 grid-cols-[repeat(auto-fit,minmax(min(100%,10rem),1fr))] gap-2">
                            {MULTI_INSTANCE && (
                                <div className={METRIC_CARD}>
                                    <div className="text-sm font-semibold tabular-nums">
                                        <SourceDot idx={sourceIdx} alwaysShowName />
                                    </div>
                                </div>
                            )}
                            <div className={METRIC_CARD}>
                                <div className="text-sm font-semibold tabular-nums">
                                    <FontAwesomeIcon icon={faServer} className={status?.[1]} />
                                </div>
                                <div className="text-xs text-base-content/70">{status?.[0]}</div>
                            </div>
                            <div className={METRIC_CARD}>
                                <div className="text-xs text-base-content/70">{t(($) => $.reconnects)}</div>
                                <div className="text-sm font-semibold tabular-nums">{webSocketMetrics.reconnects}</div>
                            </div>
                            <div className={METRIC_CARD}>
                                <div className="text-xs text-base-content/70">{t(($) => $.pending_requests)}</div>
                                <div className="text-sm font-semibold tabular-nums">{webSocketMetrics.pendingRequests}</div>
                            </div>
                        </div>
                        <div className="grid min-w-0 grid-cols-[repeat(auto-fit,minmax(min(100%,10rem),1fr))] gap-2">
                            <div className={METRIC_CARD}>
                                <div className="text-xs text-base-content/70">{t(($) => $.last_message)}</div>
                                <div className="text-sm font-semibold tabular-nums">
                                    <TimeAgo datetime={wsLastMessageTime} locale={i18n.language} />
                                </div>
                                <div className="text-xs text-base-content/70">{wsLastMessageTime.toLocaleString()}</div>
                            </div>
                            <div className={METRIC_CARD}>
                                <div className="text-xs text-base-content/70">{t(($) => $.sent)}</div>
                                <div className="text-sm font-semibold tabular-nums">{webSocketMetrics.messagesSent}</div>
                                <div className="text-xs text-base-content/70">
                                    {Math.round((webSocketMetrics.bytesSent / 1024 / 1024) * 100.0) / 100.0} MB
                                </div>
                            </div>
                            <div className={METRIC_CARD}>
                                <div className="text-xs text-base-content/70">{t(($) => $.received)}</div>
                                <div className="text-sm font-semibold tabular-nums">{webSocketMetrics.messagesReceived}</div>
                                <div className="text-xs text-base-content/70">
                                    {Math.round((webSocketMetrics.bytesReceived / 1024 / 1024) * 100.0) / 100.0} MB
                                </div>
                            </div>
                            <div className={METRIC_CARD}>
                                <div className="text-xs text-base-content/70">
                                    {t(($) => $.received)}: {t(($) => $.bridge, { ns: "settings" })}
                                </div>
                                <div className="text-sm font-semibold tabular-nums">{webSocketMetrics.messagesBridge}</div>
                            </div>
                            <div className={METRIC_CARD}>
                                <div className="text-xs text-base-content/70">
                                    {t(($) => $.received)}: {t(($) => $.devices, { ns: "common" })}
                                </div>
                                <div className="text-sm font-semibold tabular-nums">{webSocketMetrics.messagesDevice}</div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="mb-3">
                <TableSearch {...table} expandSearch />
            </div>

            <div className="mb-5">
                <Table id="health-devices" {...table} showTopScrollbar />
            </div>
        </>
    );
}
