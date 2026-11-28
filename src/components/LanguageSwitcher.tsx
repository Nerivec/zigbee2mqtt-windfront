import { memo } from "react";
import { useTranslation } from "react-i18next";
import FieldPicker from "./pickers/FieldPicker.js";

const LOCALES_NAMES_MAP: Record<string, string> = {
    bg: "Български",
    ca: "Català",
    cs: "Česky",
    da: "Dansk",
    de: "Deutsch",
    en: "English",
    es: "Español",
    eu: "Euskera",
    fi: "Suomi",
    fr: "Français",
    hu: "Magyar",
    it: "Italiano",
    ja: "日本語",
    ko: "한국어",
    nl: "Nederlands",
    no: "Norsk",
    pl: "Polski",
    ptbr: "Brazilian Portuguese",
    ru: "Русский",
    sk: "Slovenčina",
    sv: "Svenska",
    tr: "Türkçe",
    ua: "Українська",
    vi: "Tiếng Việt",
    zh: "繁體中文",
    "zh-CN": "简体中文",
};

const LanguageSwitcher = memo(({ inSettings = false }: { inSettings?: boolean }) => {
    const { t, i18n } = useTranslation("contribute");
    const currentLanguage = LOCALES_NAMES_MAP[i18n.language] ? i18n.language : i18n.language.split("-")[0];
    const options = Object.keys(i18n.options.resources ?? {}).map((language) => ({
        value: language,
        label: language === "en" ? LOCALES_NAMES_MAP[language] : `${LOCALES_NAMES_MAP[language]} · AI`,
    }));

    return (
        <FieldPicker
            label={t(($) => $.translation)}
            value={currentLanguage}
            options={options}
            onChange={(language) => void i18n.changeLanguage(language)}
            compactTrigger={inSettings ? undefined : currentLanguage}
            revealDown
        />
    );
});

export default LanguageSwitcher;
