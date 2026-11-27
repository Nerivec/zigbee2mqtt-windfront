import type { JSONSchema7 } from "json-schema";
import { useCallback } from "react";
import { useTranslation } from "react-i18next";
import { NavLink } from "react-router";
import { useShallow } from "zustand/react/shallow";
import { CONFIGURATION_DOCS_URL } from "../../../consts.js";
import { useAppStore } from "../../../store.js";
import { sendMessage } from "../../../websocket/WebSocketManager.js";
import InfoAlert from "../../InfoAlert.js";
import SettingsList from "../../json-schema/SettingsList.js";

export type TabName = "main" | "frontend" | "mqtt" | "serial" | "availability" | "ota" | "advanced" | "homeassistant" | "health";

const TAB_CLASS =
    "flex min-h-10 min-w-0 items-center justify-center rounded-field border-b-2 border-transparent px-2 py-1.5 text-center text-xs font-medium wrap-anywhere hover:bg-base-content/10 aria-[current=page]:border-b-primary aria-[current=page]:bg-primary/10 aria-[current=page]:text-primary";

type SettingsProps = { sourceIdx: number; tab: TabName };

export default function Settings({ sourceIdx, tab }: SettingsProps) {
    const bridgeInfo = useAppStore(useShallow((state) => state.bridgeInfo[sourceIdx]));
    const { t } = useTranslation(["settings", "common"]);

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
                        {t(($) => $.ota)}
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
                <div className="min-w-0 p-2 sm:p-3 [&_.list]:grid [&_.list]:grid-cols-1 [&_.list]:gap-2 [&_.list]:bg-transparent @2xl:[&_.list]:grid-cols-2 [&_.list>.list]:col-span-full [&_.list>.list]:rounded-field [&_.list>.list]:border [&_.list>.list]:border-base-content/10 [&_.list>.list]:p-2 [&_.list>h3]:col-span-full [&_.list>h3]:border-s-2 [&_.list>h3]:border-primary/60 [&_.list>h3]:px-2 [&_.list>h3]:py-1 [&_.list>h3]:text-sm [&_.list>h3]:font-semibold [&_.list>h3+div.list-row:last-child]:col-span-full [&_.list>div.list-row:first-child:has(+.list)]:col-span-full [&_.list>div.list-row]:block [&_.list>div.list-row]:min-w-0 [&_.list>div.list-row]:rounded-field [&_.list>div.list-row]:border [&_.list>div.list-row]:border-base-content/10 [&_.list>div.list-row]:bg-base-200/35 [&_.list>div.list-row]:p-3 [&_.list>.list-row]:after:hidden [&_.join]:min-w-0 [&_.input]:w-full [&_.input]:min-w-0 [&_.select]:w-full [&_fieldset>div:has(>.range)]:max-w-none [&_fieldset_.range]:w-full [&_fieldset]:min-w-0 [&_fieldset_.label]:whitespace-normal [&_fieldset_.label]:wrap-anywhere">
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
