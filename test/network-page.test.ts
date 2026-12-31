import { describe, expect, it } from "vitest";
import type { Zigbee2MQTTNetworkMap } from "zigbee2mqtt";
import { resolveUplink } from "../src/components/network-page/index.js";

const COORDINATOR = "0x00124b0000000000";
const ROUTER = "0x00124b0000000001";
const HOP = "0x00124b0000000002";
const OTHER = "0x00124b0000000003";

const makeLink = (source: string, target: string, routes: { destinationAddress: number; status: string }[]) => ({
    source: { ieeeAddr: source },
    target: { ieeeAddr: target },
    routes,
});

const MAP = {
    nodes: [
        { ieeeAddr: ROUTER, type: "Router" },
        { ieeeAddr: COORDINATOR, type: "Coordinator" },
        { ieeeAddr: OTHER, type: "Router" },
    ],
    links: [
        // another router's route to the coordinator, then unusable entries of the router itself
        makeLink(ROUTER, HOP, [{ destinationAddress: 0, status: "ACTIVE" }]),
        makeLink(COORDINATOR, ROUTER, [{ destinationAddress: 0, status: "INACTIVE" }]),
        makeLink(OTHER, ROUTER, [{ destinationAddress: 1234, status: "ACTIVE" }]),
        makeLink(HOP, ROUTER, [{ destinationAddress: 0, status: "ACTIVE" }]),
    ],
} as Zigbee2MQTTNetworkMap;

describe("resolveUplink", () => {
    it("goes to the coordinator when the router is its own last hop", () => {
        expect(resolveUplink(MAP, ROUTER, ROUTER)).toStrictEqual(COORDINATOR);
    });

    it("prefers the last hop over the routing table", () => {
        expect(resolveUplink(MAP, ROUTER, OTHER)).toStrictEqual(OTHER);
    });

    it("uses the active route to the coordinator when the last hop is unknown", () => {
        expect(resolveUplink(MAP, ROUTER, null)).toStrictEqual(HOP);
    });

    it("is undefined without last hop and route", () => {
        expect(resolveUplink(MAP, OTHER, undefined)).toBeUndefined();
    });

    it("is undefined when the last hop is not on the map", () => {
        expect(resolveUplink(MAP, ROUTER, "0x00124b0000000004")).toBeUndefined();
    });
});
