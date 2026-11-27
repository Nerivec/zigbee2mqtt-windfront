import {
    faArrowsSpin,
    faBug,
    faCog,
    faCogs,
    faDownLong,
    faFileDownload,
    faInfo,
    faLink,
    faObjectGroup,
    faReceipt,
    faWandMagic,
    faWandSparkles,
} from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { type JSX, lazy, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { NavLink, useNavigate, useParams } from "react-router";
import { useShallow } from "zustand/react/shallow";
import HeaderDeviceSelector from "../components/device-page/HeaderDeviceSelector.js";
import { EnumPopoverContext } from "../components/editors/EnumEditor.js";
import { NavBarContent } from "../layout/NavBarContext.js";
import { useAppStore } from "../store.js";
import type { Device } from "../types.js";
import { getValidSourceIdx } from "../utils.js";

export type TabName =
    | "info"
    | "bind"
    | "state"
    | "exposes"
    | "clusters"
    | "reporting"
    | "settings"
    | "settings-specific"
    | "dev-console"
    | "groups"
    | "scene"
    | "docs";

type DevicePageUrlParams = {
    sourceIdx: `${number}`;
    deviceId: string;
    tab?: TabName;
};

const BindTab = lazy(async () => await import("../components/device-page/tabs/Bind.js"));
const ClustersTab = lazy(async () => await import("../components/device-page/tabs/Clusters.js"));
const DevConsoleTab = lazy(async () => await import("../components/device-page/tabs/DevConsole.js"));
const DeviceInfoTab = lazy(async () => await import("../components/device-page/tabs/DeviceInfo.js"));
const DeviceSettingsTab = lazy(async () => await import("../components/device-page/tabs/DeviceSettings.js"));
const DeviceSpecificSettingsTab = lazy(async () => await import("../components/device-page/tabs/DeviceSpecificSettings.js"));
const DocsTab = lazy(async () => await import("../components/device-page/tabs/Docs.js"));
const ExposesTab = lazy(async () => await import("../components/device-page/tabs/Exposes.js"));
const GroupsTab = lazy(async () => await import("../components/device-page/tabs/Groups.js"));
const ReportingTab = lazy(async () => await import("../components/device-page/tabs/Reporting.js"));
const SceneTab = lazy(async () => await import("../components/device-page/tabs/Scene.js"));
const StateTab = lazy(async () => await import("../components/device-page/tabs/State.js"));

function renderTab(sourceIdx: number, tab: TabName, device: Device) {
    const key = `${sourceIdx}-${device.ieee_address}`;

    switch (tab) {
        case "info":
            return <DeviceInfoTab key={key} sourceIdx={sourceIdx} device={device} />;
        case "exposes":
            return <ExposesTab key={key} sourceIdx={sourceIdx} device={device} />;
        case "bind":
            return <BindTab key={key} sourceIdx={sourceIdx} device={device} />;
        case "reporting":
            return <ReportingTab key={key} sourceIdx={sourceIdx} device={device} />;
        case "settings":
            return <DeviceSettingsTab key={key} sourceIdx={sourceIdx} ieeeAddress={device.ieee_address} />;
        case "settings-specific":
            return <DeviceSpecificSettingsTab key={key} sourceIdx={sourceIdx} device={device} />;
        case "state":
            return <StateTab key={key} sourceIdx={sourceIdx} friendlyName={device.friendly_name} />;
        case "clusters":
            return <ClustersTab key={key} device={device} />;
        case "groups":
            return <GroupsTab key={key} sourceIdx={sourceIdx} device={device} />;
        case "scene":
            return <SceneTab key={key} sourceIdx={sourceIdx} device={device} />;
        case "dev-console":
            return <DevConsoleTab key={key} sourceIdx={sourceIdx} device={device} />;
        case "docs":
            return device.definition?.model ? <DocsTab key={key} sourceIdx={sourceIdx} definitionModel={device.definition.model} /> : null;
    }
}

const deviceTabClassName =
    "flex min-h-11 min-w-0 items-center justify-center gap-1.5 border-b-2 border-transparent px-2 py-2 text-center text-xs font-medium text-base-content/80 hover:bg-base-content/10 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary aria-[current=page]:border-b-primary aria-[current=page]:bg-primary/10 aria-[current=page]:text-primary";

export default function DevicePage(): JSX.Element {
    const navigate = useNavigate();
    const { t } = useTranslation(["devicePage", "common"]);
    const { sourceIdx, deviceId, tab } = useParams<DevicePageUrlParams>();
    const [numSourceIdx, validSourceIdx] = getValidSourceIdx(sourceIdx);
    // considered ready once most of essential `bridge/` topics received on first source
    const ready = useAppStore(useShallow((state) => state.webSocketMetrics[numSourceIdx].messagesBridge >= 5));
    const device = useAppStore(
        useShallow((state) => (deviceId ? state.devices[numSourceIdx].find((device) => device.ieee_address === deviceId) : undefined)),
    );

    useEffect(() => {
        if (sourceIdx && validSourceIdx && device) {
            if (device.type === "Coordinator") {
                void navigate(`/settings/${sourceIdx}/about`, { replace: true });
            } else if (!tab) {
                void navigate(`/device/${sourceIdx}/${device.ieee_address}/info`, { replace: true });
            }
        } else if (ready) {
            void navigate("/devices", { replace: true });
        }
    }, [sourceIdx, validSourceIdx, tab, device, navigate, ready]);

    if (!ready) {
        return (
            <div className="flex flex-row justify-center items-center">
                <span className="loading loading-infinity loading-xl" />
            </div>
        );
    }

    return (
        <>
            <NavBarContent>
                <HeaderDeviceSelector currentSourceIdx={numSourceIdx} currentDevice={device} tab={tab} />
            </NavBarContent>

            <div className="@container min-w-0 rounded-field border border-base-content/10">
                <nav
                    aria-label={t(($) => $.about)}
                    className="grid grid-cols-2 rounded-t-field border-b border-base-content/10 bg-base-200/50 @sm:grid-cols-3 @2xl:grid-cols-4 @4xl:grid-cols-6"
                >
                    <NavLink to={`/device/${numSourceIdx}/${deviceId}/info`} className={deviceTabClassName}>
                        <FontAwesomeIcon icon={faInfo} className="shrink-0" />
                        <span className="wrap-anywhere">{t(($) => $.about)}</span>
                    </NavLink>
                    <NavLink to={`/device/${numSourceIdx}/${deviceId}/exposes`} className={deviceTabClassName}>
                        <FontAwesomeIcon icon={faWandMagic} className="shrink-0" />
                        <span className="wrap-anywhere">{t(($) => $.exposes, { ns: "common" })}</span>
                    </NavLink>
                    <NavLink to={`/device/${numSourceIdx}/${deviceId}/bind`} className={deviceTabClassName}>
                        <FontAwesomeIcon icon={faLink} className="shrink-0" />
                        <span className="wrap-anywhere">{t(($) => $.bind)}</span>
                    </NavLink>
                    <NavLink to={`/device/${numSourceIdx}/${deviceId}/reporting`} className={deviceTabClassName}>
                        <FontAwesomeIcon icon={faDownLong} className="shrink-0" />
                        <span className="wrap-anywhere">{t(($) => $.reporting)}</span>
                    </NavLink>
                    <NavLink to={`/device/${numSourceIdx}/${deviceId}/settings`} className={deviceTabClassName}>
                        <FontAwesomeIcon icon={faCogs} className="shrink-0" />
                        <span className="wrap-anywhere">{t(($) => $.settings)}</span>
                    </NavLink>
                    <NavLink to={`/device/${numSourceIdx}/${deviceId}/settings-specific`} className={deviceTabClassName}>
                        <FontAwesomeIcon icon={faCog} className="shrink-0" />
                        <span className="wrap-anywhere">{t(($) => $.settings_specific)}</span>
                    </NavLink>
                    <NavLink to={`/device/${numSourceIdx}/${deviceId}/state`} className={deviceTabClassName}>
                        <FontAwesomeIcon icon={faArrowsSpin} className="shrink-0" />
                        <span className="wrap-anywhere">{t(($) => $.state)}</span>
                    </NavLink>
                    <NavLink to={`/device/${numSourceIdx}/${deviceId}/clusters`} className={deviceTabClassName}>
                        <FontAwesomeIcon icon={faReceipt} className="shrink-0" />
                        <span className="wrap-anywhere">{t(($) => $.clusters)}</span>
                    </NavLink>
                    <NavLink to={`/device/${numSourceIdx}/${deviceId}/groups`} className={deviceTabClassName}>
                        <FontAwesomeIcon icon={faObjectGroup} className="shrink-0" />
                        <span className="wrap-anywhere">{t(($) => $.groups)}</span>
                    </NavLink>
                    <NavLink to={`/device/${numSourceIdx}/${deviceId}/scene`} className={deviceTabClassName}>
                        <FontAwesomeIcon icon={faWandSparkles} className="shrink-0" />
                        <span className="wrap-anywhere">{t(($) => $.scene)}</span>
                    </NavLink>
                    <NavLink to={`/device/${numSourceIdx}/${deviceId}/dev-console`} className={deviceTabClassName}>
                        <FontAwesomeIcon icon={faBug} className="shrink-0" />
                        <span className="wrap-anywhere">{t(($) => $.dev_console)}</span>
                    </NavLink>
                    {device?.supported && device.definition?.source === "native" ? (
                        <NavLink to={`/device/${numSourceIdx}/${deviceId}/docs`} className={deviceTabClassName}>
                            <FontAwesomeIcon icon={faFileDownload} className="shrink-0" />
                            <span className="wrap-anywhere">{t(($) => $.docs)}</span>
                        </NavLink>
                    ) : null}
                </nav>

                <div className="min-w-0 p-2 sm:p-3 @max-sm:[&_fieldset]:min-w-0 @max-sm:[&_input.min-w-xs]:min-w-0 @max-sm:[&_input.min-w-xs]:w-full @max-sm:[&_p.label]:whitespace-normal">
                    {tab && device ? (
                        <EnumPopoverContext.Provider value>{renderTab(numSourceIdx, tab, device)}</EnumPopoverContext.Provider>
                    ) : (
                        <div className="flex-auto justify-center items-center">{t(($) => $.unknown_device, { ns: "common" })}</div>
                    )}
                </div>
            </div>
        </>
    );
}
