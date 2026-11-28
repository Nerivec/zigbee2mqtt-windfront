import { faSliders } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import startCase from "lodash/startCase.js";
import type { PropsWithChildren } from "react";
import { useTranslation } from "react-i18next";
import type { FeatureWrapperProps } from "../features/FeatureWrapper.js";
import { getFeatureIcon } from "../features/index.js";

export default function DashboardFeatureWrapper({ children, feature, deviceValue, endpointSpecific }: PropsWithChildren<FeatureWrapperProps>) {
    // @ts-expect-error `undefined` is fine
    const unit = feature.unit as string | undefined;
    const [fi, fiClassName] = getFeatureIcon(feature.name, deviceValue, unit, faSliders);
    const { t } = useTranslation("zigbee");
    const featureName = feature.name === "state" ? feature.property : feature.name;

    return (
        <div
            data-dashboard-feature=""
            className="mb-2 flex items-center gap-1.5 @min-[0px]/scene-editor:grid @min-[0px]/scene-editor:mb-0 @min-[0px]/scene-editor:rounded-field @min-[0px]/scene-editor:px-2 @min-[0px]/scene-editor:py-1.5 @min-[0px]/scene-editor:even:bg-base-content/3 @min-[0px]/scene-editor:hover:bg-primary/8 @min-[0px]/scene-editor:focus-within:bg-primary/8 @min-[0px]/scene-editor:motion-safe:transition-colors @min-[0px]/scene-editor:motion-safe:duration-300 @min-[0px]/scene-editor:motion-safe:ease-in-out @min-[0px]/scene-editor:grid-cols-[1rem_minmax(0,1fr)] @min-[23rem]/scene-editor:grid-cols-[1rem_minmax(0,2fr)_minmax(0,3fr)]"
        >
            <span aria-hidden="true" className="flex w-4 shrink-0 justify-center">
                <FontAwesomeIcon icon={fi} className={fiClassName} />
            </span>
            <div className="min-w-0 grow wrap-anywhere" title={featureName}>
                {startCase(featureName)}
                {!endpointSpecific && <span title={t(($) => $.endpoint)}>{feature.endpoint ? ` (${feature.endpoint})` : null}</span>}
            </div>
            <div
                data-dashboard-feature-control=""
                className="shrink-1 *:bg-base-200 @min-[0px]/scene-editor:col-start-2 @min-[0px]/scene-editor:*:bg-transparent @min-[0px]/scene-editor:min-w-0 @min-[0px]/scene-editor:[&_.toggle]:justify-self-end @min-[23rem]/scene-editor:col-start-3"
            >
                {children}
            </div>
        </div>
    );
}
