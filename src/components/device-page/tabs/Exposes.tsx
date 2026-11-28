import { useCallback } from "react";
import { useTranslation } from "react-i18next";
import { useShallow } from "zustand/react/shallow";
import { useAppStore } from "../../../store.js";
import type { Device } from "../../../types.js";
import { sendMessage } from "../../../websocket/WebSocketManager.js";
import Feature from "../../features/Feature.js";
import FeatureWrapper from "../../features/FeatureWrapper.js";
import { getFeatureKey } from "../../features/index.js";

type ExposesProps = {
    sourceIdx: number;
    device: Device;
};

export default function Exposes({ sourceIdx, device }: ExposesProps) {
    const { t } = useTranslation("common");
    const deviceState = useAppStore(useShallow((state) => state.deviceStates[sourceIdx][device.friendly_name] ?? {}));

    const onChange = useCallback(
        async (value: Record<string, unknown>) => {
            await sendMessage<"{friendlyNameOrId}/set">(
                sourceIdx,
                // @ts-expect-error templated API endpoint
                `${device.ieee_address}/set`,
                value,
            );
        },
        [sourceIdx, device.ieee_address],
    );

    const onRead = useCallback(
        async (value: Record<string, unknown>) => {
            await sendMessage<"{friendlyNameOrId}/get">(
                sourceIdx,
                // @ts-expect-error templated API endpoint
                `${device.ieee_address}/get`,
                value,
            );
        },
        [sourceIdx, device.ieee_address],
    );

    return device.definition?.exposes?.length ? (
        <div className="@container/device-exposes list min-w-0 rounded-field border border-base-content/10 bg-base-200/30 [&_.list-row:where(:nth-child(even))]:bg-base-content/3 [&_.list-row:hover]:bg-primary/8 [&_.list-row:focus-within]:bg-primary/8 motion-safe:[&_.list-row]:transition-colors motion-safe:[&_.list-row]:duration-300 motion-safe:[&_.list-row]:ease-in-out [&_.btn.tooltip]:tooltip-end [&_.btn.tooltip:before]:max-w-40 [&_.btn.tooltip:before]:whitespace-normal">
            {device.definition.exposes.map((expose) => (
                <Feature
                    key={getFeatureKey(expose)}
                    feature={expose}
                    device={device}
                    deviceState={deviceState}
                    onChange={onChange}
                    onRead={onRead}
                    featureWrapperClass={FeatureWrapper}
                    parentFeatures={[]}
                />
            ))}
        </div>
    ) : (
        t(($) => $.empty_exposes_definition)
    );
}
