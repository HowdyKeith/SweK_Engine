// WebGLEngine/brain/flyDayStealthPage.mjs -- UNNUMBERED. The page's half of A Day in the Life, stage 5 (brain/FLY_DAY_DEMO_WIP.md section 13): what fly-day.html's stealth toggle runs and what the gate's page
// part runs, the same code. No node import.
//   * THE STRIPED FIELD (buildStripedFields): flyMovingField.buildMovingFields with a fourth fleet, the band mesh (brain/flyDayStealth.bandMesh) on litSphere's "quat" pipeline. Every row that is not
//     striped is flyEngineView.sceneRecords' own (the same records, fleets and emissive); a striped ball's extra is its quaternion, read by the cull every frame. It reaches the eye frame through
//     createFlyEyeFrame's `pieces.buildMovingFields` (13.2). flyEyeFrame, flyMovingField, gpuDriven and litSphere are not edited.
//   * THE ACT (stealthActOnCard): stage 1's threat act (brain/flyDayPage.threatActOnCard) with an arm a flight. PLAIN builds its frame exactly as stage 1's act does (the engine's own field, no pieces);
//     STATIC and MOVING build theirs with the striped field and give brain/flyDay.runThreat the arm's sceneOf. The frame is built once an arm, with stage 1's warm-up (8 frames of section 47's LOOM,
//     in the arm's scenes). Each flight keeps 13.2's record: its N_act series, spikes, first-spike and takeoff frames and every frame's eye; for the stored flights (STATIC's and MOVING's LOOMs) the cell
//     values as float32 base64 at every 10th frame from the end of the lead and at the takeoff frame, with the eye at each. keepValues (the gate's) keeps every frame's values as threatActOnCard's
//     does; with it the gate holds the PLAIN arm equal to threatActOnCard on try-out flights.
"use strict";
import * as V from "./flyEngineView.mjs";
import * as F from "./flyEyeView.mjs";
import * as B from "./flyEyeToFrame.mjs";
import * as C from "./flyChain.mjs";
import * as D from "./flyDay.mjs";
import * as S from "./flyDayShow.mjs";
import * as St from "./flyDayStealth.mjs";
import { createFastModel } from "./flyModelFast.mjs";
import { createFlyEyeFrame } from "./flyEyeFrame.mjs";
import { sphereMesh, litPipelineDesc, litBind } from "../render/litSphere.mjs";
import { LAYOUTS, makeGpuDrivenScene, EXTRA_FLOATS } from "../render/gpuDriven.mjs";

/** The striped field's fleets, in order: flyEngineView.sceneRecords' three, then the band mesh. */
export const FLEET = Object.freeze({ ground: 0, ball: 1, marker: 2, striped: 3 });

/** A scene's rows for the striped field: sceneRecords' records, fleets and extras, with each striped ball's fleet the band mesh's and its extra its quaternion. Pure. */
export function stripedRecords(scene) {
    const base = V.sceneRecords(scene), ground = scene.ground ? V.FIELD.tiles * V.FIELD.tiles : 0, fleetOf = base.fleetOf.slice(), extras = base.extras.slice();
    scene.balls.forEach((b, i) => {
        if (b.kind !== "striped") return;
        if (!(b.q && b.q.length === 4 && [0, 1, 2, 3].every((j) => Number.isFinite(b.q[j])))) throw new Error("flyDayStealthPage.stripedRecords: a striped ball carries its quaternion q");
        fleetOf[ground + i] = FLEET.striped; extras.set([b.q[0], b.q[1], b.q[2], b.q[3]], (ground + i) * EXTRA_FLOATS);
    });
    return { records: base.records, fleetOf, extras, count: base.count };
}
const kindsOf = (scene) => (scene.ground ? "g:" : "-:") + scene.balls.map((b) => b.kind).join(",");

