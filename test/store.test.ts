import { beforeEach, describe, expect, it } from "vitest";
import { useAppStore } from "../src/store.js";

describe("updateDeviceStates", () => {
    beforeEach(() => {
        useAppStore.getState().reset();
    });

    it("keeps the last hop out of the activity feed", () => {
        const { updateDeviceStates } = useAppStore.getState();

        updateDeviceStates(0, [{ topic: "sensor", payload: { linkquality: 50 } }]);
        updateDeviceStates(0, [{ topic: "sensor", payload: { linkquality: 50, last_hop: "0x02" } }]);

        expect(useAppStore.getState().recentActivityFeed).toStrictEqual([]);
    });
});
