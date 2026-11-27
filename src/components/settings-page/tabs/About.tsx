import { memo } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router";
import { useShallow } from "zustand/react/shallow";
import frontendPackageJson from "../../../../package.json" with { type: "json" };
import {
    MQTT_SPEC_URL,
    NODEJS_RELEASE_URL,
    RELEASE_TAG_URL,
    Z2M_COMMIT_URL,
    Z2M_NEW_GITHUB_ISSUE_URL,
    Z2M_RELEASE_TAG_URL,
    ZH_RELEASE_TAG_URL,
    ZHC_RELEASE_TAG_URL,
} from "../../../consts.js";
import { API_URLS, MULTI_INSTANCE, useAppStore } from "../../../store.js";
import SourceDot from "../../SourceDot.js";
import Stats from "../Stats.js";

type ReportProblemLinkProps = { sourceIdx: number };

type AboutProps = { sourceIdx: number };

const CARD_CLASS = "flex min-w-0 flex-col items-start gap-1 rounded-field border border-base-content/10 bg-base-200/35 p-3 text-sm wrap-anywhere";

const ReportProblemLink = memo(({ sourceIdx }: ReportProblemLinkProps) => {
    const { t } = useTranslation("zigbee");
    const bridgeInfo = useAppStore(useShallow((state) => state.bridgeInfo[sourceIdx]));
    const bridgeHealth = useAppStore(useShallow((state) => state.bridgeHealth[sourceIdx]));
    const githubUrlParams = {
        template: "problem_report.yaml",
        z2m_version: `${bridgeInfo.version} (${bridgeInfo.commit})`,
        adapter_fwversion: JSON.stringify(bridgeInfo.coordinator.meta),
        adapter: bridgeInfo.coordinator.type,
        setup: `os: \`${bridgeInfo.os.version}\`
node: \`${bridgeInfo.os.node_version}\`
ha: \`${bridgeInfo.config.homeassistant.enabled}\``,
        notes:
            bridgeHealth.response_time > 0
                ? `
#### Last health check
time: \`${new Date(bridgeHealth.response_time)}\`
os.load_average: \`${bridgeHealth.os.load_average.join(", ")}\`
os.memory_percent: \`${bridgeHealth.os.memory_percent}\`
process.memory_percent: \`${bridgeHealth.process.memory_percent}\`
process.uptime_sec: \`${Math.round(bridgeHealth.process.uptime_sec)}\`
`
                : "",
    };

    return (
        <Link
            target="_blank"
            rel="noopener noreferrer"
            to={`${Z2M_NEW_GITHUB_ISSUE_URL}?${new URLSearchParams(githubUrlParams).toString()}`}
            className="btn btn-outline btn-primary btn-sm"
        >
            {t(($) => $.report_problem)}
        </Link>
    );
});