/** createFlyEyeFrame's pieces.buildMovingFields with the band mesh: { scenes, count, setScene(next), recordsNow(), extrasNow(), destroy() }. One level only (coarse is refused). */
export function buildStripedFields(device, scene, count, { coarse = null } = {}) {
    if (!Number.isInteger(count) || count < 1) throw new Error("flyDayStealthPage.buildStripedFields: count " + count + " -- a whole number, at least 1");
    if (coarse !== null) throw new Error("flyDayStealthPage.buildStripedFields: coarse -- the striped field has one level (13.2)");
    const first = stripedRecords(scene);
    if (!first.count) throw new Error("flyDayStealthPage.buildStripedFields: a scene with no ground and no body has nothing to draw");
    let now = first.records.slice(), ex = first.extras.slice(), shape = kindsOf(scene);
    const buffer = device.buffer({ data: now, usage: ["storage"] });
    const source = { count: first.count, buffer, cpu: () => now }, headings = { cpu: () => ex };
    const mk = (name, mesh, extra) => ({ name, lods: [{ name: "only", mesh }], layout: LAYOUTS.lit, pipeline: litPipelineDesc(extra ? { extra } : { tints: [] }), bind: litBind(V.FIELD.lamp) });
    const body = (c) => sphereMesh(V.FIELD.ballSubdiv, [c[0] / 255, c[1] / 255, c[2] / 255, 1]);
    const fleets = [mk("ground", V.tileMesh()), mk("ball", body(V.FIELD.ball)), mk("marker", body(V.FIELD.marker)), mk("striped", St.bandMesh(), "quat")];
    const scenes = Array.from({ length: count }, () => makeGpuDrivenScene(device, { fleets, fleetOf: first.fleetOf, thresholds: [], records: source, headings }));
    return {
        scenes, count: first.count,
        setScene(next) {
            if (!next || !Array.isArray(next.balls) || kindsOf(next) !== shape) throw new Error("flyDayStealthPage.setScene: the next scene's rows are not this field's (" + (next && next.balls ? kindsOf(next) : "none") + " against " + shape + ")");
            const r = stripedRecords(next); now = r.records; ex = r.extras; buffer.write(now);
        },
        recordsNow: () => now, extrasNow: () => ex,
        destroy() { for (const sc of scenes) { try { sc.destroy(); } catch (e) { /* the device is going away */ } } try { buffer.destroy(); } catch (e) { /* already gone */ } },
    };
}

/** The registered flights (13.2), in the card's order. */
export const registeredFlights = () => St.flightsOf(false);

/** The arm's first scene and warm-up scene for frame i of a path's centres (PLAIN: worldScene; the striped arms: the arm's sceneOf with the starting pose). */
function sceneFor(arm, c, i, P0) { const so = St.sceneOfArm(arm); return so ? so(c, i, P0) : D.worldScene(c); }

