import { useTranslation } from "react-i18next";
import { NavLink } from "react-router";
import { API_URLS, MULTI_INSTANCE } from "../store.js";
import SourceDot from "./SourceDot.js";

export default function SourceNavigation({ to }: { to: (idx: number) => string }) {
    const { t } = useTranslation("common");
    const label = t(($) => $.source);

    if (!MULTI_INSTANCE) return null;

    return (
        <nav
            aria-label={label}
            className="flex min-w-0 max-w-full flex-wrap items-center gap-x-2 gap-y-1 rounded-field border border-base-content/15 bg-base-100/50 p-1"
        >
            <span className="px-2 text-xs font-medium text-base-content/75">{label}</span>
            <ul className="flex min-w-0 flex-wrap gap-1">
                {API_URLS.map((url, idx) => (
                    <li key={url} className="min-w-0 max-w-full">
                        <NavLink
                            to={to(idx)}
                            className="flex min-h-8 items-center rounded-field px-2 py-1 text-sm wrap-anywhere hover:bg-base-content/10 aria-[current=page]:bg-primary/15 aria-[current=page]:text-primary"
                        >
                            <SourceDot idx={idx} alwaysShowName />
                        </NavLink>
                    </li>
                ))}
            </ul>
        </nav>
    );
}
