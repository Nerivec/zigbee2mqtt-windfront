import { useCallback, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import store2 from "store2";
import ConfirmButton from "../components/ConfirmButton.js";
import NumberField from "../components/form-fields/NumberField.js";
import LanguageSwitcher from "../components/LanguageSwitcher.js";
import FieldPicker from "../components/pickers/FieldPicker.js";
import ThemeSwitcher from "../components/ThemeSwitcher.js";
import {
    AUTH_FLAG_KEY,
    AUTH_TOKEN_KEY,
    DEFAULT_ROUTE_KEY,
    HIDE_STATIC_INFO_ALERTS_KEY,
    HOME_QUICK_FILTER_KEY,
    HOME_SHOW_ACTIVITY_KEY,
    HOME_SHOW_GROUP_SCENES_KEY,
    HOME_SHOW_OVERVIEW_KEY,
    I18NEXTLNG_KEY,
    MAX_ON_SCREEN_NOTIFICATIONS_KEY,
    MULTI_INSTANCE_SHOW_SOURCE_NAME_KEY,
    NETWORK_MAP_CONFIG_KEY,
    NETWORK_RAW_DISPLAY_TYPE_KEY,
    PERMIT_JOIN_TIME_KEY,
    TABLE_COLUMNS_KEY,
    TABLE_FILTERS_KEY,
    TABLE_SORTING_KEY,
    THEME_KEY,
} from "../localStoreConsts.js";
import { MULTI_INSTANCE } from "../store.js";

export default function FrontendSettingsPage() {
    const { t } = useTranslation(["settings", "navbar", "common"]);
    const [permitJoinTime, setPermitJoinTime] = useState<number>(store2.get(PERMIT_JOIN_TIME_KEY, 254));
    const [maxOnScreenNotifications, setMaxOnScreenNotifications] = useState<number>(store2.get(MAX_ON_SCREEN_NOTIFICATIONS_KEY, 3));
    const [defaultPage, setDefaultPage] = useState<string>(store2.get(DEFAULT_ROUTE_KEY, ""));
    const [hideStaticInfoAlerts, setHideStaticInfoAlerts] = useState<boolean>(store2.get(HIDE_STATIC_INFO_ALERTS_KEY, false));
    const [homeShowOverview, setHomeShowOverview] = useState<boolean>(store2.get(HOME_SHOW_OVERVIEW_KEY, true));
    const [homeShowActivity, setHomeShowActivity] = useState<boolean>(store2.get(HOME_SHOW_ACTIVITY_KEY, true));
    const [homeShowGroupScenes, setHomeShowGroupScenes] = useState<boolean>(store2.get(HOME_SHOW_GROUP_SCENES_KEY, true));
    const [miShowSourceName, setMiShowSourceName] = useState<boolean>(store2.get(MULTI_INSTANCE_SHOW_SOURCE_NAME_KEY, true));

    useEffect(() => {
        store2.set(PERMIT_JOIN_TIME_KEY, permitJoinTime);
    }, [permitJoinTime]);

    useEffect(() => {
        store2.set(MAX_ON_SCREEN_NOTIFICATIONS_KEY, maxOnScreenNotifications);
    }, [maxOnScreenNotifications]);

    useEffect(() => {
        store2.set(DEFAULT_ROUTE_KEY, defaultPage);
    }, [defaultPage]);

    useEffect(() => {
        store2.set(HIDE_STATIC_INFO_ALERTS_KEY, hideStaticInfoAlerts);
    }, [hideStaticInfoAlerts]);

    useEffect(() => {
        store2.set(HOME_SHOW_OVERVIEW_KEY, homeShowOverview);
    }, [homeShowOverview]);

    useEffect(() => {
        store2.set(HOME_SHOW_ACTIVITY_KEY, homeShowActivity);
    }, [homeShowActivity]);

    useEffect(() => {
        store2.set(HOME_SHOW_GROUP_SCENES_KEY, homeShowGroupScenes);
    }, [homeShowGroupScenes]);

    useEffect(() => {
        store2.set(MULTI_INSTANCE_SHOW_SOURCE_NAME_KEY, miShowSourceName);
    }, [miShowSourceName]);

    const resetSettings = useCallback(() => {
        const keys = store2.keys();

        store2.remove(THEME_KEY);
        store2.remove(PERMIT_JOIN_TIME_KEY);
        store2.remove(MAX_ON_SCREEN_NOTIFICATIONS_KEY);
        store2.remove(HIDE_STATIC_INFO_ALERTS_KEY);
        store2.remove(HOME_QUICK_FILTER_KEY);
        store2.remove(HOME_SHOW_OVERVIEW_KEY);
        store2.remove(HOME_SHOW_ACTIVITY_KEY);
        store2.remove(HOME_SHOW_GROUP_SCENES_KEY);
        store2.remove(NETWORK_RAW_DISPLAY_TYPE_KEY);
        store2.remove(NETWORK_MAP_CONFIG_KEY);
        store2.remove(MULTI_INSTANCE_SHOW_SOURCE_NAME_KEY);
        store2.remove(I18NEXTLNG_KEY);

        for (const key of keys) {
            if (key.startsWith(TABLE_COLUMNS_KEY) || key.startsWith(TABLE_FILTERS_KEY) || key.startsWith(TABLE_SORTING_KEY)) {
                store2.remove(key);
            }
        }

        window.location.reload();
    }, []);

    const resetAuth = useCallback(() => {
        const keys = store2.keys();

        for (const key of keys) {
            if (key.startsWith(AUTH_TOKEN_KEY) || key.startsWith(AUTH_FLAG_KEY)) {
                store2.remove(key);
            }
        }

        window.location.reload();
    }, []);

    const resetAll = useCallback(() => {
        store2.clearAll();

        window.location.reload();
    }, []);

    return (
        <div className="@container mb-3 grid min-w-0 gap-3">
            <div className="alert alert-info alert-soft text-sm">{t(($) => $.frontend_notice)}</div>

            <div className="grid min-w-0 gap-x-4 gap-y-2 rounded-field border border-base-content/10 bg-base-200/35 p-3 @lg:grid-cols-2 [&>fieldset]:min-w-0 [&_fieldset>div:has(>.range)]:max-w-none [&_fieldset_.range]:w-full">
                <NumberField
                    type="number"
                    name="permit_join_time"
                    label={t(($) => $.permit_join_time)}
                    min={10}
                    max={254}
                    required
                    minimal
                    initialValue={permitJoinTime}
                    onSubmit={(value, valid) => valid && value !== "" && setPermitJoinTime(value)}
                />
                <NumberField
                    type="number"
                    name="max_on_screen_notifications"
                    label={t(($) => $.max_on_screen_notifications)}
                    min={1}
                    max={5}
                    required
                    minimal
                    initialValue={maxOnScreenNotifications}
                    onSubmit={(value, valid) => valid && value !== "" && setMaxOnScreenNotifications(value)}
                />
                <LanguageSwitcher inSettings />
                <ThemeSwitcher inSettings />
                <FieldPicker
                    revealDown
                    label={t(($) => $.default_page)}
                    value={defaultPage}
                    onChange={setDefaultPage}
                    options={[
                        { value: "", label: t(($) => $.home, { ns: "navbar" }) },
                        { value: "/dashboard", label: t(($) => $.dashboard, { ns: "navbar" }) },
                        { value: "/devices", label: t(($) => $.devices, { ns: "navbar" }) },
                        { value: "/groups", label: t(($) => $.groups, { ns: "navbar" }) },
                        { value: "/reporting", label: t(($) => $.reporting, { ns: "navbar" }) },
                        { value: "/bindings", label: t(($) => $.bindings, { ns: "navbar" }) },
                        { value: "/ota", label: t(($) => $.ota, { ns: "navbar" }) },
                        { value: "/touchlink", label: t(($) => $.touchlink, { ns: "navbar" }) },
                        { value: "/network", label: t(($) => $.network, { ns: "navbar" }) },
                        { value: "/logs", label: t(($) => $.logs, { ns: "navbar" }) },
                        { value: "/activity", label: t(($) => $.activity, { ns: "navbar" }) },
                        { value: "/settings", label: t(($) => $.settings, { ns: "navbar" }) },
                    ]}
                />
                <label className="flex min-h-10 min-w-0 cursor-pointer items-center justify-between gap-2 rounded-field border border-base-content/15 px-3 py-2 text-sm">
                    <span className="wrap-anywhere">{t(($) => $.hide_static_info_alerts, { ns: "common" })}</span>
                    <input
                        type="checkbox"
                        name="hide_static_info_alerts"
                        className="toggle toggle-sm toggle-primary shrink-0"
                        onChange={(event) => setHideStaticInfoAlerts(event.target.checked)}
                        checked={hideStaticInfoAlerts}
                    />
                </label>
            </div>
            <section className="min-w-0 rounded-field border border-base-content/10 bg-base-200/35 p-3">
                <h2 className="mb-2 border-s-2 border-primary/60 ps-2 text-sm font-semibold">{t(($) => $.home, { ns: "navbar" })}</h2>
                <div className="grid gap-2 @xl:grid-cols-3">
                    <label className="flex min-h-10 min-w-0 cursor-pointer items-center justify-between gap-2 rounded-field border border-base-content/15 px-3 py-2 text-sm">
                        <span className="wrap-anywhere">{`${t(($) => $.show, { ns: "common" })}: ${t(($) => $.overview, { ns: "common" })}`}</span>
                        <input
                            type="checkbox"
                            name="show_overview"
                            className="toggle toggle-sm toggle-primary shrink-0"
                            onChange={(event) => setHomeShowOverview(event.target.checked)}
                            checked={homeShowOverview}
                        />
                    </label>
                    <label className="flex min-h-10 min-w-0 cursor-pointer items-center justify-between gap-2 rounded-field border border-base-content/15 px-3 py-2 text-sm">
                        <span className="wrap-anywhere">{`${t(($) => $.show, { ns: "common" })}: ${t(($) => $.activity, { ns: "navbar" })}`}</span>
                        <input
                            type="checkbox"
                            name="show_activity"
                            className="toggle toggle-sm toggle-primary shrink-0"
                            onChange={(event) => setHomeShowActivity(event.target.checked)}
                            checked={homeShowActivity}
                        />
                    </label>
                    <label className="flex min-h-10 min-w-0 cursor-pointer items-center justify-between gap-2 rounded-field border border-base-content/15 px-3 py-2 text-sm">
                        <span className="wrap-anywhere">{`${t(($) => $.show, { ns: "common" })}: ${t(($) => $.group_scenes, { ns: "common" })}`}</span>
                        <input
                            type="checkbox"
                            name="show_group_scenes"
                            className="toggle toggle-sm toggle-primary shrink-0"
                            onChange={(event) => setHomeShowGroupScenes(event.target.checked)}
                            checked={homeShowGroupScenes}
                        />
                    </label>
                </div>
            </section>
            {MULTI_INSTANCE && (
                <section className="min-w-0 rounded-field border border-base-content/10 bg-base-200/35 p-3">
                    <h2 className="mb-2 border-s-2 border-primary/60 ps-2 text-sm font-semibold">{t(($) => $.multi_instance, { ns: "common" })}</h2>
                    <label className="flex min-h-10 min-w-0 cursor-pointer items-center justify-between gap-2 rounded-field border border-base-content/15 px-3 py-2 text-sm">
                        <span className="wrap-anywhere">{t(($) => $.show_source_name, { ns: "common" })}</span>
                        <input
                            type="checkbox"
                            name="show_source_name"
                            className="toggle toggle-sm toggle-primary shrink-0"
                            onChange={(event) => setMiShowSourceName(event.target.checked)}
                            checked={miShowSourceName}
                        />
                    </label>
                </section>
            )}
            <div className="grid gap-2 rounded-field border border-base-content/10 bg-base-200/35 p-3 @xl:grid-cols-3">
                <ConfirmButton<void>
                    className="btn btn-sm h-auto min-h-8 btn-outline btn-error whitespace-normal py-1"
                    onClick={resetSettings}
                    title={t(($) => $.reset_settings)}
                    modalDescription={t(($) => $.dialog_confirmation_prompt, { ns: "common" })}
                    modalCancelLabel={t(($) => $.cancel, { ns: "common" })}
                >
                    {t(($) => $.reset_settings)}
                </ConfirmButton>
                <ConfirmButton<void>
                    className="btn btn-sm h-auto min-h-8 btn-outline btn-error whitespace-normal py-1"
                    onClick={resetAuth}
                    title={t(($) => $.reset_auth)}
                    modalDescription={t(($) => $.dialog_confirmation_prompt, { ns: "common" })}
                    modalCancelLabel={t(($) => $.cancel, { ns: "common" })}
                >
                    {t(($) => $.reset_auth)}
                </ConfirmButton>
                <ConfirmButton<void>
                    className="btn btn-sm h-auto min-h-8 btn-outline btn-error whitespace-normal py-1"
                    onClick={resetAll}
                    title={t(($) => $.reset_all)}
                    modalDescription={t(($) => $.dialog_confirmation_prompt, { ns: "common" })}
                    modalCancelLabel={t(($) => $.cancel, { ns: "common" })}
                >
                    {t(($) => $.reset_all)}
                </ConfirmButton>
            </div>
        </div>
    );
}
