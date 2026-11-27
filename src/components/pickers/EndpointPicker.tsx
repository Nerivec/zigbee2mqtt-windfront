import { type JSX, memo, type SelectHTMLAttributes, useMemo } from "react";
import { useTranslation } from "react-i18next";
import SelectField from "../form-fields/SelectField.js";
import FieldPicker from "./FieldPicker.js";

interface EndpointPickerProps extends Omit<SelectHTMLAttributes<HTMLSelectElement>, "onChange"> {
    onChange(endpoint: string | number): void;
    value?: string | number;
    label?: string;
    values: Set<string | number>;
    themedMenu?: boolean;
}

const EndpointPicker = memo(({ value, values, disabled, onChange, label, themedMenu, ...rest }: EndpointPickerProps) => {
    const { t } = useTranslation("common");
    const hasOnlyOneEP = values.size === 1;

    const options = useMemo(() => {
        const options: JSX.Element[] = [];

        for (const value of values) {
            options.push(
                <option key={value} value={value}>
                    {value}
                </option>,
            );
        }

        return options;
    }, [values]);

    if (themedMenu && label) {
        return (
            <FieldPicker
                label={label}
                value={String(value ?? "")}
                options={Array.from(values, (endpoint) => ({ label: String(endpoint), value: String(endpoint) }))}
                onChange={onChange}
                placeholder={t(($) => $.select_endpoint)}
                disabled={disabled || (value != null && value !== "" && hasOnlyOneEP)}
                required={rest.required}
                revealDown
            />
        );
    }

    return (
        <SelectField
            name="endpoint_picker"
            label={label}
            value={value ?? ""}
            onChange={(e) => onChange(e.target.value)}
            title={hasOnlyOneEP ? t(($) => $.the_only_endpoint) : `${value}`}
            disabled={(value && hasOnlyOneEP) || disabled}
            className="select validator w-32"
            {...rest}
        >
            <option value="" disabled>
                {t(($) => $.select_endpoint)}
            </option>
            {options}
        </SelectField>
    );
});

export default EndpointPicker;
