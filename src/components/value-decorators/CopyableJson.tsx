import { faCheck, faCopy } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import Button from "../Button.js";

export default function CopyableJson({ json, label, heightClassName }: { json: string; label: string; heightClassName: string }) {
    const { t } = useTranslation("common");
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
                className={`textarea block w-full resize-y font-mono ${heightClassName}`}
                aria-label={label}
                readOnly
                value={json}
            />
            <div className="mt-2 flex justify-end">
                <Button className="btn btn-square btn-sm btn-primary btn-soft" aria-label="JSON → 📋" onClick={copyJson}>
                    <FontAwesomeIcon icon={copied ? faCheck : faCopy} />
                </Button>
                <span className="sr-only" aria-live="polite">
                    {copied ? t(($) => $.done) : ""}
                </span>
            </div>
        </div>
    );
}
