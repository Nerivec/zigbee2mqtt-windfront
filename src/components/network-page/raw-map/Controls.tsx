import {
    faArrowRightLong,
    faArrowsLeftRightToLine,
    faArrowsUpToLine,
    faDownload,
    faExpand,
    faIcons,
    faMagnet,
    faMinusSquare,
    faPlusSquare,
    faRotateRight,
} from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import saveAs from "file-saver";
import { type Dispatch, memo, type RefObject, type SetStateAction, useCallback, useMemo } from "react";
import { useTranslation } from "react-i18next";
import type { GraphCanvasRef, GraphNode, LabelVisibilityType, LayoutTypes } from "reagraph";
import Button from "../../Button.js";
import FieldPicker from "../../pickers/FieldPicker.js";
import { EDGE_RELATIONSHIP_FILL_COLORS, ZigbeeRelationship } from "../index.js";
import type { NetworkMapConfig } from "../RawNetworkMap.js";
import SliderField from "./SliderField.js";

type ControlsProps = {
    graphRef: RefObject<GraphCanvasRef | null>;
    config: NetworkMapConfig;
    setConfig: Dispatch<SetStateAction<NetworkMapConfig>>;
    nodes: GraphNode[];
    showParents: boolean;
    setShowParents: (value: boolean) => void;
    showChildren: boolean;
    setShowChildren: (value: boolean) => void;
    showSiblings: boolean;
    setShowSiblings: (value: boolean) => void;
};

const layoutOptions = ["forceDirected2d", "forceDirected3d", "radialOut2d", "radialOut3d", "concentric2d", "concentric3d", "circular2d"].map(
    (value) => ({ value, label: value }),
);
const labelOptions = ["all", "auto", "none", "nodes", "edges"].map((value) => ({ value, label: value }));

