import { faCheck, faCopy } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { useShallow } from "zustand/react/shallow";
import { useAppStore } from "../../../store.js";
import Button from "../../Button.js";

type BridgeProps = { sourceIdx: number };

export default function Bridge({ sourceIdx }: BridgeProps) {
    const { t } = useTranslation(["common", "settings"]);
    const bridgeInfo = useAppStore(useShallow((state) => state.bridgeInfo[sourceIdx]));
    const json = useMemo(() => JSON.stringify(bridgeInfo, null, 4), [bridgeInfo]);
    const output = useRef<HTMLTextAreaElement>(null);
    const [copiedJson, setCopiedJson] = useState<string>();
    const copied = copiedJson === json;

    async function copyJson() {
        try {
            await navigator.clipboard.writeText(json);
        } catch {
            const textarea = output.current;
            if (!textarea || textarea.value !== json) return;
            textarea.focus();
            textarea.select();
            try {
                if (!document.execCommand("copy")) return;
            } catch {
                // Leave the text selected for manual copying.
                return;
            }
        }
        setCopiedJson(json);
    }

    return (
        <div className="min-w-0 rounded-field border border-base-content/10 bg-base-200/35 p-2">
            <textarea
                ref={output}
                className="textarea block h-[max(14rem,65dvh)] w-full resize-y font-mono"
                aria-label={t(($) => $.bridge, { ns: "settings" })}
                readOnly
                value={json}
            />
            <div className="mt-2 flex justify-end">
                <Button className="btn btn-square btn-sm btn-primary btn-soft" aria-label="JSON → 📋" onClick={copyJson}>
                    <FontAwesomeIcon icon={copied ? faCheck : faCopy} />
                </Button>
                <span className="sr-only" aria-live="polite">
                    {copied ? t(($) => $.done, { ns: "common" }) : ""}
                </span>
            </div>
        </div>
    );
}