export default function About({ sourceIdx }: AboutProps) {
    const { t } = useTranslation(["settings", "common", "zigbee"]);
    const bridgeInfo = useAppStore(useShallow((state) => state.bridgeInfo[sourceIdx]));
    const devices = useAppStore(useShallow((state) => state.devices[sourceIdx]));

    const isZigbee2mqttDevVersion = bridgeInfo.version.match(/^\d+\.\d+\.\d+$/) === null;
    const zigbee2mqttVersion = isZigbee2mqttDevVersion ? (
        <a className="link link-hover text-secondary" target="_blank" rel="noopener noreferrer" href={`${Z2M_COMMIT_URL}dev/`}>
            {bridgeInfo.version}
        </a>
    ) : (
        <a className="link link-hover" target="_blank" rel="noopener noreferrer" href={`${Z2M_RELEASE_TAG_URL}${bridgeInfo.version}`}>
            {bridgeInfo.version}
        </a>
    );
    const zigbee2mqttCommit = bridgeInfo.commit ? (
        <>
            commit:{" "}
            <a className="link" target="_blank" rel="noopener noreferrer" href={`${Z2M_COMMIT_URL}${bridgeInfo.commit}`}>
                {bridgeInfo.commit}
            </a>
        </>
    ) : null;
    const frontendVersion = (
        <a className="link link-hover" target="_blank" rel="noopener noreferrer" href={`${RELEASE_TAG_URL}${frontendPackageJson.version}`}>
            {frontendPackageJson.version}
        </a>
    );
    const zhcVersion = (
        <a
            className="link link-hover"
            target="_blank"
            rel="noopener noreferrer"
            href={`${ZHC_RELEASE_TAG_URL}${bridgeInfo.zigbee_herdsman_converters.version}`}
        >
            {bridgeInfo.zigbee_herdsman_converters.version}
        </a>
    );
    const zhVersion = (
        <a className="link link-hover" target="_blank" rel="noopener noreferrer" href={`${ZH_RELEASE_TAG_URL}${bridgeInfo.zigbee_herdsman.version}`}>
            {bridgeInfo.zigbee_herdsman.version}
        </a>
    );

    return (
        <div className="@container flex min-w-0 flex-col gap-3">
            <div className="grid grid-cols-1 gap-2 @sm:grid-cols-2 @2xl:grid-cols-4">
                {MULTI_INSTANCE && (
                    <div className={`col-span-full ${CARD_CLASS}`}>
                        <div className="text-xs text-base-content/70">{t(($) => $.source, { ns: "common" })}</div>
                        <div className="font-medium">
                            <SourceDot idx={sourceIdx} alwaysShowName />
                        </div>
                        <div className="text-xs text-base-content/70">{API_URLS[sourceIdx]}</div>
                    </div>
                )}
                <div className={CARD_CLASS}>
                    <div className="text-xs text-base-content/70">{t(($) => $.zigbee2mqtt_version)}</div>
                    <div className="font-semibold">{zigbee2mqttVersion}</div>
                    {zigbee2mqttCommit && <div className="text-xs text-base-content/70">{zigbee2mqttCommit}</div>}
                </div>
                <div className={CARD_CLASS}>
                    <div className="text-xs text-base-content/70">{t(($) => $.frontend_version)}</div>
                    <div className="font-semibold">{frontendVersion}</div>
                </div>
                <div className={CARD_CLASS}>
                    <div className="text-xs text-base-content/70">{t(($) => $.zigbee_herdsman_converters_version)}</div>
                    <div className="font-semibold">{zhcVersion}</div>
                </div>
                <div className={CARD_CLASS}>
                    <div className="text-xs text-base-content/70">{t(($) => $.zigbee_herdsman_version)}</div>
                    <div className="font-semibold">{zhVersion}</div>
                </div>
            </div>
            <div className="grid grid-cols-1 gap-2 @sm:grid-cols-2 @2xl:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)_minmax(0,0.75fr)_minmax(0,1fr)]">
                <div className={CARD_CLASS}>
                    <div className="text-xs text-base-content/70">{t(($) => $.machine)}</div>
                    <div className="leading-snug">{bridgeInfo.os.version}</div>
                    <div className="text-xs text-base-content/70">CPU: {bridgeInfo.os.cpus}</div>
                    <div className="text-xs text-base-content/70">RAM: {bridgeInfo.os.memory_mb} MB</div>
                </div>
                <div className={CARD_CLASS}>
                    <div className="text-xs text-base-content/70">{t(($) => $.mqtt)}</div>
                    <div className="font-mono text-xs leading-snug">{bridgeInfo.mqtt.server}</div>
                    <div className="text-xs text-base-content/70">
                        <a href={MQTT_SPEC_URL} target="_blank" rel="noreferrer" className="link link-hover">
                            {t(($) => $.version)}: {bridgeInfo.mqtt.version}
                        </a>
                    </div>
                </div>
                <div className={CARD_CLASS}>
                    <div className="text-xs text-base-content/70">{t(($) => $.node_version)}</div>
                    <div className="font-semibold">
                        <a href={NODEJS_RELEASE_URL} target="_blank" rel="noreferrer" className="link link-hover">
                            {bridgeInfo.os.node_version}
                        </a>
                    </div>
                </div>
                <div className={CARD_CLASS}>
                    <div className="text-xs text-base-content/70">{t(($) => $.coordinator)}</div>
                    <div className="font-semibold">{bridgeInfo.coordinator.type}</div>
                    <div className="text-xs text-base-content/70">
                        <span
                            className="badge badge-sm badge-soft badge-primary h-auto max-w-full font-mono"
                            title={t(($) => $.coordinator_ieee_address)}
                        >
                            {bridgeInfo.coordinator.ieee_address}
                        </span>
                    </div>
                    <div className="text-xs text-base-content/70">
                        {t(($) => $.revision)}: {bridgeInfo.coordinator.meta.revision || t(($) => $.unknown, { ns: "zigbee" })}
                    </div>
                </div>
            </div>
            <ul className="menu bg-base-100 rounded-box shadow w-full min-w-0 border border-base-content/10">
                <li>
                    <details open>
                        <summary>{t(($) => $.stats)}</summary>
                        <Stats devices={devices} />
                    </details>
                </li>
            </ul>
            <div className="flex justify-end">
                <ReportProblemLink sourceIdx={sourceIdx} />
            </div>
        </div>
    );
}
