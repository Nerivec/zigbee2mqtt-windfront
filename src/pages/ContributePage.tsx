import { faExternalLink, faHeart } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { useTranslation } from "react-i18next";
import { CONTRIBUTE_TRANSLATION_URL, CONTRIBUTE_WINDFRONT_URL, CONTRIBUTE_Z2M_URL, CONTRIBUTE_ZH_URL, CONTRIBUTE_ZHC_URL } from "../consts.js";

const DONATE_ROWS = [
    <div key="Nerivec" className="flex min-w-0 flex-col items-center gap-3 rounded-field border border-base-content/10 bg-base-200/40 p-3">
        <a target="_blank" rel="noopener noreferrer" href="https://www.buymeacoffee.com/Nerivec" className="max-w-full">
            <img
                alt="Nerivec"
                src="https://img.buymeacoffee.com/button-api/?text=Thanks Nerivec&emoji=☕&slug=Nerivec&button_colour=FFDD00&font_colour=000000&font_family=Arial&outline_colour=000000&coffee_colour=ffffff"
                className="max-w-full"
            />
        </a>
        <a
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-secondary h-auto min-h-10 whitespace-normal py-2"
            href="https://github.com/sponsors/Nerivec"
        >
            <FontAwesomeIcon icon={faHeart} />
            Sponsor Nerivec on Github
        </a>
    </div>,
    <div key="koenkk" className="flex min-w-0 flex-col items-center gap-3 rounded-field border border-base-content/10 bg-base-200/40 p-3">
        <a target="_blank" rel="noopener noreferrer" href="https://www.buymeacoffee.com/koenkk" className="max-w-full">
            <img
                alt="koenkk"
                src="https://img.buymeacoffee.com/button-api/?text=Thanks Koenkk&emoji=☕&slug=koenkk&button_colour=FFDD00&font_colour=000000&font_family=Arial&outline_colour=000000&coffee_colour=ffffff"
                className="max-w-full"
            />
        </a>
        <a
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-secondary h-auto min-h-10 whitespace-normal py-2"
            href="https://github.com/sponsors/Koenkk"
        >
            <FontAwesomeIcon icon={faHeart} />
            Sponsor Koenkk on Github
        </a>
    </div>,
];

export default function ContributePage() {
    const { t } = useTranslation("contribute");

    return (
        <div className="@container mb-3 grid min-w-0 gap-3">
            <section className="grid gap-3 rounded-field border border-base-content/10 p-3">
                <p>{t(($) => $.donation_text)}</p>
                <div className="grid gap-3 @lg:grid-cols-2">{DONATE_ROWS}</div>
            </section>
            <section className="grid gap-3 rounded-field border border-base-content/10 p-3">
                <h2 className="border-s-2 border-primary/60 ps-2 text-base font-semibold">{t(($) => $.development)}</h2>
                <p>{t(($) => $.contributing)}</p>
                <div className="flex flex-wrap gap-x-4 gap-y-2">
                    <a className="link link-hover link-primary" target="_blank" rel="noopener noreferrer" href={CONTRIBUTE_WINDFRONT_URL}>
                        WindFront
                        <FontAwesomeIcon icon={faExternalLink} size="lg" className="ms-1" />
                    </a>
                    <a className="link link-hover link-primary" target="_blank" rel="noopener noreferrer" href={CONTRIBUTE_TRANSLATION_URL}>
                        {t(($) => $.translation)}
                        <FontAwesomeIcon icon={faExternalLink} size="lg" className="ms-1" />
                    </a>
                </div>
                <div className="flex flex-wrap gap-x-4 gap-y-2">
                    <a className="link link-hover link-primary" target="_blank" rel="noopener noreferrer" href={CONTRIBUTE_Z2M_URL}>
                        Zigbee2MQTT
                        <FontAwesomeIcon icon={faExternalLink} size="lg" className="ms-1" />
                    </a>
                    <a className="link link-hover link-primary" target="_blank" rel="noopener noreferrer" href={CONTRIBUTE_ZHC_URL}>
                        Zigbee Herdsman Converters
                        <FontAwesomeIcon icon={faExternalLink} size="lg" className="ms-1" />
                    </a>
                    <a className="link link-hover link-primary" target="_blank" rel="noopener noreferrer" href={CONTRIBUTE_ZH_URL}>
                        Zigbee Herdsman
                        <FontAwesomeIcon icon={faExternalLink} size="lg" className="ms-1" />
                    </a>
                </div>
            </section>
        </div>
    );
}
