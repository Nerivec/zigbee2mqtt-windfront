import { faCode, faCogs, faHeartPulse, faInfo, faTerminal, faToolbox } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { lazy, useEffect, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { NavLink, type NavLinkRenderProps, useNavigate, useParams } from "react-router";
import SourceDot from "../components/SourceDot.js";
import type { TabName as DeviceConsoleTabName } from "../components/settings-page/tabs/DevConsole.js";
import type { TabName as SettingsTabName } from "../components/settings-page/tabs/Settings.js";
import { NavBarContent } from "../layout/NavBarContext.js";
import { API_URLS, MULTI_INSTANCE } from "../store.js";
import { getValidSourceIdx } from "../utils.js";

type TabName = "about" | "health" | "settings" | "tools" | "bridge" | "dev-console";

type UrlParams = {
    sourceIdx: `${number}`;
    tab?: TabName;
    subTab?: string;
};

const AboutTab = lazy(async () => await import("../components/settings-page/tabs/About.js"));
const HealthTab = lazy(async () => await import("../components/settings-page/tabs/Health.js"));
const SettingsTab = lazy(async () => await import("../components/settings-page/tabs/Settings.js"));
const ToolsTab = lazy(async () => await import("../components/settings-page/tabs/Tools.js"));
const BridgeTab = lazy(async () => await import("../components/settings-page/tabs/Bridge.js"));
const DevConsoleTab = lazy(async () => await import("../components/settings-page/tabs/DevConsole.js"));

function renderTab(sourceIdx: number, tab: TabName, subTab: string | undefined) {
    switch (tab) {
        case "about":
            return <AboutTab key={sourceIdx} sourceIdx={sourceIdx} />;
        case "health":
            return <HealthTab key={sourceIdx} sourceIdx={sourceIdx} />;
        case "settings":
            return <SettingsTab key={sourceIdx} sourceIdx={sourceIdx} tab={(subTab as SettingsTabName) ?? "main"} />;
        case "tools":
            return <ToolsTab key={sourceIdx} sourceIdx={sourceIdx} />;
        case "bridge":
            return <BridgeTab key={sourceIdx} sourceIdx={sourceIdx} />;
        case "dev-console":
            return <DevConsoleTab key={sourceIdx} sourceIdx={sourceIdx} tab={(subTab as DeviceConsoleTabName) ?? "mqtt"} />;
    }
}

const isNavActive = ({ isActive }: NavLinkRenderProps) => (isActive ? "menu-active" : undefined);

export default function SettingsPage() {
    const { t } = useTranslation(["settings", "contribute"]);
    const navigate = useNavigate();
    const { sourceIdx, tab, subTab } = useParams<UrlParams>();
    const [numSourceIdx, validSourceIdx] = getValidSourceIdx(sourceIdx);

    useEffect(() => {
        if (!sourceIdx || !validSourceIdx) {
            void navigate(`/settings/0/${tab || "about"}`, { replace: true });
        } else if (!tab) {
            void navigate(`/settings/${sourceIdx}/about`, { replace: true });
        } else if (!subTab) {
            if (tab === "settings") {
                void navigate(`/settings/${sourceIdx}/settings/main`, { replace: true });
            } else if (tab === "dev-console") {
                void navigate(`/settings/${sourceIdx}/dev-console/mqtt`, { replace: true });
            }
        }
    }, [sourceIdx, validSourceIdx, tab, subTab, navigate]);

    const links = useMemo(
        () => [
            { to: `/settings/${sourceIdx}/about`, icon: faInfo, title: t(($) => $.about) },
            { to: `/settings/${sourceIdx}/health`, icon: faHeartPulse, title: t(($) => $.health) },
            { to: `/settings/${sourceIdx}/settings`, icon: faCogs, title: t(($) => $.settings, { ns: "settings" }) },
            { to: `/settings/${sourceIdx}/tools`, icon: faToolbox, title: t(($) => $.tools) },
            { to: `/settings/${sourceIdx}/bridge`, icon: faCode, title: t(($) => $.bridge) },
            {
                to: `/settings/${sourceIdx}/dev-console`,
                icon: faTerminal,
                title: t(($) => $.development, { ns: "contribute" }),
            },
        ],
        [sourceIdx, t],
    );

    const tabs = (
        <nav
            className="grid min-w-0 grid-cols-3 divide-x divide-base-content/10 rounded-t-field border-b border-base-content/10 bg-base-200/50 @2xl:grid-cols-6"
            aria-label={t(($) => $.settings, { ns: "settings" })}
        >
            {links.map((link) => (
                <NavLink
                    key={link.to}
                    to={link.to}
                    className="flex min-h-11 min-w-0 items-center justify-center gap-1.5 border-b-2 border-transparent px-1.5 py-2 text-center text-xs font-medium text-base-content/80 hover:bg-base-content/10 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary aria-[current=page]:border-b-primary aria-[current=page]:bg-primary/10 aria-[current=page]:text-primary"
                >
                    <FontAwesomeIcon icon={link.icon} className="shrink-0" />
                    <span className="wrap-anywhere">{link.title}</span>
                </NavLink>
            ))}
        </nav>
    );

    return (
        <>
            <NavBarContent>
                {MULTI_INSTANCE && (
                    <div className="flex min-w-0 flex-1 flex-col gap-1 py-1">
                        <div className="menu menu-horizontal flex-wrap gap-1 p-0">
                            {API_URLS.map((v, idx) => (
                                <li key={v}>
                                    <NavLink to={`/settings/${idx}/${tab || "about"}${subTab ? `/${subTab}` : ""}`} className={isNavActive}>
                                        <SourceDot idx={idx} alwaysShowName />
                                    </NavLink>
                                </li>
                            ))}
                        </div>
                    </div>
                )}
            </NavBarContent>

            <div className="@container mb-3 min-w-0 rounded-field border border-base-content/10">
                {tabs}
                <div className="min-w-0 p-2 sm:p-3">{tab && renderTab(numSourceIdx, tab, subTab)}</div>
            </div>
        </>
    );
}
