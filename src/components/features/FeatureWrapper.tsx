import { faSync } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import startCase from "lodash/startCase.js";
import { type PropsWithChildren, useCallback } from "react";
import { useTranslation } from "react-i18next";
import { type ColorFeature, FeatureAccessMode, type FeatureWithAnySubFeatures } from "../../types.js";
import Button from "../Button.js";
import { getFeatureIcon } from "./index.js";

export type FeatureWrapperProps = {
    feature: FeatureWithAnySubFeatures;
    parentFeatures: FeatureWithAnySubFeatures[];
    deviceValue?: unknown;
    onRead?(property: Record<string, unknown>): void;
    endpointSpecific?: boolean;
};

function isColorFeature(feature: FeatureWithAnySubFeatures): feature is ColorFeature {
    return feature.type === "composite" && (feature.name === "color_xy" || feature.name === "color_hs");
}

export default function FeatureWrapper({
    children,
    feature,
    deviceValue,
    onRead,
    endpointSpecific,
    parentFeatures,
}: PropsWithChildren<FeatureWrapperProps>) {
    const { t } = useTranslation("zigbee");
    // @ts-expect-error `undefined` is fine
    const unit = feature.unit as string | undefined;
    const [fi, fiClassName] = getFeatureIcon(feature.name, deviceValue, unit);
    const isReadable = onRead !== undefined && (Boolean(feature.property && feature.access & FeatureAccessMode.GET) || isColorFeature(feature));
    const parentFeature = parentFeatures[parentFeatures.length - 1];
    const featureName = feature.name === "state" ? feature.property : feature.name;
    let label = feature.label || startCase(featureName);

    if (parentFeature?.label && feature.name === "state" && parentFeature.type !== "light" && parentFeature.type !== "switch") {
        label = `${parentFeature.label} ${feature.label.charAt(0).toLowerCase()}${feature.label.slice(1)}`;
    }

    const onSyncClick = useCallback(
        (item: FeatureWithAnySubFeatures) => {
            if (item.property) {
                onRead?.({ [item.property]: "" });
            }
        },
        [onRead],
    );

    return (
        <div className="list-row p-3 @3xl/device-exposes:grid-cols-[auto_minmax(0,2fr)_minmax(0,3fr)_1.5rem] @3xl/device-exposes:items-start">
            <div>
                {/* prevent nested composite (most often used for grouping) from extra-indenting with invisible icon, better for small screen */}
                {parentFeatures.length > 0 && feature.type === "composite" && fiClassName === "opacity-0" ? null : (
                    <FontAwesomeIcon icon={fi} className={fiClassName} size="2xl" />
                )}
            </div>
            <div className="min-w-0 wrap-anywhere">
                <div title={featureName}>
                    {label}
                    {!endpointSpecific && feature.endpoint ? ` (${t(($) => $.endpoint)}: ${feature.endpoint})` : ""}
                </div>
                <div className="text-xs font-semibold opacity-60">{feature.description}</div>
            </div>
            <div className="list-col-wrap flex min-w-0 flex-col gap-2 @3xl/device-exposes:col-span-1 @3xl/device-exposes:col-start-3 @3xl/device-exposes:row-start-1">
                {children}
            </div>
            {isReadable && (
                <Button<FeatureWithAnySubFeatures>
                    item={feature}
                    onClick={onSyncClick}
                    className="btn btn-xs btn-square btn-primary btn-soft @3xl/device-exposes:col-start-4 @3xl/device-exposes:row-start-1"
                >
                    <FontAwesomeIcon icon={faSync} />
                </Button>
            )}
        </div>
    );
}
