import { faPaintBrush } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { memo, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { useLocation } from "react-router";
import store2 from "store2";
import { create } from "zustand";
import { THEME_KEY } from "../localStoreConsts.js";
import FieldPicker from "./pickers/FieldPicker.js";

const ALL_THEMES = [
    "", // "Default"
    "Light",
    "Dark",
    "Abyss",
    "Acid",
    "Aqua",
    "Autumn",
    "Black",
    "Bumblebee",
    "Business",
    "Caramellatte",
    "Cmyk",
    "Coffee",
    "Corporate",
    "Cupcake",
    "Cyberpunk",
    "Dim",
    "Dracula",
    "Emerald",
    "Fantasy",
    "Forest",
    "Garden",
    "Halloween",
    "Lemonade",
    "Lofi",
    "Luxury",
    "Night",
    "Nord",
    "Pastel",
    "Retro",
    "Silk",
    "Sunset",
    "Synthwave",
    "Valentine",
    "Winter",
    "Wireframe",
];

const useTheme = create<{ currentTheme: string; setCurrentTheme: (theme: string) => void }>((set) => ({
    currentTheme: store2.get(THEME_KEY, ""),
    setCurrentTheme: (currentTheme) => set({ currentTheme }),
}));

const ThemeSwitcher = memo(({ inSettings = false }: { inSettings?: boolean }) => {
    const { t } = useTranslation(["network", "common"]);
    const routerLocation = useLocation();
    const { currentTheme, setCurrentTheme } = useTheme();

    useEffect(() => {
        store2.set(THEME_KEY, currentTheme);

        // system-derived theme (currentTheme === "") should not set "data-theme" attr
        if (currentTheme) {
            document.documentElement.setAttribute("data-theme", currentTheme);
        } else {
            document.documentElement.removeAttribute("data-theme");
        }
    }, [currentTheme]);

    return (
        <FieldPicker
            label={t(($) => $.display_type)}
            value={currentTheme}
            options={ALL_THEMES.map((theme) => ({
                value: theme.toLowerCase(),
                label: theme || t(($) => $.default, { ns: "common" }),
            }))}
            onChange={setCurrentTheme}
            compactTrigger={inSettings ? undefined : <FontAwesomeIcon icon={faPaintBrush} />}
            // Reagraph cannot update its theme while the network page is mounted.
            disabled={routerLocation.pathname.startsWith("/network")}
            revealDown
        />
    );
});

export default ThemeSwitcher;