const Controls = memo(
    ({
        graphRef,
        config,
        setConfig,
        nodes,
        showParents,
        setShowParents,
        showChildren,
        setShowChildren,
        showSiblings,
        setShowSiblings,
    }: ControlsProps) => {
        const { t } = useTranslation(["network", "common"]);

        const nodeOptions = useMemo(() => {
            const mapping: [string, string][] = nodes.map((node) => [
                node.id,
                node.data.type !== "Coordinator" ? `${node.data.type[0]} - ${node.label}` : node.label!,
            ]);

            mapping.sort(([, a], [, b]) => a.localeCompare(b));

            return mapping.map(([value, label]) => ({ value, label }));
        }, [nodes]);

        const downloadAsImage = useCallback(() => {
            if (graphRef.current) {
                saveAs(graphRef.current.exportCanvas(), `network-map-${Date.now()}.png`);
            }
        }, [graphRef]);

        const findNode = useCallback(
            (value: string) => {
                if (value) {
                    const target = [value];

                    graphRef.current?.centerGraph(target);
                    graphRef.current?.fitNodesInView(target);
                }
            },
            [graphRef],
        );

        return (
            <>
                <div className="absolute inset-x-0 top-0 z-9 @container flex flex-wrap items-end gap-x-4 gap-y-1 border-b border-base-content/10 bg-base-200/85 px-3 py-2 backdrop-blur-sm">
                    <div className="flex flex-wrap gap-1 pb-1">
                        <Button
                            title={t(($) => $.download_image)}
                            className="btn btn-square btn-neutral btn-sm tooltip-bottom tooltip-start"
                            onClick={downloadAsImage}
                        >
                            <FontAwesomeIcon icon={faDownload} />
                        </Button>
                        <Button
                            title={t(($) => $.reset_controls)}
                            className="btn btn-square btn-neutral btn-sm tooltip-bottom tooltip-start"
                            onClick={() => {
                                graphRef.current?.resetControls();
                            }}
                        >
                            <FontAwesomeIcon icon={faRotateRight} />
                        </Button>
                        <Button
                            title={t(($) => $.fit_view)}
                            className="btn btn-square btn-neutral btn-sm tooltip-bottom tooltip-start"
                            onClick={() => {
                                graphRef.current?.centerGraph();
                                graphRef.current?.fitNodesInView();
                            }}
                        >
                            <FontAwesomeIcon icon={faExpand} />
                        </Button>
                        <Button
                            title={t(($) => $.zoom_in)}
                            className="btn btn-square btn-neutral btn-sm tooltip-bottom tooltip-start"
                            onClick={() => {
                                graphRef.current?.zoomIn();
                            }}
                        >
                            <FontAwesomeIcon icon={faPlusSquare} />
                        </Button>
                        <Button
                            title={t(($) => $.zoom_out)}
                            className="btn btn-square btn-neutral btn-sm tooltip-bottom tooltip-start"
                            onClick={() => {
                                graphRef.current?.zoomOut();
                            }}
                        >
                            <FontAwesomeIcon icon={faMinusSquare} />
                        </Button>
                        <Button<boolean>
                            className={`btn btn-square btn-neutral btn-sm tooltip-bottom tooltip-start ${showParents ? "" : "btn-outline"}`}
                            item={!showParents}
                            onClick={setShowParents}
                            title={t(($) => $.parent)}
                        >
                            <FontAwesomeIcon
                                icon={faArrowRightLong}
                                style={{ color: EDGE_RELATIONSHIP_FILL_COLORS[ZigbeeRelationship.NeighborIsParent] }}
                            />
                        </Button>
                        <Button<boolean>
                            className={`btn btn-square btn-neutral btn-sm tooltip-bottom tooltip-start ${showChildren ? "" : "btn-outline"}`}
                            item={!showChildren}
                            onClick={setShowChildren}
                            title={t(($) => $.child)}
                        >
                            <FontAwesomeIcon
                                icon={faArrowRightLong}
                                style={{ color: EDGE_RELATIONSHIP_FILL_COLORS[ZigbeeRelationship.NeighborIsAChild] }}
                            />
                        </Button>
                        <Button<boolean>
                            className={`btn btn-square btn-neutral btn-sm tooltip-bottom tooltip-start ${showSiblings ? "" : "btn-outline"}`}
                            item={!showSiblings}
                            onClick={setShowSiblings}
                            title={t(($) => $.sibling)}
                        >
                            <FontAwesomeIcon
                                icon={faArrowRightLong}
                                style={{ color: EDGE_RELATIONSHIP_FILL_COLORS[ZigbeeRelationship.NeighborIsASibling] }}
                            />
                        </Button>
                        <Button<boolean>
                            className={`btn btn-square btn-primary btn-sm tooltip-bottom tooltip-start ${config.showIcons ? "" : "btn-soft"}`}
                            item={!config.showIcons}
                            onClick={(value) => setConfig((prev) => ({ ...prev, showIcons: value }))}
                            title={t(($) => $.icons)}
                        >
                            <FontAwesomeIcon icon={faIcons} />
                        </Button>
                    </div>
                    <div className="grid min-w-0 flex-[1_1_28rem] grid-cols-2 gap-x-2 @sm:grid-cols-3 [&>fieldset:first-child]:col-span-full @sm:[&>fieldset:first-child]:col-span-1">
                        <FieldPicker label={t(($) => $.find_node)} placeholder={t(($) => $.find_node)} options={nodeOptions} onChange={findNode} />
                        <FieldPicker
                            label={t(($) => $.layout_type)}
                            value={config.layoutType}
                            options={layoutOptions}
                            onChange={(value) => setConfig((prev) => ({ ...prev, layoutType: value as LayoutTypes }))}
                        />
                        <FieldPicker
                            label={t(($) => $.label_type)}
                            value={config.labelType}
                            options={labelOptions}
                            onChange={(value) => setConfig((prev) => ({ ...prev, labelType: value as LabelVisibilityType }))}
                        />
                    </div>
                </div>
                <div className="absolute z-9 bottom-0 left-0 p-1 flex flex-row flex-wrap gap-1 items-end">
                    <SliderField
                        name="node_strength"
                        label={t(($) => $.node_strength)}
                        icon={faMagnet}
                        onSubmit={(value, valid) => valid && typeof value === "number" && setConfig((prev) => ({ ...prev, nodeStrength: value }))}
                        min={-1000}
                        max={-100}
                        step={10}
                        defaultValue={config.nodeStrength}
                    />
                    <SliderField
                        name="link_distance"
                        label={t(($) => $.link_distance)}
                        icon={faArrowsLeftRightToLine}
                        onSubmit={(value, valid) => valid && typeof value === "number" && setConfig((prev) => ({ ...prev, linkDistance: value }))}
                        min={10}
                        max={200}
                        step={5}
                        defaultValue={config.linkDistance}
                    />
                </div>
                <div className="absolute z-9 bottom-0 right-0 p-1 flex flex-row flex-wrap gap-1 items-end justify-end">
                    <Button
                        title={t(($) => $.scroll_to_top, { ns: "common" })}
                        className="btn btn-primary btn-square ml-auto tooltip-left"
                        onClick={() => {
                            window.scrollTo(0, 0);
                        }}
                    >
                        <FontAwesomeIcon icon={faArrowsUpToLine} />
                    </Button>
                </div>
            </>
        );
    },
);

export default Controls;
