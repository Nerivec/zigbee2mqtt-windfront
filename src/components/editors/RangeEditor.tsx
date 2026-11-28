import {
    type ChangeEvent,
    type FocusEvent,
    type InputHTMLAttributes,
    type KeyboardEvent,
    type MouseEvent,
    memo,
    type TouchEvent,
    useCallback,
    useEffect,
    useState,
} from "react";
import EnumEditor, { type ValueWithLabelOrPrimitive } from "./EnumEditor.js";

type RangeProps = Omit<InputHTMLAttributes<HTMLInputElement>, "onChange" | "value"> & {
    value: number | "";
    unit?: string;
    onChange(value: number | null): Promise<void>;
    steps?: ValueWithLabelOrPrimitive[];
    minimal?: boolean;
};

const RangeEditor = memo((props: RangeProps) => {
    const { onChange, value, min, max, unit, steps, minimal, ...rest } = props;
    const [currentValue, setCurrentValue] = useState<number | "">(value);
    const showRange = min != null && max != null;

    useEffect(() => {
        setCurrentValue(value);
    }, [value]);

    const onInputChange = useCallback((e: ChangeEvent<HTMLInputElement>) => {
        setCurrentValue(e.target.value ? e.target.valueAsNumber : "");
    }, []);

    const onSubmit = useCallback(
        async (e: TouchEvent<HTMLInputElement> | MouseEvent<HTMLInputElement> | KeyboardEvent<HTMLInputElement> | FocusEvent<HTMLInputElement>) => {
            // @ts-expect-error this is actually valid...
            if (!e.target.validationMessage) {
                await onChange(currentValue === "" ? null : currentValue);
            }
        },
        [currentValue, onChange],
    );

    return (
        <div
            className={`flex flex-row flex-wrap items-center gap-3 @min-[0px]/device-exposes:grid @min-[0px]/device-exposes:grid-cols-1${
                showRange && !minimal ? " @min-[19rem]/feature-controls:grid-cols-[minmax(0,8fr)_minmax(5rem,2fr)]" : ""
            }`}
        >
            {!minimal && steps ? (
                <div className="contents @min-[19rem]/feature-controls:block @min-[19rem]/feature-controls:col-span-full">
                    <EnumEditor values={steps} onChange={onChange} value={currentValue} />
                </div>
            ) : null}
            {showRange ? (
                <div className="w-full max-w-xs @min-[0px]/scene-editor:max-w-none @min-[0px]/device-exposes:min-w-0 @min-[0px]/device-exposes:max-w-none">
                    <input
                        min={min}
                        max={max}
                        type="range"
                        className="range range-xs range-primary validator @min-[0px]/device-exposes:w-full"
                        value={currentValue}
                        onChange={onInputChange}
                        onTouchEnd={onSubmit}
                        onMouseUp={onSubmit}
                        onKeyUp={onSubmit}
                        {...rest}
                    />
                    <div className="flex justify-between px-1 mt-1 text-xs">
                        <span>{min}</span>
                        {minimal && <span>{currentValue}</span>}
                        <span>{max}</span>
                    </div>
                </div>
            ) : null}
            {(!minimal || !showRange) && (
                <label className="input @min-[0px]/device-exposes:min-w-0 @min-[0px]/device-exposes:w-full @min-[0px]/device-exposes:max-w-full">
                    <input
                        type="number"
                        className="min-w-0 grow validator"
                        value={currentValue}
                        onChange={onInputChange}
                        onBlur={onSubmit}
                        min={min}
                        max={max}
                        {...rest}
                    />
                    {unit}
                </label>
            )}
        </div>
    );
});

export default RangeEditor;
