import NiceModal from "@ebay/nice-modal-react";
import { faLink, faServer, faUnlink } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import type { ColumnDef, RowSelectionState } from "@tanstack/react-table";
import { type JSX, useCallback, useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router";
import Button from "../components/Button.js";
import {
    type Action,
    aggregateBindings,
    type BindingRule,
    type BindingRuleTargetDevice,
    type BindingRuleTargetGroup,
    getRuleDst,
    makeDefaultBinding,
} from "../components/binding/index.js";
import ConfirmButton from "../components/ConfirmButton.js";
import DeviceImage from "../components/device/DeviceImage.js";
import BindRow from "../components/device-page/BindRow.js";
import { BindingRuleModal } from "../components/modal/components/BindingRuleModal.js";
import { BindingsBatchEditModal } from "../components/modal/components/BindingsBatchEditModal.js";
import IndeterminateCheckbox from "../components/ota-page/IndeterminateCheckbox.js";
import DevicePicker from "../components/pickers/DevicePicker.js";
import FieldPicker from "../components/pickers/FieldPicker.js";
import SourceDot from "../components/SourceDot.js";
import Table from "../components/table/Table.js";
import TableSearch from "../components/table/TableSearch.js";
import { useTable } from "../hooks/useTable.js";
import { NavBarContent } from "../layout/NavBarContext.js";
import { API_NAMES, MULTI_INSTANCE, useAppStore } from "../store.js";
import type { Device } from "../types.js";
import { getEndpoints } from "../utils.js";
import { sendMessage } from "../websocket/WebSocketManager.js";

export type BindingTableData = {
    sourceIdx: number;
    device: Device;
    rule: BindingRule;
};

export default function BindingsPage(): JSX.Element {
    const devices = useAppStore((state) => state.devices);
    const groups = useAppStore((state) => state.groups);
    const { t } = useTranslation(["zigbee", "common"]);
    const [newRuleSourceIdx, setNewRuleSourceIdx] = useState(0);
    const [newRuleDevice, setNewRuleDevice] = useState<Device | null>(null);
    const [newRuleSourceEndpoint, setNewRuleSourceEndpoint] = useState<string>("");
    const [newRuleDraft, setNewRuleDraft] = useState<BindingRule | null>(null);
    const [rowSelection, setRowSelection] = useState<RowSelectionState>({});

    // biome-ignore lint/correctness/useExhaustiveDependencies: specific trigger
    useEffect(() => {
        setRowSelection({});
    }, [devices]);

    const data = useMemo<BindingTableData[]>(() => {
        const rows: BindingTableData[] = [];

        for (let sourceIdx = 0; sourceIdx < API_NAMES.length; sourceIdx++) {
            const sourceDevices = devices[sourceIdx] ?? [];

            for (const device of sourceDevices) {
                for (const rule of aggregateBindings(device)) {
                    rows.push({
                        sourceIdx,
                        device,
                        rule,
                    });
                }
            }
        }

        return rows;
    }, [devices]);

    const rowSelectionCount = useMemo(() => Object.keys(rowSelection).length, [rowSelection]);

    // biome-ignore lint/correctness/useExhaustiveDependencies: can't dep table
    const actOnFilteredSelected = useCallback(
        async ([unbind, clusters]: [boolean | undefined, string[] | undefined]) => {
            const promises: Promise<void>[] = [];

            for (const row of table.table.getFilteredRowModel().rows) {
                if (row.getIsSelected()) {
                    const { sourceIdx, rule } = row.original;

                    promises.push(
                        sendMessage(sourceIdx, unbind ? "bridge/request/device/unbind" : "bridge/request/device/bind", {
                            from: rule.source.ieee_address,
                            from_endpoint: rule.source.endpoint,
                            to: rule.target.type === "group" ? rule.target.id : rule.target.ieee_address,
                            to_endpoint: rule.target.type === "endpoint" ? rule.target.endpoint : undefined,
                            clusters: clusters ?? rule.clusters,
                        }),
                    );
                }
            }

            setRowSelection({});

            if (promises.length > 0) {
                await Promise.allSettled(promises);
            }
        },
        [devices, groups],
    );

    // biome-ignore lint/correctness/useExhaustiveDependencies: can't dep table
    const clearOnFilteredSelected = useCallback(async (all: boolean) => {
        const promises: Promise<void>[] = [];
        // de-dupe
        const targets = new Set<string>();

        for (const row of table.table.getFilteredRowModel().rows) {
            if (row.getIsSelected()) {
                const { sourceIdx, device } = row.original;

                if (targets.has(device.ieee_address)) {
                    continue;
                }

                targets.add(device.ieee_address);
                promises.push(
                    sendMessage(sourceIdx, "bridge/request/device/binds/clear", {
                        target: device.ieee_address,
                        ieee_list: [all ? "0xffffffffffffffff" : (device.ieee_address as `0x${string}`)],
                    }),
                );
            }
        }

        setRowSelection({});

        if (promises.length > 0) {
            await Promise.allSettled(promises);
        }
    }, []);

    const availableSourceEndpoints = useMemo(() => getEndpoints(newRuleDevice), [newRuleDevice]);

    useEffect(() => {
        if (newRuleDevice && newRuleSourceEndpoint) {
            setNewRuleDraft(makeDefaultBinding(newRuleDevice.ieee_address, newRuleSourceEndpoint));
        } else {
            setNewRuleDraft(null);
        }
    }, [newRuleSourceEndpoint, newRuleDevice]);

    const applyRule = useCallback(
        async (sourceIdx: number, action: Action, stateRule: BindingRule): Promise<void> => {
            const dst = getRuleDst(stateRule.target, devices[sourceIdx], groups[sourceIdx]);

            if (!dst) {
                return;
            }

            const payload = {
                from: stateRule.source.ieee_address,
                from_endpoint: stateRule.source.endpoint,
                to: dst.to,
                to_endpoint: dst.toEndpoint,
                clusters: stateRule.clusters,
            };

            if (action === "Bind") {
                await sendMessage(sourceIdx, "bridge/request/device/bind", payload);
            } else {
                await sendMessage(sourceIdx, "bridge/request/device/unbind", payload);
            }
        },
        [devices, groups],
    );

    const applyNewRule = useCallback(
        async ([action, rule]: [Action, BindingRule]): Promise<void> => {
            if (!newRuleDevice) {
                return;
            }

            await applyRule(newRuleSourceIdx, action, rule);
            setNewRuleSourceIdx(0);
            setNewRuleDevice(null);
            setNewRuleSourceEndpoint("");
        },
        [applyRule, newRuleSourceIdx, newRuleDevice],
    );

    const columns = useMemo<ColumnDef<BindingTableData, unknown>[]>(
        () => [
            {
                id: "select",
                size: 45,
                header: ({ table }) => (
                    <IndeterminateCheckbox
                        checked={table.getIsAllRowsSelected()}
                        indeterminate={table.getIsSomeRowsSelected()}
                        onChange={table.getToggleAllRowsSelectedHandler()}
                    />
                ),
                accessorFn: () => "",
                cell: ({ row }) => (
                    <input
                        type="checkbox"
                        className="checkbox"
                        checked={row.getIsSelected()}
                        disabled={!row.getCanSelect()}
                        onChange={row.getToggleSelectedHandler()}
                    />
                ),
                enableGlobalFilter: false,
                enableColumnFilter: false,
                enableSorting: false,
            },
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
                accessorFn: ({ device }) => `${device.friendly_name} ${device.ieee_address} ${device.definition?.model ?? ""}`,
                cell: ({
                    row: {
                        original: { sourceIdx, device },
                    },
                }) => (
                    <div className="flex items-center gap-3">
                        <div className="avatar">
                            <div className="h-11 w-11" style={{ overflow: "visible" }}>
                                <DeviceImage device={device} disabled={device.disabled} />
                            </div>
                        </div>
                        {/* min-w-0 serves to properly truncate content */}
                        <div className="flex-grow flex flex-col min-w-0">
                            <Link to={`/device/${sourceIdx}/${device.ieee_address}/bind`} className="link link-hover truncate">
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
                id: "source_endpoint",
                size: 110,
                header: t(($) => $.source_endpoint, { ns: "common" }),
                accessorFn: ({ rule }) => `${rule.source.endpoint}`,
                cell: ({ renderValue }) => <div className="text-center">{renderValue<string>()}</div>,
                filterFn: "includesString",
                meta: { filterVariant: "text" },
            },
            {
                id: "type",
                size: 120,
                header: t(($) => $.type, { ns: "zigbee" }),
                accessorFn: ({ rule }) => t(($) => (rule.target.type === "group" ? $.group : $.device), { ns: "zigbee" }),
                filterFn: "equals",
                meta: { filterVariant: "select", showFacetedOccurrences: true },
            },
            {
                id: "destination",
                size: 144,
                header: t(($) => $.destination, { ns: "common" }),
                accessorFn: ({ sourceIdx, rule }) => {
                    if (rule.target.type === "group") {
                        const friendlyName = groups[sourceIdx].find((g) => g.id === (rule.target as BindingRuleTargetGroup).id)?.friendly_name;

                        return friendlyName ? friendlyName : `${t(($) => $.unknown)}: ${rule.target.id}`;
                    }

                    const friendlyName = devices[sourceIdx].find(
                        (d) => d.ieee_address === (rule.target as BindingRuleTargetDevice).ieee_address,
                    )?.friendly_name;

                    return friendlyName ? friendlyName : `${t(($) => $.unknown)}: ${rule.target.ieee_address}`;
                },
                cell: ({ getValue }) => {
                    const destination = getValue<string>();
                    return (
                        <div className="truncate" title={destination}>
                            {destination}
                        </div>
                    );
                },
                filterFn: "includesString",
                meta: { filterVariant: "text", textFaceted: true },
            },
            {
                id: "destination_endpoint",
                size: 110,
                header: t(($) => $.destination_endpoint, { ns: "common" }),
                accessorFn: ({ rule }) => (rule.target.type === "group" ? "N/A" : `${rule.target.endpoint}`),
                cell: ({ renderValue }) => <div className="text-center">{renderValue<string>()}</div>,
                filterFn: "includesString",
                meta: { filterVariant: "text" },
            },
            {
                id: "clusters",
                minSize: 200,
                header: t(($) => $.clusters, { ns: "common" }),
                accessorFn: ({ rule }) => rule.clusters.join(", "),
                cell: ({
                    row: {
                        original: { rule },
                    },
                }) => (
                    <div className="flex flex-row flex-wrap gap-1">
                        {rule.clusters.map((cluster) => (
                            <span key={cluster} className="badge badge-ghost badge-sm">
                                {cluster}
                            </span>
                        ))}
                    </div>
                ),
                filterFn: "includesString",
                meta: { filterVariant: "text" },
            },
            {
                id: "actions",
                size: 110,
                cell: ({
                    row: {
                        original: { sourceIdx, device, rule },
                    },
                }) => (
                    <div className="join join-horizontal">
                        <Button<void>
                            className="btn btn-sm btn-square btn-outline btn-primary join-item tooltip-end"
                            title={t(($) => $.bind, { ns: "common" })}
                            onClick={async () =>
                                await NiceModal.show(BindingRuleModal, {
                                    sourceIdx,
                                    device,
                                    devices: devices[sourceIdx],
                                    groups: groups[sourceIdx],
                                    rule,
                                    onApply: async (args) => await applyRule(sourceIdx, args[0], args[1]),
                                })
                            }
                        >
                            <FontAwesomeIcon icon={faLink} />
                        </Button>
                        {!rule.isNew ? (
                            <ConfirmButton<void>
                                title={t(($) => $.unbind, { ns: "common" })}
                                className="btn btn-sm btn-square btn-error btn-outline join-item tooltip-end"
                                onClick={async () => await applyRule(sourceIdx, "Unbind", rule)}
                                modalDescription={t(($) => $.dialog_confirmation_prompt, { ns: "common" })}
                                modalCancelLabel={t(($) => $.cancel, { ns: "common" })}
                            >
                                <FontAwesomeIcon icon={faUnlink} />
                            </ConfirmButton>
                        ) : null}
                    </div>
                ),
                enableSorting: false,
                enableColumnFilter: false,
                enableGlobalFilter: false,
            },
        ],
        [applyRule, devices, groups, t],
    );

    const table = useTable({
        id: "all-bindings",
        columns,
        data,
        visibleColumns: { source: MULTI_INSTANCE },
        sorting: [
            { id: "friendly_name", desc: false },
            { id: "source_endpoint", desc: false },
        ],
        rowSelection,
        onRowSelectionChange: setRowSelection,
    });

    return (
        <>
            <NavBarContent>
                <TableSearch {...table} expandSearch />
            </NavBarContent>

            <div className="mb-2 @container rounded-field border border-base-content/10 bg-base-200/35 px-3 py-2">
                <div
                    className={`grid items-end gap-x-3 gap-y-2 [&>fieldset]:min-w-0 [&>fieldset>div]:min-w-0 [&>fieldset>select]:w-full ${MULTI_INSTANCE ? "@min-[26rem]:grid-cols-2 @min-[26rem]:@max-[40rem]:[&>fieldset:last-child]:col-span-2 @min-[40rem]:grid-cols-[minmax(7rem,1fr)_minmax(14rem,2fr)_minmax(9rem,1fr)]" : "@min-[26rem]:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]"}`}
                >
                    {MULTI_INSTANCE ? (
                        <FieldPicker
                            label={t(($) => $.source, { ns: "common" })}
                            value={String(newRuleSourceIdx)}
                            options={API_NAMES.map((label, index) => ({ label, value: String(index) }))}
                            onChange={(value) => {
                                setNewRuleSourceIdx(Number(value));
                                setNewRuleDevice(null);
                                setNewRuleSourceEndpoint("");
                            }}
                        />
                    ) : null}
                    <DevicePicker
                        themedMenu
                        label={t(($) => $.device, { ns: "zigbee" })}
                        devices={devices[newRuleSourceIdx] ?? []}
                        value={newRuleDevice?.ieee_address ?? ""}
                        onChange={(entity) => {
                            if (entity && "ieee_address" in entity) {
                                setNewRuleDevice(entity);
                                setNewRuleSourceEndpoint("");
                            } else {
                                setNewRuleDevice(null);
                            }
                        }}
                        disabled={(devices[newRuleSourceIdx] ?? []).length === 0}
                    />
                    <FieldPicker
                        label={t(($) => $.source_endpoint, { ns: "common" })}
                        options={Array.from(availableSourceEndpoints, (endpoint) => ({ label: String(endpoint), value: String(endpoint) }))}
                        value={newRuleSourceEndpoint}
                        placeholder={t(($) => $.select_endpoint, { ns: "common" })}
                        disabled={
                            !newRuleDevice ||
                            availableSourceEndpoints.size === 0 ||
                            (newRuleSourceEndpoint !== "" && availableSourceEndpoints.size === 1)
                        }
                        onChange={setNewRuleSourceEndpoint}
                    />
                </div>
                {newRuleDevice && newRuleDraft ? (
                    <div className="mt-2 min-w-0 border-t border-dashed border-base-content/20 pt-2">
                        <BindRow
                            sourceIdx={newRuleSourceIdx}
                            device={newRuleDevice}
                            devices={devices[newRuleSourceIdx] ?? []}
                            groups={groups[newRuleSourceIdx] ?? []}
                            rule={newRuleDraft}
                            onApply={applyNewRule}
                            showDivider={false}
                            responsive
                        />
                    </div>
                ) : null}
            </div>

            <div className="mb-2 @container">
                <div className="grid grid-cols-1 gap-2 @min-[28rem]:grid-cols-2 @min-[56rem]:grid-cols-4 [&>.btn]:h-auto [&>.btn]:min-h-(--size) [&>.btn]:min-w-0 [&>.btn]:py-1.5 [&>.btn]:whitespace-normal [&>.btn]:wrap-anywhere">
                    <Button<void>
                        className="btn btn-outline btn-error btn-sm"
                        title={t(($) => $.bind_selected, { ns: "common" })}
                        onClick={async () =>
                            await NiceModal.show(BindingsBatchEditModal, {
                                devices,
                                selectedRows: table.table.getFilteredRowModel().rows.filter((r) => r.getIsSelected()),
                                onApply: actOnFilteredSelected,
                            })
                        }
                        disabled={rowSelectionCount === 0}
                    >
                        {`${t(($) => $.bind_selected, { ns: "common" })} (${rowSelectionCount})`}
                    </Button>
                    <ConfirmButton
                        item={[true, undefined]}
                        className="btn btn-outline btn-error btn-sm"
                        onClick={actOnFilteredSelected}
                        title={t(($) => $.unbind_selected, { ns: "common" })}
                        disabled={rowSelectionCount === 0}
                        modalDescription={t(($) => $.dialog_confirmation_prompt, { ns: "common" })}
                        modalCancelLabel={t(($) => $.cancel, { ns: "common" })}
                    >
                        {`${t(($) => $.unbind_selected, { ns: "common" })} (${rowSelectionCount})`}
                    </ConfirmButton>
                    <ConfirmButton
                        item={false}
                        className="btn btn-outline btn-error btn-sm"
                        onClick={clearOnFilteredSelected}
                        title={t(($) => $.clear_self_as_source, { ns: "common" })}
                        disabled={rowSelectionCount === 0}
                        modalDescription={t(($) => $.dialog_confirmation_prompt, { ns: "common" })}
                        modalCancelLabel={t(($) => $.cancel, { ns: "common" })}
                    >
                        {`${t(($) => $.clear_self_as_source, { ns: "common" })} (${rowSelectionCount})`}
                    </ConfirmButton>
                    <ConfirmButton
                        item={true}
                        className="btn btn-outline btn-error btn-sm"
                        onClick={clearOnFilteredSelected}
                        title={t(($) => $.clear_all, { ns: "common" })}
                        disabled={rowSelectionCount === 0}
                        modalDescription={t(($) => $.dialog_confirmation_prompt, { ns: "common" })}
                        modalCancelLabel={t(($) => $.cancel, { ns: "common" })}
                    >
                        {`${t(($) => $.clear_all, { ns: "common" })} (${rowSelectionCount})`}
                    </ConfirmButton>
                </div>
            </div>

            <div className="mb-5">
                <Table id="all-bindings" {...table} showTopScrollbar />
            </div>
        </>
    );
}
