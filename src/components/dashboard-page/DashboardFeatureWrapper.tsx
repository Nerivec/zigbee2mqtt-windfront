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
        <div className="mb-2 flex items-center gap-1.5">
            <span aria-hidden="true" className="flex w-4 shrink-0 justify-center">
                <FontAwesomeIcon icon={fi} className={fiClassName} />
            </span>
            <div className="min-w-0 grow wrap-anywhere" title={featureName}>
                {startCase(featureName)}
                {!endpointSpecific && <span title={t(($) => $.endpoint)}>{feature.endpoint ? ` (${feature.endpoint})` : null}</span>}
            </div>
            <div className="shrink-1 *:bg-base-200">{children}</div>
        </div>
    );
}