export async function stealthActOnCard({ device, units, size = C.CHAIN_REGISTERED.size, hear = true, canvases = null, flights = registeredFlights(), warmup = C.CHAIN_REGISTERED.warmup, onRun = null, now = () => performance.now(), pace = null, keepFrames = true, keepValues = false }) {
    if (!Array.isArray(flights) || !flights.length) throw new Error("stealthActOnCard: flights -- [{ arm, kind, seed }], at least one");
    for (const f of flights) if (!St.STEALTH.arms.includes(f.arm)) throw new Error(`stealthActOnCard: arm ${f.arm} -- plain, static or moving`);
    const eye = F.makeEye(), P0 = V.makePose(), map = B.makeFrameMap(eye, "mosaic"), lead = St.STEALTH.lead;
    const warmPath = D.threatPath(D.threatSpec("loom", null)), first = warmPath.centres[0];
    const g = canvases ? { w: canvases.world.getContext("2d"), e: canvases.eye.getContext("2d"), gf: canvases.gf.getContext("2d") } : null;
    const out = [], frameMs = [];
    let frame = null, frameArm = null, n = null, hearing = null;
    try {
        for (const { arm, kind, seed } of flights) {
            if (arm !== frameArm) {
                // one frame an arm: PLAIN as stage 1's act builds it; the striped arms with the band mesh. Then stage 1's warm-up, in the arm's scenes, before any clock is read.
                if (frame) { try { frame.destroy(); } catch (e) { /* the device is going away */ } frame = null; }
                const pieces = arm === "plain" ? {} : { buildMovingFields: buildStripedFields };
                frame = await createFlyEyeFrame({ device, scene: sceneFor(arm, first, 0, P0), axes: Float64Array.from(eye.dirs), P: P0, size, hear, ring: C.CHAIN_REGISTERED.ring, pieces });
                frameArm = arm; n = frame.n; hearing = frame.hearing;
                for (let i = 0; i < warmup; i++) await frame.frame({ eye: P0.eye, P: P0, scene: sceneFor(arm, warmPath.centres[i % warmPath.centres.length], i, P0) });
            }
            const spec = D.threatSpec(kind, seed), path = D.threatPath(spec, P0, lead), trail = [], stores = keepFrames && St.storesFrames({ arm, kind }), stored = [], vals = [];
            const live = { V: [], nAct: [], spikes: [], frames: path.rows.length }, sceneOf = St.sceneOfArm(arm), fr = frame;
            const run = await D.runThreat({
                spec, takeoff: true, lead, map, model: createFastModel({ w: B.FRAME.w, h: B.FRAME.h, units }), nUnits: units.length, now, ...(sceneOf ? { sceneOf } : {}),
                values: async (view) => C.cellValues(await fr.frame(view), fr.n),
                onFrame: async (rec, st) => {
                    trail.push(rec.eye); live.V.push(rec.V); live.nAct.push(rec.nAct); if (keepValues) vals.push(Array.from(st.values));
                    if (rec.spikes > live.spikes.length) live.spikes.push(rec.k * D.DAY_THREAT.step);
                    if (stores && St.storedAt(rec.k, path.leadFrames, st.takeoffFrame)) stored.push({ k: rec.k, eye: rec.eye.slice(), values: St.f32ToB64(st.values) });
                    const t0 = now();
                    if (g) {
                        S.draw3d(g.w, { origin: path.P0.eye, centres: path.centres.map((c, i) => (path.rows[i].lead === "sky" ? null : c)), k: rec.k, trail, takeoffFrame: st.takeoffFrame, kind, r: D.DAY_THREAT.r });
                        g.w.fillStyle = arm === "plain" ? "#dbe6f5" : "#ffd166"; g.w.font = "12px ui-monospace,monospace";
                        g.w.fillText(arm === "plain" ? "PLAIN (stage 1)" : arm === "static" ? "STATIC STRIPES" : "MOVING STRIPES", 8, 32);
                        S.drawEye(g.e, eye, st.values, st.img); S.drawGf(g.gf, live);
                    }
                    rec.ms.draw = now() - t0; rec.ms.whole = rec.ms.frame + rec.ms.draw; frameMs.push(rec.ms.whole);
                    if (pace) await pace(rec);   // a page's slow motion, after the clock is read
                },
            });
            const res = { arm, kind, seed, lead, leadFrames: run.leadFrames, spec: { ...spec }, frames: run.frames, spikes: run.spikes, nAct: run.nAct, takeoffFrame: run.takeoffFrame, firstSpikeFrame: run.firstSpikeFrame,
                d1: D.d1Of(run), theta: run.records.map((x) => x.theta), eyes: run.records.map((x) => x.eye), ms: run.records.map((x) => x.ms), ...(stores ? { stored } : {}), ...(keepValues ? { values: vals } : {}) };
            out.push(res);
            if (onRun) await onRun(res);
        }
        return { n, size, hearing, flights: out, frameMs };
    } finally { if (frame) { try { frame.destroy(); } catch (e) { /* the device is going away */ } } }
}
