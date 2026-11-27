import NiceModal, { useModal } from "@ebay/nice-modal-react";
import { type JSX, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import Button from "../../Button.js";
import CheckboxField from "../../form-fields/CheckboxField.js";
import InputField from "../../form-fields/InputField.js";
import Modal from "../Modal.js";

export type RenameActionProps = {
    sourceIdx: number;
    name: string;
    homeassistantEnabled: boolean;
    renameDevice(sourceIdx: number, old: string, newName: string, homeassistantRename: boolean): Promise<void>;
};
export const RenameDeviceModal = NiceModal.create(({ sourceIdx, homeassistantEnabled, name, renameDevice }: RenameActionProps): JSX.Element => {
    const modal = useModal();
    const { t } = useTranslation(["zigbee", "common"]);
    const [isHASSRename, setIsHASSRename] = useState(false);
    const [friendlyName, setFriendlyName] = useState(name);

    useEffect(() => {
        setFriendlyName(name);
    }, [name]);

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
            title={`${t(($) => $.rename_device)} ${name}`}
            footer={
                <div className="flex flex-wrap justify-end gap-2">
                    <Button className="btn btn-neutral min-w-0 max-w-full whitespace-normal wrap-anywhere" onClick={modal.remove}>
                        {t(($) => $.cancel, { ns: "common" })}
                    </Button>
                    <Button
                        className="btn btn-primary min-w-0 max-w-full whitespace-normal wrap-anywhere"
                        onClick={async () => {
                            modal.remove();
                            await renameDevice(sourceIdx, name, friendlyName, isHASSRename);
                        }}
                    >
                        {t(($) => $.rename_device)}
                    </Button>
                </div>
            }
        >
            <div className="flex flex-col gap-3 [&_label]:whitespace-normal">
                <InputField
                    className="input w-full min-w-0"
                    name="friendly_name"
                    label={t(($) => $.friendly_name, { ns: "common" })}
                    onChange={(e) => setFriendlyName(e.target.value)}
                    value={friendlyName}
                    type="text"
                />
                {homeassistantEnabled && (
                    <CheckboxField
                        detail={t(($) => $.update_Home_assistant_entity_id)}
                        name="update_Home_assistant_entity_id"
                        onChange={(e) => setIsHASSRename(e.target.checked)}
                        checked={isHASSRename}
                    />
                )}
            </div>
        </Modal>
    );
});
