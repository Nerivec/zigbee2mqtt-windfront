import { faCogs, faObjectGroup } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { lazy, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { NavLink, useNavigate, useParams } from "react-router";
import { useShallow } from "zustand/react/shallow";
import HeaderGroupSelector from "../components/group-page/HeaderGroupSelector.js";
import { NavBarContent } from "../layout/NavBarContext.js";
import { useAppStore } from "../store.js";
import type { Group } from "../types.js";
import { getValidSourceIdx } from "../utils.js";

export type TabName = "devices" | "exposes" | "settings";

type GroupPageUrlParams = {
    sourceIdx: `${number}`;
    groupId: string;
    tab?: TabName;
};

const DevicesTab = lazy(async () => await import("../components/group-page/tabs/Devices.js"));
const ExposesTab = lazy(async () => await import("../components/group-page/tabs/Exposes.js"));
const GroupSettingsTab = lazy(async () => await import("../components/group-page/tabs/GroupSettings.js"));

function renderTab(sourceIdx: number, tab: TabName, group: Group) {
    const key = `${sourceIdx}-${group.id}`;

    switch (tab) {
        case "devices":
            return <DevicesTab key={key} sourceIdx={sourceIdx} group={group} />;
        case "exposes":
            return <ExposesTab key={key} sourceIdx={sourceIdx} group={group} />;
        case "settings":
            return <GroupSettingsTab key={key} sourceIdx={sourceIdx} group={group} />;
    }
}

const groupTabClassName =
    "flex min-h-11 min-w-0 items-center justify-center gap-1.5 border-b-2 border-transparent px-2 py-2 text-center text-xs font-medium text-base-content/80 hover:bg-base-content/10 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary aria-[current=page]:border-b-primary aria-[current=page]:bg-primary/10 aria-[current=page]:text-primary";

export default function GroupPage() {
    const navigate = useNavigate();
    const { t } = useTranslation(["groups", "common"]);
    const { sourceIdx, groupId, tab } = useParams<GroupPageUrlParams>();
    const [numSourceIdx, validSourceIdx] = getValidSourceIdx(sourceIdx);
    // considered ready once most of essential `bridge/` topics received on first source
    const ready = useAppStore(useShallow((state) => state.webSocketMetrics[numSourceIdx].messagesBridge >= 5));
    const groupIdNum = Number.parseInt(groupId!, 10);
    const group = useAppStore(useShallow((state) => (groupId ? state.groups[numSourceIdx].find((group) => group.id === groupIdNum) : undefined)));

    useEffect(() => {
        if (sourceIdx && validSourceIdx && group) {
            if (!tab) {
                void navigate(`/group/${sourceIdx}/${group.id}/devices`, { replace: true });
            }
        } else if (ready) {
            void navigate("/groups", { replace: true });
        }
    }, [sourceIdx, validSourceIdx, tab, group, navigate, ready]);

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
                <HeaderGroupSelector currentSourceIdx={numSourceIdx} currentGroup={group} tab={tab} />
            </NavBarContent>

            <div className="@container min-w-0 rounded-field border border-base-content/10">
                <nav className="grid grid-cols-3 rounded-t-field border-b border-base-content/10 bg-base-200/50">
                    <NavLink to={`/group/${numSourceIdx}/${groupId}/devices`} className={groupTabClassName}>
                        <FontAwesomeIcon icon={faObjectGroup} className="shrink-0" />
                        <span className="wrap-anywhere">{t(($) => $.devices, { ns: "common" })}</span>
                    </NavLink>
                    <NavLink to={`/group/${numSourceIdx}/${groupId}/exposes`} className={groupTabClassName}>
                        <FontAwesomeIcon icon={faObjectGroup} className="shrink-0" />
                        <span className="wrap-anywhere">{t(($) => $.exposes, { ns: "common" })}</span>
                    </NavLink>
                    <NavLink to={`/group/${numSourceIdx}/${groupId}/settings`} className={groupTabClassName}>
                        <FontAwesomeIcon icon={faCogs} className="shrink-0" />
                        <span className="wrap-anywhere">{t(($) => $.settings)}</span>
                    </NavLink>
                </nav>

                <div className="min-w-0 p-2 sm:p-3">
                    {tab && group ? (
                        renderTab(numSourceIdx, tab, group)
                    ) : (
                        <div className="flex-auto justify-center items-center">{t(($) => $.unknown_group, { ns: "common" })}</div>
                    )}
                </div>
            </div>
        </>
    );
}
