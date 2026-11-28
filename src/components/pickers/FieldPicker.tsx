import { faCaretDown, faCheck } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { type ReactElement, useId } from "react";
import SelectField from "../form-fields/SelectField.js";
import PopoverDropdown, { FIELD_DROPDOWN_REVEAL_STYLE, FIELD_DROPDOWN_STYLE, supportsAnchoredPopover } from "../PopoverDropdown.js";

type Props = {
    label: string;
    value?: string;
    options: { value: string; label: string }[];
    onChange: (value: string) => void;
    placeholder?: string;
    disabled?: boolean;
    detail?: string;
    revealDown?: boolean;
    required?: boolean;
    compactTrigger?: ReactElement | string;
};

export default function FieldPicker({ label, value, options, onChange, placeholder, disabled, detail, revealDown, required, compactTrigger }: Props) {
    const id = useId();
    if (!supportsAnchoredPopover) {
        if (compactTrigger !== undefined) {
            return (
                <select
                    aria-label={label}
                    className="select w-16 min-w-0 border-primary text-primary"
                    value={value ?? ""}
                    disabled={disabled}
                    onChange={(event) => onChange(event.target.value)}
                >
                    {options.map((option) => (
                        <option key={option.value} value={option.value}>
                            {option.label}
                        </option>
                    ))}
                </select>
            );
        }

        return (
            <SelectField
                name={id}
                label={label}
                value={value ?? ""}
                disabled={disabled}
                detail={detail}
                required={required}
                className="select w-full"
                onChange={(event) => onChange(event.target.value)}
            >
                {placeholder && (
                    <option value="" disabled>
                        {placeholder}
                    </option>
                )}
                {options.map((option) => (
                    <option key={option.value} value={option.value}>
                        {option.label}
                    </option>
                ))}
            </SelectField>
        );
    }

    const dropdown = (
        <PopoverDropdown
            name={`field-${id.replaceAll(":", "")}`}
            buttonDisabled={disabled}
            buttonStyle={compactTrigger === undefined ? "btn-outline w-full justify-between border-base-content/25" : "btn-outline btn-primary"}
            dropdownStyle={
                compactTrigger === undefined
                    ? revealDown
                        ? FIELD_DROPDOWN_REVEAL_STYLE
                        : FIELD_DROPDOWN_STYLE
                    : FIELD_DROPDOWN_REVEAL_STYLE.replace("w-[anchor-size(width)]", "w-48 max-w-[calc(100dvw-1rem)]").replace(
                          "flip-block",
                          "flip-block,flip-inline,flip-block_flip-inline",
                      )
            }
            buttonChildren={
                compactTrigger !== undefined ? (
                    <span>
                        <span className="sr-only">{label}</span>
                        {compactTrigger}
                    </span>
                ) : (
                    <span className="flex w-full min-w-0 items-center justify-between gap-2">
                        <span className="sr-only">{label}: </span>
                        <span className="truncate">{options.find((option) => option.value === value)?.label ?? placeholder ?? value}</span>
                        <FontAwesomeIcon icon={faCaretDown} />
                    </span>
                )
            }
        >
            {options.map((option) => (
                <li key={option.value}>
                    <button
                        type="button"
                        aria-pressed={value === undefined ? undefined : option.value === value}
                        className="wrap-anywhere aria-pressed:bg-primary/20"
                        onClick={option.value === value ? undefined : () => onChange(option.value)}
                    >
                        {value !== undefined && <FontAwesomeIcon icon={faCheck} className={option.value === value ? "text-primary" : "invisible"} />}
                        {option.label}
                    </button>
                </li>
            ))}
        </PopoverDropdown>
    );

    return compactTrigger !== undefined ? (
        dropdown
    ) : (
        <fieldset className="fieldset">
            <legend className="fieldset-legend">
                {label}
                {required && " *"}
            </legend>
            {dropdown}
            {detail && <p className="label whitespace-normal">{detail}</p>}
        </fieldset>
    );
}
