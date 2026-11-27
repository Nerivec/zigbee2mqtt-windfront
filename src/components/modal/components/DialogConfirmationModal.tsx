import NiceModal, { useModal } from "@ebay/nice-modal-react";
import { faExclamationTriangle } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { type JSX, useCallback, useEffect } from "react";
import Button from "../../Button.js";
import Modal from "../Modal.js";

export type DialogConfirmationModalProps = {
    onConfirmHandler(): Promise<void>;
    modalTitle: string;
    modalDescription: string;
    modalCancelLabel: string;
    modalConfirmLabel?: string;
};

export const DialogConfirmationModal = NiceModal.create((props: DialogConfirmationModalProps): JSX.Element => {
    const { onConfirmHandler, modalTitle, modalDescription, modalCancelLabel, modalConfirmLabel } = props;
    const modal = useModal();

    const onConfirm = useCallback(async () => {
        modal.remove();
        await onConfirmHandler();
    }, [modal, onConfirmHandler]);

    useEffect(() => {
        const close = async (e: KeyboardEvent) => {
            if (e.key === "Escape") {
                e.preventDefault();
                modal.remove();
            } else if (e.key === "Enter") {
                e.preventDefault();
                await onConfirm();
            }
        };

        window.addEventListener("keydown", close);

        return () => window.removeEventListener("keydown", close);
    }, [modal, onConfirm]);

    return (
        <Modal
            isOpen={modal.visible}
            title={modalTitle}
            footer={
                <div className="grid gap-2 sm:grid-cols-[auto_minmax(0,1fr)]">
                    <Button className="btn btn-ghost" onClick={modal.remove}>
                        {modalCancelLabel}
                    </Button>
                    <Button className="btn btn-primary h-auto min-h-(--size) min-w-0 py-2 whitespace-normal wrap-anywhere" onClick={onConfirm}>
                        {modalConfirmLabel || modalTitle}
                    </Button>
                </div>
            }
        >
            <div className="flex items-start gap-3 rounded-field bg-base-content/5 px-3 py-3">
                <FontAwesomeIcon icon={faExclamationTriangle} className="mt-0.5 shrink-0 text-warning" />
                <p className="min-w-0 text-sm wrap-anywhere">{modalDescription}</p>
            </div>
        </Modal>
    );
});
