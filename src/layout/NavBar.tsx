import { faBars, faInbox } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { type Dispatch, memo, type SetStateAction } from "react";
import { useTranslation } from "react-i18next";
import { useAppStore } from "../store.js";
import { useNavBarContent } from "./NavBarContext.js";

type NavBarProps = {
    setSidebarCollapsed: Dispatch<SetStateAction<boolean>>;
    showNotifications: boolean;
    setShowNotifications: Dispatch<SetStateAction<boolean>>;
};

const NavBar = memo(({ setSidebarCollapsed, showNotifications, setShowNotifications }: NavBarProps) => {
    const content = useNavBarContent();
    const { t } = useTranslation("common");

    const notificationsAlert = useAppStore((state) => state.notificationsAlert);

    return (
        <div className="navbar bg-base-200 shadow w-full gap-3 max-sm:has-[[data-expand-search]]:items-start">
            <div className="flex min-w-0 flex-1 flex-row items-center gap-1 max-sm:has-[[data-expand-search]]:items-start">
                <label
                    htmlFor="sidebar-drawer"
                    className="btn btn-ghost lg:hidden max-sm:[&:has(+[data-expand-search])]:mt-1"
                    aria-label="show sidebar"
                    onClick={() => setSidebarCollapsed(false)}
                >
                    <FontAwesomeIcon icon={faBars} />
                </label>
                {content}
            </div>

            <div className="flex shrink-0 items-center max-sm:[.navbar:has([data-expand-search])_&]:mt-2">
                <label
                    htmlFor="notifications-drawer"
                    className="drawer-button btn btn-sm btn-outline btn-primary tooltip tooltip-left"
                    data-tip={t(($) => $.notifications)}
                    aria-label="toggle notifications"
                    onClick={() => setShowNotifications(!showNotifications)}
                >
                    <FontAwesomeIcon icon={faInbox} />
                    {notificationsAlert[0] ? (
                        <span className="status status-primary animate-bounce" />
                    ) : notificationsAlert[1] ? (
                        <span className="status status-error animate-bounce" />
                    ) : null}
                </label>
            </div>
        </div>
    );
});

export default NavBar;
