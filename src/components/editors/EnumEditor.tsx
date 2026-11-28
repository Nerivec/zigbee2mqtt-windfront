import { faCaretDown, faCheck } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { type ChangeEvent, createContext, memo, useCallback, useContext, useId } from "react";
import { useTranslation } from "react-i18next";
import Button from "../Button.js";
import PopoverDropdown, { supportsAnchoredPopover } from "../PopoverDropdown.js";
import DisplayValue from "../value-decorators/DisplayValue.js";

export type ValueWithLabel = {
    value: number;
    name: string;
    description?: string;
};

export type ValueWithLabelOrPrimitive = ValueWithLabel | number | string;

export const EnumPopoverContext = createContext(false);

type EnumProps = {
    value?: ValueWithLabelOrPrimitive;
    onChange(value: unknown): Promise<void>;
    values: ValueWithLabelOrPrimitive[];
    minimal?: boolean;
};

function isPrimitive(step?: ValueWithLabelOrPrimitive | null): step is number | string {
    return typeof step !== "object";
}

const EnumEditor = memo((props: EnumProps) => {
    const { onChange, values, value, minimal } = props;
    const { t } = useTranslation("common");
    const primitiveValue = isPrimitive(value);
    const usePopover = useContext(EnumPopoverContext);
    const popoverName = `enum-${useId().replaceAll(":", "")}`;
    const currentValue = primitiveValue ? value : value?.value;

    const onSelectChange = useCallback(
        async (e: ChangeEvent<HTMLSelectElement>) => {
            const selectedValue = values.find((v) => String(isPrimitive(v) ? v : v.value) === e.target.value);
            if (selectedValue !== undefined) {
                await onChange(selectedValue);
            }
        },
        [values, onChange],
    );

    if (minimal && usePopover && supportsAnchoredPopover) {
        const selected = values.find((v) => String(isPrimitive(v) ? v : v.value) === String(currentValue));

        return (
            <PopoverDropdown
                name={popoverName}
                buttonStyle={`btn-outline border-base-content/25 @min-[0px]/device-exposes:w-full @min-[0px]/device-exposes:min-w-0${minimal ? " btn-sm pointer-coarse:btn-md font-medium" : ""}`}
                buttonChildren={
                    <span className="inline-flex items-center gap-1 @min-[0px]/device-exposes:w-full @min-[0px]/device-exposes:justify-between">
                        <span className="min-w-0 truncate">
                            {selected == null ? t(($) => $.select_value) : isPrimitive(selected) ? selected : selected.name}
                        </span>
                        <FontAwesomeIcon icon={faCaretDown} className="shrink-0" />
                    </span>
                }
                dropdownStyle="dropdown-bottom dropdown-end mt-[3px] @min-[0px]/device-exposes:origin-top @min-[0px]/device-exposes:motion-safe:open:animate-[permit-join-reveal_140ms_ease-out] min-w-24! max-w-[calc(100dvw-1rem)] max-h-[min(16rem,50dvh)]! flex-nowrap overflow-y-auto rounded-field border border-primary/45 bg-[color-mix(in_srgb,var(--color-base-200),var(--color-primary)_8%)]! p-1 text-base-content shadow-lg! [position-try-fallbacks:flip-block,flip-inline,flip-block_flip-inline]"
            >
                {values.map((v) => {
                    const primitive = isPrimitive(v);

                    return (
                        <li key={primitive ? v : v.name}>
                            <button
                                type="button"
                                aria-pressed={v === selected}
                                className="wrap-anywhere aria-pressed:bg-primary/20"
                                onClick={v === selected ? undefined : () => onChange(v)}
                            >
                                <FontAwesomeIcon icon={faCheck} className={v === selected ? "text-primary" : "invisible"} />
                                {primitive ? v : v.name}
                            </button>
                        </li>
                    );
                })}
            </PopoverDropdown>
        );
    }

    return minimal ? (
        <select
            className={`select @min-[0px]/device-exposes:w-full @min-[0px]/device-exposes:min-w-0${minimal ? " select-sm pointer-coarse:select-md" : ""}`}
            onChange={onSelectChange}
            value={(primitiveValue ? value : value?.value) ?? ""}
        >
            <option value="" disabled>
                {t(($) => $.select_value)}
            </option>
            {values.map((v) => {
                const primitive = isPrimitive(v);

                return (
                    <option key={primitive ? v : v.name} value={primitive ? v : v.value}>
                        {primitive ? v : v.name}
                    </option>
                );
            })}
        </select>
    ) : (
        <div className="flex flex-row flex-wrap gap-1">
            {values.map((v) => {
                const primitive = isPrimitive(v);
                const current = primitive ? v === value : v.value === (primitiveValue ? value : value?.value);

                return (
                    <Button<ValueWithLabelOrPrimitive>
                        key={primitive ? v : v.name}
                        className={`btn btn-outline btn-primary btn-sm @min-[0px]/device-exposes:flex-[1_1_4.5rem] @min-[0px]/device-exposes:h-auto @min-[0px]/device-exposes:min-h-8 @min-[0px]/device-exposes:min-w-0 @min-[0px]/device-exposes:whitespace-normal @min-[0px]/device-exposes:wrap-anywhere${current ? " btn-active" : ""}`}
                        onClick={onChange}
                        item={primitive ? v : v.value}
                        title={primitive ? `${v}` : v.description}
                    >
                        {primitive ? <DisplayValue value={v} name="" /> : v.name}
                    </Button>
                );
            })}
        </div>
    );
});

export default EnumEditor;
