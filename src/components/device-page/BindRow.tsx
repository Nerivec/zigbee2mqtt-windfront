import { faLink, faUnlink } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { memo, useCallback, useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import type { AppState } from "../../store.js";
import type { Device, Group } from "../../types.js";
import { getEndpoints, isDevice } from "../../utils.js";
import Button from "../Button.js";
import { type Action, type BindingRule, findPossibleClusters, isValidBindingRule } from "../binding/index.js";
import ConfirmButton from "../ConfirmButton.js";
import ClusterMultiPicker from "../pickers/ClusterMultiPicker.js";
import DevicePicker from "../pickers/DevicePicker.js";
import EndpointPicker from "../pickers/EndpointPicker.js";
import FieldPicker from "../pickers/FieldPicker.js";

interface BindRowProps {
    sourceIdx: number;
    devices: AppState["devices"][number];
    rule: BindingRule;
    groups: Group[];
    device: Device;
    onApply(args: [Action, BindingRule]): Promise<void>;
    showDivider: boolean;
    hideUnbind?: boolean;
    responsive?: boolean;
}

const BindRow = memo(({ devices, groups, device, rule, onApply, showDivider, hideUnbind = false, responsive }: BindRowProps) => {
    const [stateRule, setStateRule] = useState(rule);
    const { t } = useTranslation(["common", "zigbee"]);

    useEffect(() => {
        setStateRule(rule);
    }, [rule]);

    const onDestinationChange = useCallback((destination?: Device | Group): void => {
        if (!destination) {
            return;
        }

        const target = isDevice(destination)
            ? { type: "endpoint" as const, ieee_address: destination.ieee_address, endpoint: "" }
            : { type: "group" as const, id: destination.id };

        setStateRule((prev) => ({ ...prev, target, clusters: [] }));
    }, []);

    const onDestinationEndpointChange = useCallback(
        (endpoint: string): void => {
            if (stateRule.target.type === "endpoint") {
                setStateRule((prev) => ({ ...prev, target: { ...prev.target, endpoint }, clusters: [] }));
            }
        },
        [stateRule.target.type],
    );

    const onClustersChange = useCallback((clusters: string[]): void => {
        setStateRule((prev) => ({ ...prev, clusters }));
    }, []);

    const target = useMemo(() => {
        const { target } = stateRule;

        return target.type === "group"
            ? groups.find((g) => g.id === target.id)
            : devices.find((device) => device.ieee_address === target.ieee_address);
    }, [stateRule, devices, groups]);
    const destinationEndpoints = useMemo(() => getEndpoints(target), [target]);
    const possibleClusters = useMemo(() => findPossibleClusters(stateRule, device.endpoints, target), [device.endpoints, stateRule, target]);
    const isValidRule = useMemo(() => isValidBindingRule(stateRule), [stateRule]);

    return (
        <>
            <div
                className={
                    responsive
                        ? `grid items-end @min-[0px]/device-binding:items-start gap-x-3 gap-y-2 @min-[26rem]:grid-cols-2 [&>fieldset]:min-w-0 ${stateRule.target.type === "endpoint" ? "@min-[48rem]:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_minmax(0,2fr)_minmax(0,1fr)] @min-[48rem]/device-binding:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_minmax(0,3fr)]!" : "@min-[26rem]:@max-[48rem]:[&>fieldset:last-child]:col-span-2 @min-[48rem]:grid-cols-[minmax(0,2fr)_minmax(0,2fr)_minmax(0,1fr)] @min-[48rem]/device-binding:grid-cols-2!"}`
                        : "flex flex-row flex-wrap gap-2"
                }
            >
                <DevicePicker
                    themedMenu={responsive}
                    label={t(($) => $.destination)}
                    disabled={!stateRule.isNew}
                    value={"ieee_address" in stateRule.target ? stateRule.target.ieee_address : stateRule.target.id}
                    devices={devices}
                    groups={groups}
                    onChange={onDestinationChange}
                    required
                />
                {stateRule.target.type === "endpoint" ? (
                    responsive ? (
                        <FieldPicker
                            label={t(($) => $.destination_endpoint)}
                            placeholder={t(($) => $.select_endpoint)}
                            options={Array.from(destinationEndpoints, (endpoint) => ({ label: String(endpoint), value: String(endpoint) }))}
                            value={String(stateRule.target.endpoint)}
                            disabled={
                                !stateRule.isNew ||
                                destinationEndpoints.size === 0 ||
                                (stateRule.target.endpoint !== "" && destinationEndpoints.size === 1)
                            }
                            onChange={onDestinationEndpointChange}
                            revealDown
                        />
                    ) : (
                        <EndpointPicker
                            label={t(($) => $.destination_endpoint)}
                            disabled={!stateRule.isNew}
                            values={destinationEndpoints}
                            value={stateRule.target.endpoint}
                            onChange={onDestinationEndpointChange}
                        />
                    )
                ) : !responsive ? (
                    <div className="w-32" />
                ) : null}
                <div className={responsive ? "min-w-0 @min-[26rem]/device-binding:@max-[48rem]/device-binding:col-span-full" : "grow w-128"}>
                    <ClusterMultiPicker
                        themedMenu={responsive}
                        label={t(($) => $.clusters)}
                        clusters={possibleClusters}
                        value={stateRule.clusters}
                        onChange={onClustersChange}
                    />
                </div>
                <fieldset
                    className={
                        responsive
                            ? "fieldset min-w-0 @min-[0px]/device-binding:col-span-full @min-[0px]/device-binding:mt-1 @min-[0px]/device-binding:rounded-field @min-[0px]/device-binding:border @min-[0px]/device-binding:border-base-content/10 @min-[0px]/device-binding:bg-base-300/30 @min-[0px]/device-binding:px-3 @min-[0px]/device-binding:pb-3"
                            : "fieldset ml-auto"
                    }
                >
                    <legend className="fieldset-legend @min-[0px]/device-binding:px-1 @min-[0px]/device-binding:text-base-content/75">
                        {t(($) => $.actions)}
                    </legend>
                    <div
                        className={
                            responsive
                                ? "flex flex-wrap gap-2 [&>.btn]:h-auto [&>.btn]:min-h-10 [&>.btn]:flex-1 [&>.btn]:whitespace-normal [&>.btn]:py-2 @min-[26rem]/device-binding:justify-end @min-[26rem]/device-binding:[&>.btn]:flex-none"
                                : "join join-horizontal"
                        }
                    >
                        <Button<[Action, BindingRule]>
                            item={["Bind", stateRule]}
                            disabled={!isValidRule}
                            title={t(($) => $.bind)}
                            className={`btn btn-primary btn-outline ${responsive ? "" : "join-item"}`}
                            onClick={onApply}
                        >
                            <FontAwesomeIcon icon={faLink} />
                            {t(($) => $.bind)}&nbsp;
                        </Button>
                        {!hideUnbind && !stateRule.isNew ? (
                            <ConfirmButton<[Action, BindingRule]>
                                item={["Unbind", stateRule]}
                                disabled={!isValidRule}
                                title={t(($) => $.unbind)}
                                className={`btn btn-error btn-outline${responsive ? "" : " join-item"}`}
                                onClick={onApply}
                                modalDescription={t(($) => $.dialog_confirmation_prompt, { ns: "common" })}
                                modalCancelLabel={t(($) => $.cancel, { ns: "common" })}
                            >
                                <FontAwesomeIcon icon={faUnlink} />
                                &nbsp;{t(($) => $.unbind)}
                            </ConfirmButton>
                        ) : null}
                    </div>
                </fieldset>
            </div>
            {showDivider ? <div className="divider my-0" /> : null}
        </>
    );
});

export default BindRow;
