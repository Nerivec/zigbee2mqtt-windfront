import NiceModal from "@ebay/nice-modal-react";
import saveAs from "file-saver";
import { useCallback } from "react";
import { useTranslation } from "react-i18next";
import { useShallow } from "zustand/react/shallow";
import { useAppStore } from "../../../store.js";
import { downloadAsZip } from "../../../utils.js";
import { sendMessage } from "../../../websocket/WebSocketManager.js";
import Button from "../../Button.js";
import ConfirmButton from "../../ConfirmButton.js";
import { AddInstallCodeModal } from "../../modal/components/AddInstallCodeModal.js";
import { ImageLocaliser } from "../ImageLocaliser.js";

type ToolsProps = { sourceIdx: number };

export default function Tools({ sourceIdx }: ToolsProps) {
    const setBackupPreparing = useAppStore((state) => state.setBackupPreparing);
    const bridgeInfo = useAppStore(useShallow((state) => state.bridgeInfo[sourceIdx]));
    const backup = useAppStore(useShallow((state) => state.backup[sourceIdx]));
    const preparingBackup = useAppStore(useShallow((state) => state.preparingBackup[sourceIdx]));
    const devices = useAppStore(useShallow((state) => state.devices[sourceIdx]));
    const { t } = useTranslation(["settings", "common"]);

    const downloadBackup = useCallback((): void => {
        if (backup) {
            const backupFileName = `z2m-backup.${bridgeInfo.version}.${Date.now()}.zip`;

            saveAs(`data:application/zip;base64,${backup}`, backupFileName);
        }
    }, [backup, bridgeInfo.version]);

    return (
        <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,14rem),1fr))] items-start gap-2 rounded-field border border-base-content/10 bg-base-200/35 p-3 [&>.btn]:h-auto [&>.btn]:min-h-10 [&>.btn]:whitespace-normal">
            <ConfirmButton
                className="btn btn-outline btn-error"
                onClick={async () => await sendMessage(sourceIdx, "bridge/request/restart", "")}
                title={t(($) => $.restart_zigbee2mqtt)}
                modalDescription={t(($) => $.dialog_confirmation_prompt, { ns: "common" })}
                modalCancelLabel={t(($) => $.cancel, { ns: "common" })}
            >
                {t(($) => $.restart_zigbee2mqtt)}
            </ConfirmButton>
            <Button
                className="btn btn-outline btn-primary"
                onClick={async () => await downloadAsZip(useAppStore.getState() as unknown as Record<string, unknown>, "state.json")}
            >
                {t(($) => $.download_state)}
            </Button>
            {preparingBackup ? (
                <Button className="btn btn-primary disabled">
                    <span className="loading loading-dots loading-xl" />
                </Button>
            ) : backup ? (
                <Button className="btn btn-outline btn-primary" onClick={downloadBackup}>
                    {t(($) => $.download_z2m_backup)}
                </Button>
            ) : (
                <Button
                    className="btn btn-outline btn-primary"
                    onClick={async () => {
                        setBackupPreparing(sourceIdx);
                        await sendMessage(sourceIdx, "bridge/request/backup", "");
                    }}
                >
                    {t(($) => $.request_z2m_backup)}
                </Button>
            )}
            <Button
                className="btn btn-outline btn-primary"
                onClick={async () =>
                    await NiceModal.show(AddInstallCodeModal, {
                        addInstallCode: async (code: string) => await sendMessage(sourceIdx, "bridge/request/install_code/add", { value: code }),
                    })
                }
            >
                {t(($) => $.add_install_code)}
            </Button>
            <ImageLocaliser sourceIdx={sourceIdx} devices={devices} />
        </div>
    );
}
