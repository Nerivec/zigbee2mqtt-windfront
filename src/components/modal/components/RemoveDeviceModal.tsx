import NiceModal, { useModal } from "@ebay/nice-modal-react";
import { type ChangeEvent, type JSX, useCallback, useEffect, useId, useState } from "react";
import { useTranslation } from "react-i18next";
import type { Device } from "../../../types.js";
import Button from "../../Button.js";
import Modal from "../Modal.js";

type DeviceRemovalButtonProps = {
    sourceIdx: number;
    device: Device;
    removeDevice(sourceIdx: number, ieee: string, force: boolean, block: boolean, keepConfig: boolean, clearCache: boolean): Promise<void>;
};

export const RemoveDeviceModal = NiceModal.create(({ sourceIdx, device, removeDevice }: DeviceRemovalButtonProps): JSX.Element => {
    const modal = useModal();
    const forceNoticeId = useId();
    const { t } = useTranslation(["zigbee", "common"]);
    const [removeParams, setRemoveParams] = useState({ block: false, force: false, keepConfig: false, clearCache: false });

    const onDeviceRemovalParamChange = useCallback((e: ChangeEvent<HTMLInputElement>): void => {
        const { checked, name } = e.target;

        setRemoveParams((prev) => ({ ...prev, ...{ [name]: checked } }));
    }, []);

    const onRemoveClick = useCallback(async () => {
        modal.remove();
        await removeDevice(sourceIdx, device.ieee_address, removeParams.force, removeParams.block, removeParams.keepConfig, removeParams.clearCache);
    }, [sourceIdx, modal, removeDevice, device.ieee_address, removeParams]);

    useEffect(() => {
        const close = (e: KeyboardEvent) => {
            if (e.key === "Escape") {
                e.preventDefault();
                modal.remove();
            }
        };

        window.addEventListener("keydown", close);

        return () => window.removeEventListener("keydown", close);
    }, [modal]);

    return (
        <Modal
            isOpen={modal.visible}
            title={`${t(($) => $.remove_device)} ${device.friendly_name}`}
            footer={
                <div className="flex flex-wrap justify-end gap-2">
                    <Button className="btn btn-neutral min-w-0 max-w-full whitespace-normal wrap-anywhere" onClick={modal.remove}>
                        {t(($) => $.cancel, { ns: "common" })}
                    </Button>
                    <Button className="btn btn-error min-w-0 max-w-full whitespace-normal wrap-anywhere" onClick={onRemoveClick}>
                        {t(($) => $.delete, { ns: "common" })}
                    </Button>
                </div>
            }
        >
            <div className="divide-y divide-base-content/10">
                {(
                    [
                        ["force", t(($) => $.force_remove)],
                        ["block", t(($) => $.block_join)],
                        ["keepConfig", t(($) => $.keep_config)],
                        ["clearCache", t(($) => $.clear_cache)],
                    ] as const
                ).map(([name, label]) => (
                    <label key={name} className="flex cursor-pointer items-start gap-3 py-2.5">
                        <input
                            type="checkbox"
                            className="checkbox shrink-0"
                            name={name}
                            checked={removeParams[name]}
                            onChange={onDeviceRemovalParamChange}
                            aria-labelledby={name === "force" ? `${forceNoticeId}-label` : undefined}
                            aria-describedby={name === "force" ? forceNoticeId : undefined}
                        />
                        <span className="min-w-0 self-center wrap-anywhere text-sm">
                            <span id={name === "force" ? `${forceNoticeId}-label` : undefined} className="font-medium">
                                {label}
                            </span>
                            {name === "force" && (
                                <span id={forceNoticeId} className="mt-1 block text-xs text-base-content/70">
                                    {t(($) => $.force_remove_notice)}
                                </span>
                            )}
                        </span>
                    </label>
                ))}
            </div>
        </Modal>
    );
});
