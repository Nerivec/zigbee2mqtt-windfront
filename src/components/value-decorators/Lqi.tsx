import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { memo } from "react";
import { useTranslation } from "react-i18next";
import type { LqiInfo } from "../../utils.js";
import { getLinkQualityIcon } from "../features/index.js";
import DisplayValue from "./DisplayValue.js";

type LqiProps = {
    value: number | undefined;
    kind?: LqiInfo["lqiKind"];
    offline?: boolean;
};

const Lqi = memo(({ value, kind, offline }: LqiProps) => {
    const { t } = useTranslation("zigbee");
    const [icon, className] = getLinkQualityIcon(value);

    const content = (
        <>
            <FontAwesomeIcon icon={icon} className={offline ? undefined : className} /> <DisplayValue value={value} name="linkquality" />
            {kind && !offline && ` (${t(($) => $[`lqi_${kind}`])})`}
        </>
    );

    return offline ? <span className="text-base-content/50">{content}</span> : content;
});

export default Lqi;
