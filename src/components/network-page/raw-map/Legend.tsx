import { faArrowRightLong, faCircle } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { memo } from "react";
import { useTranslation } from "react-i18next";
import { EDGE_RELATIONSHIP_FILL_COLORS, NODE_TYPE_FILL_COLORS, ZigbeeRelationship } from "../index.js";

const Legend = memo(() => {
    const { t } = useTranslation("network");

    return (
        <details className="collapse collapse-arrow rounded-b-none border-b border-base-content/10 bg-base-200/50">
            <summary className="collapse-title cursor-pointer font-semibold after:text-primary hover:bg-primary/5 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary">
                {t(($) => $.legend)}
            </summary>
            <div className="collapse-content @container pt-2 text-sm">
                <div className="mb-3 grid grid-cols-1 gap-3 @xs:grid-cols-2">
                    <div>
                        <p className="mb-1 font-semibold">{t(($) => $.nodes)}</p>
                        <ul className="space-y-1">
                            <li className="flex items-baseline gap-2">
                                <FontAwesomeIcon icon={faCircle} style={{ color: NODE_TYPE_FILL_COLORS.Coordinator }} /> Coordinator
                            </li>
                            <li className="flex items-baseline gap-2">
                                <FontAwesomeIcon icon={faCircle} style={{ color: NODE_TYPE_FILL_COLORS.Router }} /> Router
                            </li>
                            <li className="flex items-baseline gap-2">
                                <FontAwesomeIcon icon={faCircle} style={{ color: NODE_TYPE_FILL_COLORS.EndDevice }} /> EndDevice
                            </li>
                        </ul>
                    </div>
                    <div>
                        <p className="mb-1 font-semibold">{t(($) => $.edges)}</p>
                        <ul className="space-y-1">
                            <li className="flex items-baseline gap-2">
                                <FontAwesomeIcon
                                    icon={faArrowRightLong}
                                    style={{ color: EDGE_RELATIONSHIP_FILL_COLORS[ZigbeeRelationship.NeighborIsParent] }}
                                />{" "}
                                {t(($) => $.parent)}
                            </li>
                            <li className="flex items-baseline gap-2">
                                <FontAwesomeIcon
                                    icon={faArrowRightLong}
                                    style={{ color: EDGE_RELATIONSHIP_FILL_COLORS[ZigbeeRelationship.NeighborIsAChild] }}
                                />{" "}
                                {t(($) => $.child)}
                            </li>
                            <li className="flex items-baseline gap-2">
                                <FontAwesomeIcon
                                    icon={faArrowRightLong}
                                    style={{ color: EDGE_RELATIONSHIP_FILL_COLORS[ZigbeeRelationship.NeighborIsASibling] }}
                                />{" "}
                                {t(($) => $.sibling)}
                            </li>
                        </ul>
                    </div>
                </div>
                <ul className="grid list-disc gap-x-6 gap-y-1 border-t border-base-content/10 pt-3 ps-4 text-base-content/75 @2xl:grid-cols-2">
                    <li>{t(($) => $.legend_node_siblings)}</li>
                    <li>{t(($) => $.legend_node_size)}</li>
                    <li>{t(($) => $.legend_node_select)}</li>
                    <li>{t(($) => $.legend_node_fold)}</li>
                    <li>{t(($) => $.legend_edge_toggle)}</li>
                </ul>
            </div>
        </details>
    );
});

export default Legend;
