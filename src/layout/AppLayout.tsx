import {
    faAnglesLeft,
    faBars,
    faCloudArrowUp,
    faCogs,
    faDisplay,
    faDownLong,
    faHeart,
    faHexagonNodes,
    faHouseChimneyUser,
    faLink,
    faList,
    faMobileVibrate,
    faPlug,
    faQuestionCircle,
    faTableCellsLarge,
    faTableColumns,
    faWaveSquare,
} from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { type JSX, memo, type TouchEvent, useEffect, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Link, NavLink, type NavLinkRenderProps } from "react-router";
import store2 from "store2";
import LanguageSwitcher from "../components/LanguageSwitcher.js";
import Notifications from "../components/Notifications.js";
import PermitJoinButton from "../components/PermitJoinButton.js";
import ThemeSwitcher from "../components/ThemeSwitcher.js";
import { HELP_URL } from "../consts.js";
import { SIDEBAR_COLLAPSED_KEY } from "../localStoreConsts.js";
import NavBar from "./NavBar.js";
import { NavBarProvider } from "./NavBarContext.js";

type AppLayoutProps = {
    children: JSX.Element;
};

// XXX: `leading-none` prevents misalignment when sidebar collapsed/not collapsed (icon/icon+text)
const isNavActive = ({ isActive }: NavLinkRenderProps) => `py-2.5 leading-none lg:grid lg:tooltip lg:tooltip-right ${isActive ? "menu-active" : ""}`;

