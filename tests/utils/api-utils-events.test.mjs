import assert from "node:assert/strict";
import { after, test } from "node:test";
import { URL, fileURLToPath } from "node:url";
import { createServer } from "vite";

const SERVER = await createServer({
    root: fileURLToPath(new URL("../../", import.meta.url)),
    configFile: false,
    server: { middlewareMode: true, watch: null, hmr: false, ws: false },
    appType: "custom"
});
after(() => SERVER.close());
const { default: ApiUtils } = await SERVER.ssrLoadModule("/src/utils/api-utils.ts");
const { default: UiUtils } = await SERVER.ssrLoadModule("/src/utils/ui-utils.ts");
const EVENT = { id: "event", name: "Festival", start_date: "2026-12-20", end_date: "2026-12-20" };

test("event requests preserve date-only fields, use same-origin credentials and send partial edits", async () => {
    const calls = [];
    const api = new ApiUtils(async function send(path, options) {
        calls.push({ path, ...options });
        return globalThis.Response.json(options.method === "GET" ? [EVENT] : EVENT, {
            status: options.method === "POST" ? 201 : 200
        });
    });
    const { id, ...data } = EVENT;
    assert.deepEqual((await api.getEvents()).data, [EVENT]);
    assert.deepEqual((await api.createEvent(data)).data, EVENT);
    await api.updateEvent({ id, end_date: "2026-12-25" });
    assert.deepEqual(
        calls.map(({ path, method, credentials }) => ({ path, method, credentials })),
        [
            { path: "/cvz-events", method: "GET", credentials: "same-origin" },
            { path: "/cvz-events", method: "POST", credentials: "same-origin" },
            { path: "/cvz-events/event", method: "PATCH", credentials: "same-origin" }
        ]
    );
    assert.deepEqual(JSON.parse(calls[1].body), data);
    assert.deepEqual(JSON.parse(calls[2].body), { end_date: "2026-12-25" });
});

test("resource edits distinguish omitted associations, an event ID and explicit null", async () => {
    const bodies = [];
    const api = new ApiUtils(async function send(_path, { body }) {
        bodies.push(JSON.parse(body));
        return globalThis.Response.json({
            id: "resource",
            name: "Base",
            gifts: [],
            skills: [],
            skins: [],
            event_id: null,
            event: null
        });
    });
    for (const update of [api.updateCharacter.bind(api), api.updateSquadCat.bind(api)]) {
        await update({ id: "resource", name: "Renamed" });
        await update({ id: "resource", event_id: "event" });
        await update({ id: "resource", event_id: null });
    }
    assert.deepEqual(bodies, [
        { name: "Renamed" },
        { event_id: "event" },
        { event_id: null },
        { name: "Renamed" },
        { event_id: "event" },
        { event_id: null }
    ]);
});

test("event validation remains in the API and its field feedback reaches the web unchanged", async () => {
    const details = [{ field: "end_date", message: "Fecha final rechazada" }];
    const api = new ApiUtils(async function send(_path, { body }) {
        assert.equal(JSON.parse(body).end_date, "2026-12-01");
        return globalThis.Response.json({ code: "VALIDATION_FAILED", message: "Invalid", details }, { status: 400 });
    });
    const response = await api.createEvent({ name: "Festival", start_date: "2026-12-20", end_date: "2026-12-01" });
    assert.equal(response.success, false);
    assert.deepEqual(response.error.details, details);
    assert.equal(response.error.status, 400);
});

test("display names append event names without mutating the stored resource", () => {
    const character = { id: "town", name: "Base", gifts: [], event_id: EVENT.id, event: EVENT };
    const original = globalThis.structuredClone(character);
    assert.equal(UiUtils.formatEventName(character), "Base - Festival");
    assert.equal(UiUtils.formatEventName({ ...character, event_id: null, event: null }), "Base");
    assert.deepEqual(character, original);
});
