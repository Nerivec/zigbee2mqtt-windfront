import { unzipSync } from "fflate";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Device } from "../src/types.js";
import { downloadAsZip, getLqi } from "../src/utils.js";

const saveAs = vi.hoisted(() => vi.fn<(blob: Blob, filename: string) => void>());

vi.mock("file-saver", () => ({ saveAs }));

describe("downloadAsZip", () => {
    beforeEach(() => {
        saveAs.mockClear();
    });

    it("saves a zip holding the data as pretty-printed JSON", async () => {
        const data = { answer: 42, nested: { list: [1, 2, 3] } };

        await downloadAsZip(data, "state.json");

        expect(saveAs).toHaveBeenCalledTimes(1);

        const [blob, filename] = saveAs.mock.calls[0];

        expect(filename).toStrictEqual("state.json.zip");
        expect(blob.type).toStrictEqual("application/zip");

        const entries = unzipSync(new Uint8Array(await blob.arrayBuffer()));

        expect(Object.keys(entries)).toStrictEqual(["state.json"]);
        expect(new TextDecoder().decode(entries["state.json"])).toStrictEqual(JSON.stringify(data, null, 4));
    });

    it("compresses the archive instead of storing it", async () => {
        // highly repetitive payload: a stored archive would come out larger than the JSON itself
        const data = { padding: "x".repeat(4096) };

        await downloadAsZip(data, "big.json");

        const [blob] = saveAs.mock.calls[0];

        expect(blob.size).toBeLessThan(JSON.stringify(data, null, 4).length);
    });
});

describe("getLqi", () => {
    const SENSOR = { ieee_address: "0x01", friendly_name: "sensor" } as Device;
    const PLUG = { ieee_address: "0x02", friendly_name: "plug" } as Device;

    it("returns nothing if the last hop is unknown", () => {
        expect(getLqi(SENSOR, { linkquality: 72 }, [SENSOR, PLUG])).toStrictEqual({});
    });

    it("is direct if the device is its own last hop", () => {
        expect(getLqi(SENSOR, { linkquality: 72, last_hop: "0x01" }, [SENSOR, PLUG])).toStrictEqual({ lqiKind: "direct" });
    });

    it("is routed via the last hop", () => {
        expect(getLqi(SENSOR, { linkquality: 72, last_hop: "0x02" }, [SENSOR, PLUG])).toStrictEqual({ lqiKind: "routed", lqiVia: "plug" });
    });
});
