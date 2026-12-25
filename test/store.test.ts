import { beforeEach, describe, expect, it } from "vitest";
import { useAppStore } from "../src/store.js";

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
