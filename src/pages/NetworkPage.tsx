import { faCheck, faCircleInfo, faCopy, faDownLong, faSync } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { type ChangeEvent, lazy, memo, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { NavLink, type NavLinkRenderProps, useNavigate, useParams } from "react-router";
import store2 from "store2";
import type { Zigbee2MQTTAPI } from "zigbee2mqtt";
import { useShallow } from "zustand/react/shallow";
import Button from "../components/Button.js";
import type { NetworkRawDisplayType } from "../components/network-page/index.js";
import FieldPicker from "../components/pickers/FieldPicker.js";
import SourceDot from "../components/SourceDot.js";
import { NavBarContent } from "../layout/NavBarContext.js";
import { NETWORK_RAW_DISPLAY_TYPE_KEY } from "../localStoreConsts.js";
import { API_URLS, MULTI_INSTANCE, useAppStore } from "../store.js";
import { getValidSourceIdx } from "../utils.js";
import { sendMessage } from "../websocket/WebSocketManager.js";

type UrlParams = {
    sourceIdx: `${number}`;
};

type NetworkTabProps = {
    sourceIdx: number;
};

type MapType = Zigbee2MQTTAPI["bridge/response/networkmap"]["type"];

const RawNetworkData = lazy(async () => await import("../components/network-page/RawNetworkData.js"));
const RawNetworkMap = lazy(async () => await import("../components/network-page/RawNetworkMap.js"));

const EXTERNAL_MAP_VIEWERS = {
    graphviz: ["https://dreampuf.github.io/GraphvizOnline", "https://edotor.net/"],
    plantuml: ["https://editor.plantuml.com/uml/", "https://www.planttext.com/"],
};

function ExternalNetworkMap({ type, value }: { type: keyof typeof EXTERNAL_MAP_VIEWERS; value: string }) {
    const { t } = useTranslation(["network", "common"]);
    const output = useRef<HTMLTextAreaElement>(null);
    const [copiedValue, setCopiedValue] = useState<string>();
    const copied = copiedValue === value;
    const copyLabel = t(($) => $.copy_paste_on);

    const copy = async () => {
        try {
            await navigator.clipboard.writeText(value);
        } catch {
            const textarea = output.current;
            if (!textarea) {
                return;
            }

            textarea.focus();
            textarea.select();
            try {
                if (!document.execCommand("copy")) {
                    return;
                }
            } catch {
                // Leave the text selected so it can still be copied manually.
                return;
            }
        }
        setCopiedValue(value);
    };

    return (
        <>
            <div className="alert alert-info alert-soft mb-3 flex flex-wrap items-center gap-x-4 gap-y-2">
                <div className="flex min-w-0 flex-1 items-center gap-2">
                    <FontAwesomeIcon icon={faCircleInfo} className="shrink-0" />
                    <span>{copyLabel}</span>
                </div>
                <div className="flex min-w-0 flex-wrap items-center gap-2">
                    {EXTERNAL_MAP_VIEWERS[type].map((url) => (
                        <a key={url} href={url} target="_blank" rel="noreferrer" className="link link-hover text-xs wrap-anywhere">
                            {new URL(url).hostname}
                        </a>
                    ))}
                </div>
            </div>
            <div className="rounded-field border border-base-content/10 bg-base-200/35 p-2">
                <div className="mb-2 flex justify-end">
                    <Button
                        className="btn btn-primary btn-soft btn-sm btn-square tooltip-end"
                        aria-label={copyLabel}
                        title={copyLabel}
                        onClick={copy}
                    >
                        <FontAwesomeIcon icon={copied ? faCheck : faCopy} />
                    </Button>
                    <span className="sr-only" aria-live="polite">
                        {copied ? t(($) => $.done, { ns: "common" }) : ""}
                    </span>
                </div>
                <textarea
                    ref={output}
                    className="textarea h-[clamp(10rem,50dvh,40rem)] w-full resize-y font-mono text-xs"
                    readOnly
                    value={value}
                    aria-label={t(($) => $.map)}
                />
            </div>
        </>
    );
}

const NetworkTab = memo(({ sourceIdx }: NetworkTabProps) => {
    const { t } = useTranslation(["network", "common"]);
    const networkMapIsLoading = useAppStore(useShallow((state) => state.networkMapIsLoading[sourceIdx]));
    const networkMap = useAppStore(useShallow((state) => state.networkMap[sourceIdx]));
    const setNetworkMap = useAppStore((state) => state.setNetworkMap);
    const setNetworkMapIsLoading = useAppStore((state) => state.setNetworkMapIsLoading);
    const [mapType, setMapType] = useState<MapType>("raw");
    const [enableRoutes, setEnableRoutes] = useState(false);
    const [displayType, setDisplayType] = useState<NetworkRawDisplayType>(store2.get(NETWORK_RAW_DISPLAY_TYPE_KEY, "data"));

    const onDisplayTypeChange = useCallback((value: string) => {
        store2.set(NETWORK_RAW_DISPLAY_TYPE_KEY, value);
        setDisplayType(value as NetworkRawDisplayType);
    }, []);

    const onEnableRoutesChange = useCallback((event: ChangeEvent<HTMLInputElement>) => {
        setEnableRoutes(event.target.checked);
    }, []);

    const onRequestClick = useCallback(async () => {
        setNetworkMap(sourceIdx, undefined);
        setNetworkMapIsLoading(sourceIdx);
        await sendMessage(sourceIdx, "bridge/request/networkmap", { type: mapType, routes: enableRoutes });
    }, [sourceIdx, mapType, enableRoutes, setNetworkMap, setNetworkMapIsLoading]);

    const content = useMemo(() => {
        if (networkMapIsLoading) {
            return (
                <>
                    <div className="flex flex-row justify-center items-center gap-2">
                        <span className="loading loading-infinity loading-xl" />
                    </div>
                    <div className="flex flex-row justify-center items-center gap-2">{t(($) => $.loading, { ns: "common" })}</div>
                </>
            );
        }

        if (networkMap) {
            switch (networkMap.type) {
                case "raw": {
                    return displayType === "data" ? (
                        <RawNetworkData sourceIdx={sourceIdx} map={networkMap.value} />
                    ) : (
                        <RawNetworkMap sourceIdx={sourceIdx} map={networkMap.value} />
                    );
                }
                case "graphviz":
                case "plantuml":
                    return <ExternalNetworkMap type={networkMap.type} value={networkMap.value} />;
            }
        }

        return null;
    }, [sourceIdx, networkMap, networkMapIsLoading, displayType, t]);

    return (
        <>
            <div className="mb-3 @container rounded-field border border-base-content/10 bg-base-200/35 p-3">
                <div
                    className={`grid gap-x-4 gap-y-2 @min-[28rem]:grid-cols-2 ${mapType === "raw" ? "@min-[52rem]:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)_minmax(0,1.3fr)_minmax(0,0.85fr)]" : "@min-[44rem]:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_minmax(0,0.7fr)]"}`}
                >
                    <div className="row-span-2 grid min-w-0 grid-rows-subgrid [&>fieldset]:min-w-0 [&>fieldset]:self-end [&>fieldset]:py-0">
                        <FieldPicker
                            label={t(($) => $.type)}
                            value={mapType}
                            options={[
                                { value: "raw", label: t(($) => $.raw) },
                                { value: "graphviz", label: t(($) => $.graphviz) },
                                { value: "plantuml", label: t(($) => $.plantuml) },
                            ]}
                            onChange={(value) => setMapType(value as MapType)}
                        />
                        <p className="text-xs text-base-content/65">{t(($) => $.begin_info_type)}</p>
                    </div>
                    {mapType === "raw" && (
                        <div className="row-span-2 grid min-w-0 grid-rows-subgrid [&>fieldset]:min-w-0 [&>fieldset]:self-end [&>fieldset]:py-0">
                            <FieldPicker
                                label={t(($) => $.display_type)}
                                value={displayType}
                                options={[
                                    { value: "data", label: t(($) => $.data) },
                                    { value: "map", label: t(($) => $.map) },
                                ]}
                                onChange={onDisplayTypeChange}
                            />
                            <p className="text-xs text-base-content/65">{t(($) => $.begin_info_display)}</p>
                        </div>
                    )}
                    <div className="row-span-2 grid min-w-0 grid-rows-subgrid">
                        <label className="flex min-h-10 items-center gap-2 self-end rounded-field border border-base-content/15 px-3 py-2 text-sm">
                            <input
                                type="checkbox"
                                name="enable_routes"
                                className="checkbox checkbox-sm shrink-0"
                                checked={enableRoutes}
                                onChange={onEnableRoutesChange}
                            />
                            <span className="wrap-anywhere">{t(($) => $.enable_routes)}</span>
                        </label>
                        <p className="text-xs text-base-content/65">{t(($) => $.begin_info_routes)}</p>
                    </div>
                    <div className="row-span-2 grid min-w-0 grid-rows-subgrid">
                        <Button
                            className="btn btn-outline btn-primary h-auto min-h-(--size) min-w-0 self-end py-2 whitespace-normal wrap-anywhere"
                            onClick={onRequestClick}
                            title={networkMap ? t(($) => $.reload) : t(($) => $.load)}
                            disabled={networkMapIsLoading}
                        >
                            {networkMap ? <FontAwesomeIcon icon={faSync} /> : <FontAwesomeIcon icon={faDownLong} />}
                            {networkMap ? t(($) => $.reload) : t(($) => $.load)}
                        </Button>
                    </div>
                </div>
            </div>

            {content}
        </>
    );
});

const isNavActive = ({ isActive }: NavLinkRenderProps) => (isActive ? "menu-active" : undefined);

export default function NetworkPage() {
    const navigate = useNavigate();
    const { sourceIdx } = useParams<UrlParams>();
    const [numSourceIdx, validSourceIdx] = getValidSourceIdx(sourceIdx);

    useEffect(() => {
        if (!sourceIdx || !validSourceIdx) {
            void navigate("/network/0", { replace: true });
        }
    }, [sourceIdx, validSourceIdx, navigate]);

    return (
        <>
            <NavBarContent>
                {MULTI_INSTANCE && (
                    <div className="menu menu-horizontal flex-1">
                        {API_URLS.map((v, idx) => (
                            <li key={v}>
                                <NavLink to={`/network/${idx}`} className={isNavActive}>
                                    <SourceDot idx={idx} alwaysShowName />
                                </NavLink>
                            </li>
                        ))}
                    </div>
                )}
            </NavBarContent>

            <NetworkTab key={sourceIdx} sourceIdx={numSourceIdx} />
        </>
    );
}
