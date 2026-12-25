import { beforeEach, describe, expect, it } from "vitest";
import { useAppStore } from "../src/store.js";
import type { Device } from "../src/types.js";
import { getLqi } from "../src/utils.js";

const SENSOR = { ieee_address: "0x01", friendly_name: "sensor" } as Device;
const PLUG = { ieee_address: "0x02", friendly_name: "plug" } as Device;
const LAST_HOP_LQI = { "0x01": 61, "0x02": 55 };

describe("getLqi", () => {
    it("returns the plain linkquality if the last hop is unknown", () => {
        expect(getLqi(SENSOR, { linkquality: 72 }, LAST_HOP_LQI, [SENSOR, PLUG])).toStrictEqual({ lqi: 72 });
        expect(getLqi(SENSOR, { linkquality: 72, last_hop: null }, LAST_HOP_LQI, [SENSOR, PLUG])).toStrictEqual({ lqi: 72 });
    });

    it("returns the own link if direct", () => {
        expect(getLqi(SENSOR, { linkquality: 72, last_hop: "0x01" }, LAST_HOP_LQI, [SENSOR, PLUG])).toStrictEqual({ lqi: 61, lqiKind: "direct" });
    });

    it("returns the link of the last hop if routed", () => {
        expect(getLqi(SENSOR, { linkquality: 72, last_hop: "0x02" }, LAST_HOP_LQI, [SENSOR, PLUG])).toStrictEqual({
            lqi: 55,
            lqiKind: "routed",
            lqiVia: "plug",
        });
    });

    it("falls back to linkquality and IEEE address", () => {
        expect(getLqi(SENSOR, { linkquality: 72, last_hop: "0x01" }, {}, [SENSOR, PLUG]).lqi).toStrictEqual(72);
        expect(getLqi(SENSOR, { linkquality: 72, last_hop: "0x02" }, LAST_HOP_LQI, [SENSOR]).lqiVia).toStrictEqual("0x02");
    });
});

describe("updateDeviceStates", () => {
    beforeEach(() => {
        useAppStore.getState().reset();
    });

    it("keeps the newest LQI per last hop", () => {
        const { updateDeviceStates } = useAppStore.getState();

        updateDeviceStates(0, [
            { topic: "plug", payload: { linkquality: 50, last_hop: "0x02", last_hop_linkquality: 50 } },
            { topic: "sensor", payload: { linkquality: 55, last_hop: "0x02", last_hop_linkquality: 55 } },
        ]);
        updateDeviceStates(0, [{ topic: "sensor", payload: { linkquality: 60, last_hop: null, last_hop_linkquality: null } }]);
        updateDeviceStates(0, [{ topic: "sensor", payload: { linkquality: 60, last_hop: "0x01", last_hop_linkquality: null } }]);

        expect(useAppStore.getState().lastHopLqi).toStrictEqual({ 0: { "0x02": 55 } });
    });

    it("keeps the last hop fields out of the activity feed", () => {
        const { updateDeviceStates } = useAppStore.getState();

        updateDeviceStates(0, [{ topic: "sensor", payload: { linkquality: 50, last_hop: null, last_hop_linkquality: null } }]);
        updateDeviceStates(0, [{ topic: "sensor", payload: { linkquality: 50, last_hop: "0x02", last_hop_linkquality: 55 } }]);

        expect(useAppStore.getState().recentActivityFeed).toStrictEqual([]);
    });
});
