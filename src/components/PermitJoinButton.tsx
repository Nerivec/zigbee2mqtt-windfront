import { faAngleDown, faTowerBroadcast } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { type Dispatch, type JSX, memo, type SetStateAction, useCallback, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import store2 from "store2";
import { useShallow } from "zustand/react/shallow";
import { PERMIT_JOIN_TIME_KEY } from "../localStoreConsts.js";
import { API_URLS, useAppStore } from "../store.js";
import type { Device } from "../types.js";
import { sendMessage } from "../websocket/WebSocketManager.js";
import Button from "./Button.js";
import PopoverDropdown from "./PopoverDropdown.js";
import SourceDot from "./SourceDot.js";
import Countdown from "./value-decorators/Countdown.js";

type PermitJoinButtonProps = {
    sidebarCollapsed: boolean;
};

type PermitJoinDropdownProps = {
    selectedRouter: [number, Device | undefined];
    setSelectedRouter: Dispatch<SetStateAction<[number, Device | undefined]>>;
};

const PermitJoinDropdown = memo(({ selectedRouter, setSelectedRouter }: PermitJoinDropdownProps) => {
    const { t } = useTranslation("navbar");
    const devices = useAppStore((state) => state.devices);

    const routers = useMemo(() => {
        const filteredDevices: JSX.Element[] = [];

        for (let sourceIdx = 0; sourceIdx < API_URLS.length; sourceIdx++) {
            for (const device of devices[sourceIdx]) {
                if (device.type === "Coordinator" || device.type === "Router") {
                    filteredDevices.push(
                        <li key={`${device.friendly_name}-${device.ieee_address}-${sourceIdx}`}>
                            <button
                                type="button"
                                onClick={() => setSelectedRouter([sourceIdx, device])}
                                className={`dropdown-item${selectedRouter[0] === sourceIdx && selectedRouter[1]?.ieee_address === device.ieee_address ? " menu-active" : ""}`}
                            >
                                <SourceDot idx={sourceIdx} autoHide namePostfix=" – " />
                                {device.friendly_name}
                            </button>
                        </li>,
                    );
                }
            }
        }

        filteredDevices.sort((elA, elB) => elA.key!.localeCompare(elB.key!));

        for (let sourceIdx = API_URLS.length - 1; sourceIdx >= 0; sourceIdx--) {
            filteredDevices.unshift(
                <li key={`${sourceIdx}-all`}>
                    <button
                        type="button"
                        onClick={() => setSelectedRouter([sourceIdx, undefined])}
                        className={`dropdown-item${selectedRouter[0] === sourceIdx && selectedRouter[1] === undefined ? " menu-active" : ""}`}
                    >
                        <SourceDot idx={sourceIdx} autoHide namePostfix=" – " />
                        {t(($) => $.all)}
                    </button>
                </li>,
            );
        }

        return filteredDevices;
    }, [devices, selectedRouter, setSelectedRouter, t]);

    return (
        <PopoverDropdown
            name="permit-join"
            buttonChildren={
                <span className="tooltip tooltip-right" data-tip={t(($) => $.toggle_dropdown)}>
                    <FontAwesomeIcon icon={faAngleDown} />
                    <span className="sr-only">{t(($) => $.toggle_dropdown)}</span>
                </span>
            }
            buttonStyle="btn-outline btn-primary btn-square join-item h-auto shrink-0 rounded-b-none"
            dropdownStyle="dropdown-bottom dropdown-end origin-top motion-safe:open:animate-[permit-join-reveal_140ms_ease-out] w-[anchor-size(--permit-join-row_width)] min-w-0! max-h-[min(20rem,100%)]! flex-nowrap overflow-y-auto overscroll-contain rounded-field border border-primary/50 bg-[color-mix(in_srgb,var(--color-base-200),var(--color-primary)_8%)]! p-1.5 text-base-content shadow-lg! [&_button]:wrap-anywhere [&_.menu-active]:bg-primary/20! [&_.menu-active]:text-base-content!"
        >
            {routers}
        </PopoverDropdown>
    );
});

const PermitJoinButton = memo(({ sidebarCollapsed }: PermitJoinButtonProps) => {
    const { t } = useTranslation("navbar");
    const [selectedRouter, setSelectedRouter] = useState<[number, Device | undefined]>([0, undefined]);
    const [permitClickedSourceIdx, setPermitClickedSourceIdx] = useState(0);
    const permitJoin = useAppStore(useShallow((state) => state.bridgeInfo[permitClickedSourceIdx].permit_join));
    const permitJoinEnd = useAppStore(useShallow((state) => state.bridgeInfo[permitClickedSourceIdx].permit_join_end));

    const onPermitJoinClick = useCallback(async () => {
        const [sourceIdx, device] = selectedRouter;

        setPermitClickedSourceIdx(sourceIdx);
        await sendMessage(sourceIdx, "bridge/request/permit_join", {
            time: permitJoin ? 0 : store2.get(PERMIT_JOIN_TIME_KEY, 254),
            device: device?.ieee_address,
        });
    }, [selectedRouter, permitJoin]);

    const permitJoinTimer = useMemo(
        () => (permitJoin ? <Countdown seconds={(permitJoinEnd! - Date.now()) / 1000} hideZeroes /> : null),
        [permitJoin, permitJoinEnd],
    );

    const actionLabel = permitJoin ? t(($) => $.disable_join) : t(($) => $.permit_join);

    return (
        <>
            {sidebarCollapsed && (
                <ul className="menu hidden w-full p-2 lg:flex">
                    <li className="w-full">
                        <Button<void>
                            onClick={onPermitJoinClick}
                            className="btn btn-outline btn-primary grid leading-none py-2.5 lg:tooltip lg:tooltip-right w-full!"
                            aria-label={actionLabel}
                            data-tip={`${actionLabel}: ${selectedRouter[1]?.friendly_name ?? t(($) => $.all)}`}
                        >
                            <FontAwesomeIcon icon={faTowerBroadcast} className={permitJoin ? "text-success" : "text-error"} beat={permitJoin} />
                        </Button>
                    </li>
                </ul>
            )}
            <div className={`flex w-full flex-col p-2${sidebarCollapsed ? " lg:hidden" : ""}`}>
                <div className="join join-horizontal w-full items-stretch [anchor-name:--permit-join-row]">
                    <Button<void>
                        onClick={onPermitJoinClick}
                        className="btn btn-outline btn-primary join-item h-auto min-h-(--size) min-w-0 flex-1 rounded-b-none px-2 py-2 leading-tight"
                    >
                        <FontAwesomeIcon icon={faTowerBroadcast} className={permitJoin ? "shrink-0 text-success" : "shrink-0 text-error"} />
                        <span className="min-w-0 whitespace-normal wrap-anywhere">{actionLabel}</span>
                        {permitJoin && permitJoinTimer}
                    </Button>

                    {!permitJoin && <PermitJoinDropdown selectedRouter={selectedRouter} setSelectedRouter={setSelectedRouter} />}
                </div>
                <div className="flex min-w-0 items-center justify-center gap-2 rounded-b-field border border-t-0 border-primary bg-primary/10 px-2 py-1 text-xs text-base-content">
                    <SourceDot idx={selectedRouter[0]} autoHide alwaysHideName />
                    <span className="min-w-0 text-center wrap-anywhere">{selectedRouter[1]?.friendly_name ?? t(($) => $.all)}</span>
                </div>
            </div>
        </>
    );
});

export default PermitJoinButton;