const AppLayout = memo(({ children }: AppLayoutProps) => {
    const { t } = useTranslation(["navbar", "common"]);
    const sidebarDrawerCheckboxRef = useRef<HTMLInputElement | null>(null);
    const swipeStart = useRef<{ x: number; y: number } | null>(null);
    const [sidebarCollapsed, setSidebarCollapsed] = useState<boolean>(store2.get(SIDEBAR_COLLAPSED_KEY, false));
    const [showNotifications, setShowNotifications] = useState(false);

    useEffect(() => {
        store2.set(SIDEBAR_COLLAPSED_KEY, sidebarCollapsed);
    }, [sidebarCollapsed]);

    const links = useMemo(
        () => [
            { to: "/", icon: faHouseChimneyUser, title: t(($) => $.home) },
            { to: "/dashboard", icon: faTableColumns, title: t(($) => $.dashboard) },
            { to: "/devices", icon: faPlug, title: t(($) => $.devices) },
            { to: "/groups", icon: faTableCellsLarge, title: t(($) => $.groups) },
            { to: "/reporting", icon: faDownLong, title: t(($) => $.reporting) },
            { to: "/bindings", icon: faLink, title: t(($) => $.bindings) },
            { to: "/ota", icon: faCloudArrowUp, title: t(($) => $.ota) },
            { to: "/touchlink", icon: faMobileVibrate, title: t(($) => $.touchlink) },
            { to: "/network", icon: faHexagonNodes, title: t(($) => $.network) },
            { to: "/logs", icon: faList, title: t(($) => $.logs) },
            { to: "/activity", icon: faWaveSquare, title: t(($) => $.activity) },
            { to: "/settings", icon: faCogs, title: t(($) => $.settings) },
            { to: "/frontend-settings", icon: faDisplay, title: t(($) => $.frontend_settings) },
        ],
        [t],
    );

    const onSidebarLinkClick = () => {
        // don't change sidebar state on lg and up
        if (window.matchMedia("(min-width: 1024px)").matches) {
            return;
        }

        if (sidebarDrawerCheckboxRef.current) {
            sidebarDrawerCheckboxRef.current.checked = false;
        }
    };

    const linkLabelLargeClassName = `hidden ${sidebarCollapsed ? "lg:hidden" : "lg:inline"}`;

    const onSidebarSwipeStart = (event: TouchEvent) => {
        const touch = event.touches[0];
        swipeStart.current =
            event.touches.length === 1 &&
            touch.clientX <= 28 &&
            !sidebarDrawerCheckboxRef.current?.checked &&
            !showNotifications &&
            !(event.target instanceof Element && event.target.closest(".drawer-side")) &&
            !window.matchMedia("(min-width: 1024px)").matches
                ? { x: touch.clientX, y: touch.clientY }
                : null;
    };

    const onSidebarSwipeEnd = (event: TouchEvent) => {
        const start = swipeStart.current;
        swipeStart.current = null;

        if (!start || event.touches.length !== 0 || !sidebarDrawerCheckboxRef.current) {
            return;
        }

        const touch = event.changedTouches[0];
        const distanceX = touch.clientX - start.x;
        const distanceY = Math.abs(touch.clientY - start.y);

        if (distanceX >= 64 && distanceX > distanceY * 2) {
            setSidebarCollapsed(false);
            sidebarDrawerCheckboxRef.current.checked = true;
        }
    };

    return (
        <NavBarProvider>
            <div className="drawer lg:drawer-open">
                <input ref={sidebarDrawerCheckboxRef} id="sidebar-drawer" type="checkbox" className="drawer-toggle" />
                <div
                    className="drawer-content"
                    onTouchStart={onSidebarSwipeStart}
                    onTouchEnd={onSidebarSwipeEnd}
                    onTouchCancel={() => {
                        swipeStart.current = null;
                    }}
                >
                    <div className="drawer drawer-end w-auto">
                        <input id="notifications-drawer" type="checkbox" className="drawer-toggle" />
                        <div className="drawer-content flex flex-col min-h-screen">
                            <header className="sticky top-0 z-5">
                                <NavBar
                                    setSidebarCollapsed={setSidebarCollapsed}
                                    showNotifications={showNotifications}
                                    setShowNotifications={setShowNotifications}
                                />
                            </header>
                            <main className="pt-2 px-2 flex-1 min-h-0 scrollbar-gutter-stable">{children}</main>
                        </div>
                        <div className="drawer-side">
                            <label
                                htmlFor="notifications-drawer"
                                aria-label="close notifications"
                                className="drawer-overlay"
                                onClick={() => setShowNotifications(false)}
                            />
                            <aside className="bg-base-100 min-h-screen w-80">{showNotifications && <Notifications />}</aside>
                        </div>
                    </div>
                </div>
                <div className="drawer-side lg:overflow-visible!">
                    <label
                        htmlFor="sidebar-drawer"
                        aria-label="close sidebar"
                        className="drawer-overlay lg:hidden"
                        onClick={() => setSidebarCollapsed(true)}
                    />
                    <aside className={`bg-base-200 min-h-screen w-64 max-w-[100dvw]${sidebarCollapsed ? " lg:w-16" : ""}`}>
                        <nav className="flex flex-col h-full w-full">
                            <ul className="menu w-full p-2">
                                <li>
                                    <button
                                        type="button"
                                        className="py-2.5 leading-none hidden lg:grid lg:tooltip lg:tooltip-right"
                                        data-tip={window.location !== window.parent.location ? `Zigbee2MQTT@${window.location.hostname}` : ""}
                                        onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
                                    >
                                        <FontAwesomeIcon icon={sidebarCollapsed ? faBars : faAnglesLeft} size="lg" />
                                        <span className="inline lg:hidden">Zigbee2MQTT</span>
                                        <span className={linkLabelLargeClassName}>Zigbee2MQTT</span>
                                    </button>
                                </li>
                                {links.map((link) => (
                                    <li key={link.to}>
                                        <NavLink
                                            to={link.to}
                                            className={isNavActive}
                                            onClick={onSidebarLinkClick}
                                            data-tip={sidebarCollapsed ? link.title : ""}
                                        >
                                            <FontAwesomeIcon icon={link.icon} size="lg" />
                                            <span className="inline lg:hidden">{link.title}</span>
                                            <span className={linkLabelLargeClassName}>{link.title}</span>
                                        </NavLink>
                                    </li>
                                ))}
                            </ul>

                            <PermitJoinButton sidebarCollapsed={sidebarCollapsed} />

                            <div className={`menu w-full p-2 gap-2 flex-row justify-center ${sidebarCollapsed ? "hidden lg:hidden" : ""}`}>
                                <Link to={HELP_URL} className="btn btn-outline btn-primary" target="_blank" rel="noopener noreferrer">
                                    <FontAwesomeIcon icon={faQuestionCircle} />
                                </Link>
                                <LanguageSwitcher />
                                <ThemeSwitcher />
                            </div>

                            <ul className={`menu w-full p-2 gap-2 ${sidebarCollapsed ? "hidden lg:hidden" : ""}`}>
                                <li>
                                    <NavLink to="/contribute" className="btn btn-sm btn-outline btn-secondary" onClick={onSidebarLinkClick}>
                                        <FontAwesomeIcon icon={faHeart} />
                                        {t(($) => $.contribute)}
                                    </NavLink>
                                </li>
                            </ul>
                        </nav>
                    </aside>
                </div>
            </div>
        </NavBarProvider>
    );
});

export default AppLayout;
