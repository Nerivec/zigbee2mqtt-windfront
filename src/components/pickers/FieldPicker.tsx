import { faCaretDown, faCheck } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { useId } from "react";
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
};

export default function FieldPicker({ label, value, options, onChange, placeholder, disabled, detail, revealDown, required }: Props) {
    const id = useId();
    if (!supportsAnchoredPopover) {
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

    return (
        <fieldset className="fieldset">
            <legend className="fieldset-legend">
                {label}
                {required && " *"}
            </legend>
            <PopoverDropdown
                name={`field-${id.replaceAll(":", "")}`}
                buttonDisabled={disabled}
                buttonStyle="btn-outline w-full justify-between border-base-content/25"
                dropdownStyle={revealDown ? FIELD_DROPDOWN_REVEAL_STYLE : FIELD_DROPDOWN_STYLE}
                buttonChildren={
                    <span className="flex w-full min-w-0 items-center justify-between gap-2">
                        <span className="sr-only">{label}: </span>
                        <span className="truncate">{options.find((option) => option.value === value)?.label ?? placeholder ?? value}</span>
                        <FontAwesomeIcon icon={faCaretDown} />
                    </span>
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
                            {value !== undefined && (
                                <FontAwesomeIcon icon={faCheck} className={option.value === value ? "text-primary" : "invisible"} />
                            )}
                            {option.label}
                        </button>
                    </li>
                ))}
            </PopoverDropdown>
            {detail && <p className="label whitespace-normal">{detail}</p>}
        </fieldset>
    );
}
