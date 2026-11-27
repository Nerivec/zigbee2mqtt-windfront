import type { JSONSchema7 } from "json-schema";
import { useCallback } from "react";
import { useTranslation } from "react-i18next";
import { NavLink } from "react-router";
import { useShallow } from "zustand/react/shallow";
import { CONFIGURATION_DOCS_URL } from "../../../consts.js";
import { useAppStore } from "../../../store.js";
import { sendMessage } from "../../../websocket/WebSocketManager.js";
import InfoAlert from "../../InfoAlert.js";
import SettingsList, { settingsFieldsClassName } from "../../json-schema/SettingsList.js";

export type TabName = "main" | "frontend" | "mqtt" | "serial" | "availability" | "ota" | "advanced" | "homeassistant" | "health";

const TAB_CLASS =
    "flex min-h-10 min-w-0 items-center justify-center rounded-field border-b-2 border-transparent px-2 py-1.5 text-center text-xs font-medium wrap-anywhere hover:bg-base-content/10 aria-[current=page]:border-b-primary aria-[current=page]:bg-primary/10 aria-[current=page]:text-primary";

type SettingsProps = { sourceIdx: number; tab: TabName };

export default function Settings({ sourceIdx, tab }: SettingsProps) {
    const bridgeInfo = useAppStore(useShallow((state) => state.bridgeInfo[sourceIdx]));
    const { t } = useTranslation(["settings", "common", "navbar"]);

    const setSettings = useCallback(
        async (options: Record<string, unknown>) => {
            if (tab === "main") {
                await sendMessage(sourceIdx, "bridge/request/options", { options });
            } else {
                await sendMessage(sourceIdx, "bridge/request/options", { options: { [tab]: options } });
            }
        },
        [sourceIdx, tab],
    );

    return (
        <>
            <InfoAlert>
                <a href={CONFIGURATION_DOCS_URL} target="_blank" rel="noreferrer" className="link link-hover">
                    {t(($) => $.read_the_docs_info, { ns: "common" })}
                </a>
            </InfoAlert>
            <div className="@container min-w-0 rounded-field border border-base-content/10">
                <nav
                    className="grid grid-cols-3 gap-1 rounded-t-field border-b border-base-content/10 bg-base-200/50 p-1 @min-[52rem]:grid-cols-9"
                    aria-label={t(($) => $.settings, { ns: "settings" })}
                >
                    <NavLink to={`/settings/${sourceIdx}/settings/main`} className={TAB_CLASS}>
                        {t(($) => $.main)}
                    </NavLink>
                    <NavLink to={`/settings/${sourceIdx}/settings/frontend`} className={TAB_CLASS}>
                        {t(($) => $.frontend)}
                    </NavLink>
                    <NavLink to={`/settings/${sourceIdx}/settings/mqtt`} className={TAB_CLASS}>
                        {t(($) => $.mqtt)}
                    </NavLink>
                    <NavLink to={`/settings/${sourceIdx}/settings/serial`} className={TAB_CLASS}>
                        {t(($) => $.serial)}
                    </NavLink>
                    <NavLink to={`/settings/${sourceIdx}/settings/availability`} className={TAB_CLASS}>
                        {t(($) => $.availability)}
                    </NavLink>
                    <NavLink to={`/settings/${sourceIdx}/settings/ota`} className={TAB_CLASS}>
                        {t(($) => $.ota, { ns: "navbar" })}
                    </NavLink>
                    <NavLink to={`/settings/${sourceIdx}/settings/advanced`} className={TAB_CLASS}>
                        {t(($) => $.advanced)}
                    </NavLink>
                    <NavLink to={`/settings/${sourceIdx}/settings/homeassistant`} className={TAB_CLASS}>
                        {t(($) => $.homeassistant)}
                    </NavLink>
                    <NavLink to={`/settings/${sourceIdx}/settings/health`} className={TAB_CLASS}>
                        {t(($) => $.health)}
                    </NavLink>
                </nav>
                <div className={`min-w-0 p-2 sm:p-3 ${settingsFieldsClassName}`}>
                    {tab === "main" ? (
                        <SettingsList
                            schema={bridgeInfo.config_schema as unknown as JSONSchema7}
                            data={bridgeInfo.config as unknown as Record<string, unknown>}
                            set={setSettings}
                            themedSelects
                            rootOnly
                            namespace=""
                        />
                    ) : bridgeInfo.config_schema.properties[tab] ? (
                        <SettingsList
                            schema={bridgeInfo.config_schema.properties[tab] as unknown as JSONSchema7}
                            data={bridgeInfo.config[tab]}
                            set={setSettings}
                            themedSelects
                            namespace={tab}
                        />
                    ) : null}
                </div>
            </div>
        </>
    );
}
