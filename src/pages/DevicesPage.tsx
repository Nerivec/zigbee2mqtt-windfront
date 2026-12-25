import { faServer } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import type { ColumnDef } from "@tanstack/react-table";
import { type JSX, useCallback, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router";
import DeviceControlGroup from "../components/device/DeviceControlGroup.js";
import DeviceImage from "../components/device/DeviceImage.js";
import SourceDot from "../components/SourceDot.js";
import Table from "../components/table/Table.js";
import TableSearch from "../components/table/TableSearch.js";
import Availability from "../components/value-decorators/Availability.js";
import DefinitionLink from "../components/value-decorators/DefinitionLink.js";
import LastSeen from "../components/value-decorators/LastSeen.js";
import Lqi from "../components/value-decorators/Lqi.js";
import VendorLink from "../components/value-decorators/VendorLink.js";
import { useTable } from "../hooks/useTable.js";
import { NavBarContent } from "../layout/NavBarContext.js";
import { OUI } from "../oui.js";
import { API_NAMES, API_URLS, MULTI_INSTANCE, useAppStore } from "../store.js";
import type { AvailabilityState, Device, DeviceAvailability, DeviceState, LqiInfo } from "../types.js";
import { getLastSeenEpoch, getLqi, toHex } from "../utils.js";
import { sendMessage } from "../websocket/WebSocketManager.js";

type DeviceTableData = LqiInfo & {
    sourceIdx: number;
    device: Device;
    state: DeviceState;
    availabilityState: AvailabilityState["state"];
    availabilityEnabledForDevice: boolean | undefined;
    deviceAvailability: DeviceAvailability;
    batteryLow?: boolean;
    oui: string;
};

export default function DevicesPage(): JSX.Element {
    const devices = useAppStore((state) => state.devices);
    const deviceStates = useAppStore((state) => state.deviceStates);
    const lastHopLqi = useAppStore((state) => state.lastHopLqi);
    const bridgeInfo = useAppStore((state) => state.bridgeInfo);
    const availability = useAppStore((state) => state.availability);
    const { t } = useTranslation(["zigbee", "common", "availability"]);

    const data = useMemo((): DeviceTableData[] => {
        const renderDevices: DeviceTableData[] = [];

        for (let sourceIdx = 0; sourceIdx < API_URLS.length; sourceIdx++) {
            for (const device of devices[sourceIdx]) {
                if (device.type !== "Coordinator") {
                    const state = deviceStates[sourceIdx][device.friendly_name] ?? {};
                    const deviceAvailabilityConfig = bridgeInfo[sourceIdx].config.devices[device.ieee_address]?.availability;
                    const oui = OUI.get(device.ieee_address.slice(2, 8)) ?? "?";
                    let batteryLow: boolean | undefined;

                    if (device.power_source === "Battery") {
                        batteryLow = false;

                        if ("battery" in state) {
                            if ((state.battery as number) < 20) {
                                batteryLow = true;
                            }
                        } else if ("battery_state" in state) {
                            if (state.battery_state === "low") {
                                batteryLow = true;
                            }
                        } else if ("battery_low" in state) {
                            batteryLow = Boolean(state.battery_low);
                        }
                    }

                    const availabilityState = availability[sourceIdx][device.friendly_name]?.state ?? "offline";
                    const availabilityEnabledForDevice = deviceAvailabilityConfig != null ? !!deviceAvailabilityConfig : undefined;
                    let deviceAvailability: DeviceAvailability = "disabled";

                    if (!device.disabled) {
                        deviceAvailability =
                            (availabilityEnabledForDevice ?? bridgeInfo[sourceIdx].config.availability.enabled) ? availabilityState : "disabled";
                    }

                    renderDevices.push({
                        sourceIdx,
                        device,
                        state,
                        ...getLqi(device, state, lastHopLqi[sourceIdx], devices[sourceIdx]),
                        availabilityState,
                        availabilityEnabledForDevice,
                        deviceAvailability,
                        batteryLow,
                        oui,
                    });
                }
            }
        }

        return renderDevices;
    }, [devices, deviceStates, lastHopLqi, bridgeInfo, availability]);

    const renameDevice = useCallback(async (sourceIdx: number, from: string, to: string, homeassistantRename: boolean): Promise<void> => {
        await sendMessage(sourceIdx, "bridge/request/device/rename", {
            from,
            to,
            homeassistant_rename: homeassistantRename,
            last: undefined,
        });
    }, []);

    const configureDevice = useCallback(async ([sourceIdx, id]: [number, string]): Promise<void> => {
        await sendMessage(sourceIdx, "bridge/request/device/configure", { id });
    }, []);

    const interviewDevice = useCallback(async ([sourceIdx, id]: [number, string]): Promise<void> => {
        await sendMessage(sourceIdx, "bridge/request/device/interview", { id });
    }, []);

    const removeDevice = useCallback(
        async (sourceIdx: number, id: string, force: boolean, block: boolean, keepConfig: boolean, clearCache: boolean): Promise<void> => {
            await sendMessage(sourceIdx, "bridge/request/device/remove", { id, force, block, keep_config: keepConfig, clear_cache: clearCache });
        },
        [],
    );

    const columns = useMemo<ColumnDef<DeviceTableData, unknown>[]>(
        () => [
            {
                id: "source",
                size: 60,
                header: () => (
                    <span title={t(($) => $.source, { ns: "common" })}>
                        <FontAwesomeIcon icon={faServer} />
                    </span>
                ),
                accessorFn: ({ sourceIdx }) => API_NAMES[sourceIdx],
                cell: ({
                    row: {
                        original: { sourceIdx },
                    },
                }) => <SourceDot idx={sourceIdx} nameClassName="hidden md:inline-block" />,
                filterFn: "equals",
                meta: { filterVariant: "select", showFacetedOccurrences: true },
            },
            {
                id: "friendly_name",
                size: 250,
                minSize: 175,
                header: t(($) => $.friendly_name, { ns: "common" }),
                accessorFn: ({ device }) => `${device.friendly_name} ${device.description ?? ""}`,
                cell: ({
                    row: {
                        original: { sourceIdx, device, state },
                    },
                }) => (
                    <div className="flex items-center gap-3">
                        <div className="avatar">
                            <div className="h-11 w-11" style={{ overflow: "visible" }}>
                                <DeviceImage device={device} otaState={state.update?.state} disabled={device.disabled} />
                            </div>
                        </div>
                        {/* min-w-0 serves to properly truncate content */}
                        <div className="grow flex flex-col min-w-0">
                            <Link to={`/device/${sourceIdx}/${device.ieee_address}/info`} className="link link-hover truncate">
                                {device.friendly_name}
                            </Link>
                            {device.description && (
                                <div className="max-w-3xs text-xs opacity-50 truncate" title={device.description}>
                                    {device.description}
                                </div>
                            )}
                        </div>
                    </div>
                ),
                sortingFn: (rowA, rowB) => rowA.original.device.friendly_name.localeCompare(rowB.original.device.friendly_name),
                filterFn: "includesString",
                meta: { filterVariant: "text", textFaceted: true },
            },
            {
                id: "ieee_address",
                minSize: 175,
                header: t(($) => $.ieee_address),
                accessorFn: ({ device }) => `${device.ieee_address} ${toHex(device.network_address, 4)} ${device.network_address}`,
                cell: ({
                    row: {
                        original: { sourceIdx, device },
                    },
                }) => (
                    <>
                        <div>
                            <Link to={`/device/${sourceIdx}/${device.ieee_address}/info`} className="link link-hover font-mono">
                                {device.ieee_address}
                            </Link>
                        </div>
                        <div className="flex flex-row gap-1">
                            <span className="badge badge-ghost badge-sm cursor-default font-mono" title={t(($) => $.network_address_hex)}>
                                {toHex(device.network_address, 4)}
                            </span>
                            <span className="badge badge-ghost badge-sm cursor-default font-mono" title={t(($) => $.network_address_dec)}>
                                {device.network_address}
                            </span>
                        </div>
                    </>
                ),
                sortingFn: (rowA, rowB) => rowA.original.device.ieee_address.localeCompare(rowB.original.device.ieee_address),
                filterFn: "includesString",
                meta: { filterVariant: "text" },
            },
            {
                id: "oui",
                minSize: 125,
                header: "OUI",
                accessorFn: ({ oui }) => oui,
                filterFn: "includesString",
                meta: { filterVariant: "text", textFaceted: true, showFacetedOccurrences: true },
            },
            {
                id: "model",
                minSize: 175,
                header: t(($) => $.model),
                accessorFn: ({ device }) =>
                    `${device.definition?.model ?? ""} ${device.model_id ?? ""} ${device.definition?.vendor ?? device.manufacturer ?? ""}`,
                cell: ({
                    row: {
                        original: { device },
                    },
                }) => (
                    <>
                        <DefinitionLink supported={device.supported} definitionModel={device.definition?.model} />
                        <div className="flex flex-row gap-1">
                            <span className="badge badge-ghost badge-sm tooltip tooltip-bottom" data-tip={t(($) => $.manufacturer)}>
                                <VendorLink supported={device.supported} definitionVendor={device.definition?.vendor} />
                            </span>
                        </div>
                    </>
                ),
                filterFn: "includesString",
                meta: { filterVariant: "text", textFaceted: true, showFacetedOccurrences: true },
            },
            {
                id: "type",
                size: 100,
                header: t(($) => $.type),
                accessorFn: ({ device }) => t(($) => $[device.type]),
                cell: ({
                    row: {
                        original: { device },
                    },
                }) => t(($) => $[device.type]),
                filterFn: "equals",
                meta: { filterVariant: "select", showFacetedOccurrences: true },
            },
            {
                id: "lqi",
                size: 80,
                header: t(($) => $.lqi),
                accessorFn: ({ lqi }) => lqi,
                cell: ({
                    row: {
                        original: { lqi, lqiKind, lqiVia, deviceAvailability },
                    },
                }) => (
                    <>
                        <Lqi value={lqi} offline={deviceAvailability === "offline"} />
                        {lqiKind && deviceAvailability !== "offline" && (
                            <div className="flex flex-row gap-1">
                                <span
                                    className="badge badge-ghost badge-sm tooltip tooltip-bottom"
                                    data-tip={lqiVia ? t(($) => $.lqi_routed_info, { via: lqiVia }) : ""}
                                >
                                    {t(($) => $[lqiKind])}
                                </span>
                            </div>
                        )}
                    </>
                ),
                filterFn: "inNumberRange",
                meta: { filterVariant: "range" },
            },
            {
                id: "last_seen",
                size: 120,
                header: t(($) => $.last_seen),
                accessorFn: ({ sourceIdx, state }) => {
                    const lastTs = getLastSeenEpoch(state.last_seen, bridgeInfo[sourceIdx].config.advanced.last_seen);

                    // since now (last time table updated)
                    return lastTs ? Math.round((Date.now() - lastTs) / 1000 / 60) : undefined;
                },
                cell: ({
                    row: {
                        original: { sourceIdx, state },
                    },
                }) => (
                    <LastSeen
                        lastSeen={state.last_seen}
                        config={bridgeInfo[sourceIdx].config.advanced.last_seen}
                        fallback={t(($) => $.disabled, { ns: "common" })}
                    />
                ),
                // don't want to compare by minute (`accessorFn`), as that creates visual mismatches with `<LastSeen />`
                sortingFn: (rowA, rowB) => {
                    const a = getLastSeenEpoch(rowA.original.state.last_seen, bridgeInfo[rowA.original.sourceIdx].config.advanced.last_seen);
                    const b = getLastSeenEpoch(rowB.original.state.last_seen, bridgeInfo[rowB.original.sourceIdx].config.advanced.last_seen);

                    // @ts-expect-error undefined is fine
                    return a > b ? -1 : a < b ? 1 : 0;
                },
                enableGlobalFilter: false,
                filterFn: "inNumberRange",
                meta: { filterVariant: "range", tooltip: t(($) => $.last_seen_filter_info, { ns: "common" }) },
            },
            {
                id: "availability",
                size: 125,
                header: t(($) => $.availability, { ns: "availability" }),
                accessorFn: ({ sourceIdx, availabilityState, availabilityEnabledForDevice, device }) =>
                    t(
                        ($) =>
                            $[
                                device.disabled
                                    ? "disabled"
                                    : (availabilityEnabledForDevice ?? bridgeInfo[sourceIdx].config.availability.enabled)
                                      ? availabilityState
                                      : "disabled"
                            ],
                        { ns: "availability" },
                    ),
                cell: ({
                    row: {
                        original: { sourceIdx, device, availabilityState, availabilityEnabledForDevice },
                    },
                }) => {
                    return (
                        <Availability
                            disabled={device.disabled}
                            availability={availabilityState}
                            availabilityEnabledForDevice={availabilityEnabledForDevice}
                            availabilityFeatureEnabled={bridgeInfo[sourceIdx].config.availability.enabled}
                        />
                    );
                },
                filterFn: "equals",
                meta: { filterVariant: "select", showFacetedOccurrences: true },
            },
            {
                id: "power_source",
                size: 100,
                header: t(($) => $.power_source),
                accessorFn: ({ device }) => device.power_source,
                filterFn: "equals",
                meta: { filterVariant: "select", showFacetedOccurrences: true },
            },
            {
                id: "battery_level",
                size: 100,
                header: t(($) => $.battery_level),
                accessorFn: ({ state }) => state.battery ?? undefined,
                cell: ({
                    row: {
                        original: { state, batteryLow },
                    },
                }) => (state.battery == null ? "N/A" : <span className={batteryLow ? "text-error" : undefined}>{String(state.battery)}%</span>),
                filterFn: "inNumberRange",
                meta: { filterVariant: "range" },
            },
            {
                id: "battery_low",
                size: 100,
                header: t(($) => $.battery_low),
                accessorFn: ({ batteryLow }) => batteryLow,
                cell: ({
                    row: {
                        original: { batteryLow },
                    },
                }) => (batteryLow === undefined ? "N/A" : <span className={batteryLow ? "text-error" : undefined}>{String(batteryLow)}</span>),
                filterFn: "equals",
                meta: { filterVariant: "boolean" },
            },
            {
                // allows including/excluding with string+select
                id: "disabled",
                size: 100,
                header: t(($) => $.disabled, { ns: "common" }),
                accessorFn: ({ device }) => `${Boolean(device.disabled)}`,
                filterFn: "equals",
                meta: { filterVariant: "select" },
            },
            {
                id: "actions",
                minSize: 130,
                cell: ({
                    row: {
                        original: { sourceIdx, device, state },
                    },
                }) => {
                    return (
                        <DeviceControlGroup
                            sourceIdx={sourceIdx}
                            device={device}
                            otaState={state.update?.state}
                            homeassistantEnabled={bridgeInfo[sourceIdx].config.homeassistant.enabled}
                            renameDevice={renameDevice}
                            removeDevice={removeDevice}
                            configureDevice={configureDevice}
                            interviewDevice={interviewDevice}
                            btnClassName="btn-sm"
                        />
                    );
                },
                enableSorting: false,
                enableColumnFilter: false,
                enableGlobalFilter: false,
            },
        ],
        [bridgeInfo, renameDevice, removeDevice, configureDevice, interviewDevice, t],
    );

    const table = useTable({
        id: "all-devices",
        columns,
        data,
        visibleColumns: {
            source: MULTI_INSTANCE,
            type: false,
            power_source: false,
            battery_level: false,
            battery_low: false,
            disabled: false,
            oui: false,
        },
        sorting: [{ id: "friendly_name", desc: false }],
    });

    return (
        <>
            <NavBarContent>
                <TableSearch {...table} />
            </NavBarContent>

            <div className="mb-5">
                <Table id="all-devices" {...table} />
            </div>
        </>
    );
}
