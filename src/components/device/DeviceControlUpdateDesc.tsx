import NiceModal from "@ebay/nice-modal-react";
import { faEdit } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { memo } from "react";
import { useTranslation } from "react-i18next";
import type { Device } from "../../types.js";
import Button from "../Button.js";
import { UpdateDeviceDescModal } from "../modal/components/EditDeviceDescModal.js";

interface DeviceControlUpdateDescProps {
    device: Device;
    setDeviceDescription(old: string, newDesc: string): Promise<void>;
}

const DeviceControlUpdateDesc = memo(({ device, setDeviceDescription }: DeviceControlUpdateDescProps) => {
    const { t } = useTranslation("zigbee");

    return (
        <Button<void>
            className="btn btn-outline btn-primary btn-sm h-auto min-h-8 max-w-full whitespace-normal py-1"
            onClick={async () =>
                await NiceModal.show(UpdateDeviceDescModal, {
                    device,
                    setDeviceDescription,
                })
            }
        >
            <FontAwesomeIcon icon={faEdit} className="shrink-0" />
            {t(($) => $.edit_description)}
        </Button>
    );
});

export default DeviceControlUpdateDesc;
