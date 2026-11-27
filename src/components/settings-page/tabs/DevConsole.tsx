import { faCircleInfo } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { type ChangeEvent, useCallback, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { NavLink } from "react-router";
import { useShallow } from "zustand/react/shallow";
import { CONVERTERS_CODESPACE_URL, CONVERTERS_DOCS_URL, EXTENSIONS_DOCS_URL, MQTT_TOPICS_DOCS_URL } from "../../../consts.js";
import { type AppState, useAppStore } from "../../../store.js";
import { sendMessage } from "../../../websocket/WebSocketManager.js";
import Button from "../../Button.js";
import ConfirmButton from "../../ConfirmButton.js";
import InputField from "../../form-fields/InputField.js";
import TextareaField from "../../form-fields/TextareaField.js";
import InfoAlert from "../../InfoAlert.js";
import FieldPicker from "../../pickers/FieldPicker.js";

export type TabName = "mqtt" | "external_converters" | "external_extensions" | "actions";

type DevConsoleProps = { sourceIdx: number; tab: TabName };

type DevConsoleTabProps = { sourceIdx: number };

const ENABLE_EXTERNAL_JS_URL = "https://www.zigbee2mqtt.io/guide/configuration/all-settings.html#enable-external-js";

const MqttTab = ({ sourceIdx }: DevConsoleTabProps) => {
    const { t } = useTranslation(["devConsole", "common"]);
    const [topic, setTopic] = useState("");
    const [mqttPayload, setMqttPayload] = useState("{}");

    const canSend = useMemo(() => {
        if (!topic) {
            return false;
        }

        // allow empty strings
        if (mqttPayload !== "") {
            try {
                const parsedPayload = JSON.parse(mqttPayload);

                if (typeof parsedPayload !== "object" || Array.isArray(parsedPayload)) {
                    return false;
                }
            } catch {
                return false;
            }
        }

        return true;
    }, [topic, mqttPayload]);

    const onSend = useCallback(async () => {
        await sendMessage(
            sourceIdx,
            // @ts-expect-error dev
            topic,
            mqttPayload === "" ? mqttPayload : JSON.parse(mqttPayload),
        );
    }, [sourceIdx, topic, mqttPayload]);

    return (
        <>
            <h2 className="text-lg mb-2">{t(($) => $.send_mqtt)}</h2>
            <InfoAlert>
                <a href={MQTT_TOPICS_DOCS_URL} target="_blank" rel="noreferrer" className="link link-hover">
                    {t(($) => $.read_the_docs_info, { ns: "common" })}
                </a>
            </InfoAlert>
            <InputField
                type="text"
                name="topic"
                label={t(($) => $.topic)}
                detail={t(($) => $.mqtt_topic_info)}
                placeholder="bridge/request/permit_join"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                className="input validator w-full"
                required
            />
            <TextareaField
                name="payload"
                label={t(($) => $.payload, { ns: "common" })}
                rows={5}
                value={mqttPayload}
                onChange={(e) => setMqttPayload(e.target.value)}
                className="textarea validator w-full"
            />
            <div className="join join-horizontal mt-2">
                <Button<void> onClick={onSend} disabled={!canSend} className="btn btn-success">
                    {t(($) => $.send, { ns: "common" })}
                </Button>
            </div>
        </>
    );
};

const ExternalConverterTab = ({ sourceIdx }: DevConsoleTabProps) => {
    const { t } = useTranslation(["devConsole", "common"]);
    const externalJsEnabled = useAppStore(useShallow((state) => state.bridgeInfo[sourceIdx].config.advanced.enable_external_js));
    const converters = useAppStore(useShallow((state) => state.converters[sourceIdx]));
    const [selectedConverter, setSelectedConverter] = useState<AppState["converters"][number][number]>();
    const [converter, setConverter] = useState({ name: "", code: "" });

    const canSave = useMemo(() => {
        if (selectedConverter) {
            return !!converter.code;
        }

        return (
            !!converter.name &&
            !!converter.code &&
            (converter.name.endsWith(".mjs") || converter.name.endsWith(".js") || converter.name.endsWith(".cjs"))
        );
    }, [selectedConverter, converter]);

    const onSelectChange = useCallback(
        (value: string) => {
            if (value) {
                const foundConverter = converters.find((conv) => conv.name === value);

                if (foundConverter) {
                    setSelectedConverter(foundConverter);
                    setConverter(foundConverter);
                }
            } else {
                setSelectedConverter(undefined);
                setConverter({ name: "", code: "" });
            }
        },
        [converters],
    );

    const onNameChange = useCallback((event: ChangeEvent<HTMLInputElement>) => {
        setConverter((prev) => ({ name: event.target.value, code: prev.code }));
    }, []);

    const onCodeChange = useCallback((event: ChangeEvent<HTMLTextAreaElement>) => {
        setConverter((prev) => ({ name: prev.name, code: event.target.value }));
    }, []);

    const onSave = useCallback(async () => {
        await sendMessage(sourceIdx, "bridge/request/converter/save", converter);
    }, [sourceIdx, converter]);

    const onRemove = useCallback(async () => {
        await sendMessage(sourceIdx, "bridge/request/converter/remove", { name: converter.name });
    }, [sourceIdx, converter.name]);

    return externalJsEnabled ? (
        <>
            <h2 className="mb-2 text-sm font-semibold">{t(($) => $.add_update_external_converter)}</h2>
            <InfoAlert>
                <a href={CONVERTERS_DOCS_URL} target="_blank" rel="noreferrer" className="link link-hover">
                    {t(($) => $.read_the_docs_info, { ns: "common" })}
                </a>
                <a href={CONVERTERS_CODESPACE_URL} target="_blank" rel="noreferrer" className="link link-hover">
                    {t(($) => $.codespace_info)}
                </a>
            </InfoAlert>
            <div className="grid gap-x-3 @lg:grid-cols-2">
                <FieldPicker
                    revealDown
                    label={t(($) => $.select_converter_to_edit)}
                    onChange={onSelectChange}
                    value={selectedConverter?.name ?? ""}
                    options={[
                        { value: "", label: t(($) => $.create_new_converter) },
                        ...converters.map(({ name }) => ({ value: name, label: name })),
                    ]}
                />
                <InputField
                    name="converter_name"
                    label={t(($) => $.name, { ns: "common" })}
                    type="text"
                    onChange={onNameChange}
                    placeholder="my_converter.mjs"
                    value={converter.name}
                    readOnly={selectedConverter !== undefined}
                    className="input w-full min-w-0 validator"
                    required
                    pattern=".*\.(c|m)?js$"
                />
            </div>
            <TextareaField
                name="converter_code"
                label={t(($) => $.code)}
                rows={5}
                value={converter.code}
                onChange={onCodeChange}
                className="textarea validator h-[clamp(10rem,40dvh,28rem)] w-full resize-y font-mono"
                required
            />
            <div className="mt-2 flex flex-wrap justify-end gap-2">
                <Button<void> onClick={onSave} disabled={!canSave} className="btn btn-primary">
                    {t(($) => $.save, { ns: "common" })}
                </Button>
                <ConfirmButton<void>
                    onClick={onRemove}
                    disabled={!selectedConverter}
                    className="btn btn-error btn-outline tooltip-bottom tooltip-end"
                    title={t(($) => $.delete, { ns: "common" })}
                    modalDescription={t(($) => $.dialog_confirmation_prompt, { ns: "common" })}
                    modalCancelLabel={t(($) => $.cancel, { ns: "common" })}
                >
                    {t(($) => $.delete, { ns: "common" })}
                </ConfirmButton>
            </div>
        </>
    ) : (
        <div className="alert alert-info alert-soft mb-2 wrap-anywhere" role="alert">
            <FontAwesomeIcon icon={faCircleInfo} size="2xl" />
            {t(($) => $.disabled, { ns: "common" })}
            <a href={ENABLE_EXTERNAL_JS_URL} target="_blank" rel="noreferrer" className="link link-hover">
                {ENABLE_EXTERNAL_JS_URL}
            </a>
        </div>
    );
};

const ExternalExtensionTab = ({ sourceIdx }: DevConsoleTabProps) => {
    const { t } = useTranslation(["devConsole", "common"]);
    const externalJsEnabled = useAppStore(useShallow((state) => state.bridgeInfo[sourceIdx].config.advanced.enable_external_js));
    const extensions = useAppStore(useShallow((state) => state.extensions[sourceIdx]));
    const [selectedExtension, setSelectedExtension] = useState<AppState["extensions"][number][number]>();
    const [extension, setExtension] = useState({ name: "", code: "" });

    const canSave = useMemo(() => {
        if (selectedExtension) {
            return !!extension.code;
        }

        return (
            !!extension.name &&
            !!extension.code &&
            (extension.name.endsWith(".mjs") || extension.name.endsWith(".js") || extension.name.endsWith(".cjs"))
        );
    }, [selectedExtension, extension]);

    const onSelectChange = useCallback(
        (value: string) => {
            if (value) {
                const foundExtension = extensions.find((conv) => conv.name === value);

                if (foundExtension) {
                    setSelectedExtension(foundExtension);
                    setExtension(foundExtension);
                }
            } else {
                setSelectedExtension(undefined);
                setExtension({ name: "", code: "" });
            }
        },
        [extensions],
    );

    const onNameChange = useCallback((event: ChangeEvent<HTMLInputElement>) => {
        setExtension((prev) => ({ name: event.target.value, code: prev.code }));
    }, []);

    const onCodeChange = useCallback((event: ChangeEvent<HTMLTextAreaElement>) => {
        setExtension((prev) => ({ name: prev.name, code: event.target.value }));
    }, []);

    const onSave = useCallback(async () => {
        await sendMessage(sourceIdx, "bridge/request/extension/save", extension);
    }, [sourceIdx, extension]);

    const onRemove = useCallback(async () => {
        await sendMessage(sourceIdx, "bridge/request/extension/remove", { name: extension.name });
    }, [sourceIdx, extension.name]);

    return externalJsEnabled ? (
        <>
            <h2 className="mb-2 text-sm font-semibold">{t(($) => $.add_update_external_extension)}</h2>
            <InfoAlert>
                <a href={EXTENSIONS_DOCS_URL} target="_blank" rel="noreferrer" className="link link-hover">
                    {t(($) => $.read_the_docs_info, { ns: "common" })}
                </a>
            </InfoAlert>
            <div className="grid gap-x-3 @lg:grid-cols-2">
                <FieldPicker
                    revealDown
                    label={t(($) => $.select_extension_to_edit)}
                    onChange={onSelectChange}
                    value={selectedExtension?.name ?? ""}
                    options={[
                        { value: "", label: t(($) => $.create_new_extension) },
                        ...extensions.map(({ name }) => ({ value: name, label: name })),
                    ]}
                />
                <InputField
                    name="extension_name"
                    label={t(($) => $.name, { ns: "common" })}
                    type="text"
                    onChange={onNameChange}
                    placeholder="my_extension.mjs"
                    value={extension.name}
                    readOnly={selectedExtension !== undefined}
                    className="input w-full min-w-0 validator"
                    required
                    pattern=".*\.(c|m)?js$"
                />
            </div>
            <TextareaField
                name="extension_code"
                label={t(($) => $.code)}
                rows={5}
                value={extension.code}
                onChange={onCodeChange}
                className="textarea validator h-[clamp(10rem,40dvh,28rem)] w-full resize-y font-mono"
                required
            />
            <div className="mt-2 flex flex-wrap justify-end gap-2">
                <Button<void> onClick={onSave} disabled={!canSave} className="btn btn-primary">
                    {t(($) => $.save, { ns: "common" })}
                </Button>
                <ConfirmButton<void>
                    onClick={onRemove}
                    disabled={!selectedExtension}
                    className="btn btn-error btn-outline tooltip-bottom tooltip-end"
                    title={t(($) => $.delete, { ns: "common" })}
                    modalDescription={t(($) => $.dialog_confirmation_prompt, { ns: "common" })}
                    modalCancelLabel={t(($) => $.cancel, { ns: "common" })}
                >
                    {t(($) => $.delete, { ns: "common" })}
                </ConfirmButton>
            </div>
        </>
    ) : (
        <div className="alert alert-info alert-soft mb-2 wrap-anywhere" role="alert">
            <FontAwesomeIcon icon={faCircleInfo} size="2xl" />
            {t(($) => $.disabled, { ns: "common" })}
            <a href={ENABLE_EXTERNAL_JS_URL} target="_blank" rel="noreferrer" className="link link-hover">
                {ENABLE_EXTERNAL_JS_URL}
            </a>
        </div>
    );
};

const ActionsTab = ({ sourceIdx }: DevConsoleTabProps) => {
    const { t } = useTranslation(["devConsole", "common"]);
    const actions = useAppStore(useShallow((state) => state.bridgeDefinitions[sourceIdx].actions ?? []));
    const [action, setAction] = useState("raw");
    const [jsonPayload, setJsonPayload] = useState("{}");

    const canSend = useMemo(() => {
        if (!action) {
            return false;
        }

        // allow empty strings
        if (jsonPayload !== "") {
            try {
                const parsedPayload = JSON.parse(jsonPayload);

                if (typeof parsedPayload !== "object" || Array.isArray(parsedPayload)) {
                    return false;
                }
            } catch {
                return false;
            }
        }

        return true;
    }, [action, jsonPayload]);

    const onSend = useCallback(async () => {
        await sendMessage(sourceIdx, "bridge/request/action", {
            action,
            params: jsonPayload === "" ? jsonPayload : JSON.parse(jsonPayload),
        });
    }, [sourceIdx, action, jsonPayload]);

    return (
        <>
            <h2 className="mb-2 text-sm font-semibold">{t(($) => $.actions)}</h2>
            <InfoAlert>
                <a href={MQTT_TOPICS_DOCS_URL} target="_blank" rel="noreferrer" className="link link-hover">
                    {t(($) => $.read_the_docs_info, { ns: "common" })}
                </a>
            </InfoAlert>
            <FieldPicker
                revealDown
                label={t(($) => $.action)}
                onChange={setAction}
                value={action}
                options={actions.map((value) => ({ value, label: value }))}
            />
            <TextareaField
                name="payload"
                label={t(($) => $.payload, { ns: "common" })}
                rows={5}
                value={jsonPayload}
                onChange={(e) => setJsonPayload(e.target.value)}
                className="textarea validator h-[clamp(10rem,40dvh,28rem)] w-full resize-y font-mono"
            />
            <div className="mt-2 flex flex-wrap justify-end gap-2">
                <Button<void> onClick={onSend} disabled={!canSend} className="btn btn-primary">
                    {t(($) => $.send, { ns: "common" })}
                </Button>
            </div>
        </>
    );
};

function renderTab(sourceIdx: number, tab: TabName) {
    switch (tab) {
        case "mqtt":
            return <MqttTab sourceIdx={sourceIdx} />;
        case "external_converters":
            return <ExternalConverterTab sourceIdx={sourceIdx} />;
        case "external_extensions":
            return <ExternalExtensionTab sourceIdx={sourceIdx} />;
        case "actions":
            return <ActionsTab sourceIdx={sourceIdx} />;
    }
}

const TAB_CLASS =
    "flex min-h-10 min-w-0 items-center justify-center rounded-field border-b-2 border-transparent px-2 py-1.5 text-center text-xs font-medium wrap-anywhere hover:bg-base-content/10 aria-[current=page]:border-b-primary aria-[current=page]:bg-primary/10 aria-[current=page]:text-primary";

export default function DevConsole({ sourceIdx, tab }: DevConsoleProps) {
    const { t } = useTranslation(["devConsole", "settings"]);

    return (
        <div className="@container min-w-0 rounded-field border border-base-content/10">
            <nav
                className="grid grid-cols-2 gap-1 rounded-t-field border-b border-base-content/10 bg-base-200/50 p-1 @lg:grid-cols-4"
                aria-label={t(($) => $.dev_console, { ns: "settings" })}
            >
                <NavLink to={`/settings/${sourceIdx}/dev-console/mqtt`} className={TAB_CLASS}>
                    {t(($) => $.mqtt)}
                </NavLink>
                <NavLink to={`/settings/${sourceIdx}/dev-console/external_converters`} className={TAB_CLASS}>
                    {t(($) => $.external_converters)}
                </NavLink>
                <NavLink to={`/settings/${sourceIdx}/dev-console/external_extensions`} className={TAB_CLASS}>
                    {t(($) => $.external_extensions)}
                </NavLink>
                <NavLink to={`/settings/${sourceIdx}/dev-console/actions`} className={TAB_CLASS}>
                    {t(($) => $.actions)}
                </NavLink>
            </nav>
            <div className="min-w-0 p-2 sm:p-3 [&_fieldset]:min-w-0 [&_fieldset_.label]:whitespace-normal [&_fieldset_.label]:wrap-anywhere">
                {renderTab(sourceIdx, tab)}
            </div>
        </div>
    );
}
