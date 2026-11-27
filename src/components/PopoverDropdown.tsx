import { type CSSProperties, type HTMLAttributes, type MouseEvent, memo, type ReactElement, useCallback } from "react";
import Button from "./Button.js";

export const FIELD_DROPDOWN_STYLE =
    "dropdown-bottom dropdown-start mt-[3px] w-[anchor-size(width)] min-w-0! max-h-[min(16rem,50dvh)]! flex-nowrap overflow-y-auto rounded-field border border-primary/45 bg-[color-mix(in_srgb,var(--color-base-200),var(--color-primary)_8%)]! p-1 text-base-content shadow-lg! [position-try-fallbacks:flip-block]";

export const FIELD_DROPDOWN_REVEAL_STYLE = `${FIELD_DROPDOWN_STYLE} origin-top motion-safe:open:animate-[permit-join-reveal_140ms_ease-out]`;

export const supportsAnchoredPopover =
    typeof HTMLElement !== "undefined" &&
    typeof HTMLElement.prototype.togglePopover === "function" &&
    typeof CSS !== "undefined" &&
    CSS.supports("anchor-name", "--dropdown-trigger") &&
    CSS.supports("position-anchor", "--dropdown-trigger") &&
    CSS.supports("position-area", "block-end span-inline-start");

interface PopoverDropdownProps extends HTMLAttributes<HTMLUListElement> {
    name: string;
    /** If `ReactElement`, expected to be `<FontAwesomeIcon />`. */
    buttonChildren: ReactElement | string;
    buttonStyle?: string;
    buttonDisabled?: boolean;
    dropdownStyle?: string;
}

const PopoverDropdown = memo(({ name, buttonChildren, buttonStyle, buttonDisabled, dropdownStyle, children }: PopoverDropdownProps) => {
    const popoverId = `popover-${name}`;
    const anchorName = `--anchor-${name}`;

    const onPopoverClick = useCallback((event: MouseEvent<HTMLUListElement>) => {
        if ((event.target as HTMLElement).tagName !== "INPUT") {
            event.currentTarget.togglePopover(false);
        }
    }, []);

    return (
        <>
            <ul
                className={`dropdown menu min-w-48 rounded-box bg-base-200 shadow-sm${dropdownStyle ? ` ${dropdownStyle}` : ""}`}
                popover=""
                id={popoverId}
                style={{ positionAnchor: anchorName, maxHeight: "95vh" } as CSSProperties}
                onClick={onPopoverClick}
            >
                {children}
            </ul>
            <Button
                className={`btn${buttonStyle ? ` ${buttonStyle}` : ""}`}
                popoverTarget={popoverId}
                style={{ anchorName: anchorName } as CSSProperties}
                disabled={buttonDisabled}
            >
                {buttonChildren}
            </Button>
        </>
    );
});

export default PopoverDropdown;
