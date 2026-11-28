import NiceModal from "@ebay/nice-modal-react";
import { faTrash } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import type { Row } from "@tanstack/react-table";
import { useCallback } from "react";
import { useTranslation } from "react-i18next";
import type { DashboardTableData } from "../../pages/Dashboard.js";
import { sendMessage } from "../../websocket/WebSocketManager.js";
import Button from "../Button.js";
import DeviceCard from "../device/DeviceCard.js";
import { EnumPopoverContext } from "../editors/EnumEditor.js";
import { RemoveDeviceModal } from "../modal/components/RemoveDeviceModal.js";
import DashboardFeatureWrapper from "./DashboardFeatureWrapper.js";

const DashboardItem = ({
    original: { sourceIdx, device, deviceState, deviceAvailability, features, lastSeenConfig, removeDevice },
}: Row<DashboardTableData>) => {
    const { t } = useTranslation("zigbee");

    const onCardChange = useCallback(
        async (value: unknown) => {
            await sendMessage<"{friendlyNameOrId}/set">(
                sourceIdx,
                // @ts-expect-error templated API endpoint
                `${device.ieee_address}/set`,
                value,
            );
        },
        [sourceIdx, device.ieee_address],
    );

    return (
        <div
            className={`mb-3 card bg-base-200 rounded-box shadow-md motion-safe:transition-shadow motion-safe:duration-200 hover:shadow-[0_0_8px_var(--tw-shadow-color)] hover:shadow-primary/25 [&_[data-dashboard-feature]]:mb-0 [&_[data-dashboard-feature]]:rounded-field [&_[data-dashboard-feature]]:px-2 [&_[data-dashboard-feature]]:py-1 [&_[data-dashboard-feature]:where(:nth-child(even))]:bg-base-content/3 [&_[data-dashboard-feature]:hover]:bg-primary/8 [&_[data-dashboard-feature]:focus-within]:bg-primary/8 motion-safe:[&_[data-dashboard-feature]]:transition-colors motion-safe:[&_[data-dashboard-feature]]:duration-300 motion-safe:[&_[data-dashboard-feature]]:ease-in-out [&_[data-dashboard-feature-control]>*]:bg-transparent ${deviceAvailability === "disabled" ? "card-dash border-warning/40" : deviceAvailability === "offline" ? "card-border border-error/50" : "card-border border-base-300"}`}
        >
            <EnumPopoverContext.Provider value={true}>
                <DeviceCard
                    features={features}
                    sourceIdx={sourceIdx}
                    device={device}
                    deviceState={deviceState}
                    onChange={onCardChange}
                    featureWrapperClass={DashboardFeatureWrapper}
                    lastSeenConfig={lastSeenConfig}
                    compactActions
                >
                    <div className="join join-horizontal">
                        <Button<void>
                            onClick={async () => await NiceModal.show(RemoveDeviceModal, { sourceIdx, device, removeDevice })}
                            className="btn btn-outline btn-error btn-square btn-sm join-item tooltip-left"
                            title={t(($) => $.remove_device)}
                        >
                            <FontAwesomeIcon icon={faTrash} />
                        </Button>
                    </div>
                </DeviceCard>
            </EnumPopoverContext.Provider>
        </div>
    );
};

const DashboardItemGuarded = (props: { data: Row<DashboardTableData> }) => {
    // when filtering, indexing can get "out-of-whack" it appears
    return props?.data ? <DashboardItem {...props.data} /> : null;
};

export default DashboardItemGuarded;
