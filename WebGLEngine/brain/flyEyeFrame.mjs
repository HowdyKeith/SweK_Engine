// WebGLEngine/brain/flyEyeFrame.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/flyEyeFrame-selfcheck.mjs. Registered: brain/FLY_ENGINE_VIEW_WIP.md section 43 (committed at 18bca97ba, before this file existed).
//
// THE FLY-EYE FRAME, AS THE SERIES FOUND IT BEST (sections 19 to 42). One call builds what the measuring pages built by hand:
//   * the field's six scenes on one record buffer (brain/flyMovingField.buildMovingFields; `coarse` passes 35's second level of detail through);
//   * six face targets, the atlas (6S x S: 2v, one render pass for the six faces), the luminance batch (brain/flyLumaBatch);
//   * the cone gather (brain/flyPageGather) with a read-back ring for a pipelined loop, and HEARING ON BY DEFAULT (41.3: asking for completion makes the 1024-body pipelined frame 0.93 ms faster and four times
//     steadier, and costs a light frame nothing measurable). Pass `hear: false` on a SOFTWARE adapter: 41.1 found asking costs the CPU rasterizer 34 percent.
// submit(view) is 2v's A1 frame: one frameViews of six views into the atlas, the six copies and the batch in the gather's prelude, one queue call. collect(ticket) returns the gather's words; frame(view) is a lone
// frame. The default of brain/flyPageGather.mjs itself is unchanged (off), so every earlier measuring page measures what it registered.
// Pure: no node import (a page loads it from the engine's origin; a gate drives it with injected pieces).
"use strict";
import * as V from "./flyEngineView.mjs";
import { buildMovingFields } from "./flyMovingField.mjs";
import { createLumaBatch } from "./flyLumaBatch.mjs";
import { createPageGather } from "./flyPageGather.mjs";
import { frameViews as engineFrameViews } from "../render/gpuDriven.mjs";
import { faceViewProj as engineFaceViewProj } from "../render/liveCubeCapture.mjs";
import { channelYield } from "../gfx/hearSooner.mjs";

/** The defaults of the frame: the cube's face size, hearing, the read-back ring, the second level (none). */
export const FLY_EYE_DEFAULTS = Object.freeze({ size: 256, hear: true, ring: 2, coarse: null });
/** 2026-12-15 (45.3): the second level of detail to ask for -- `coarse: true`. Measured on the card's clock at 1024 bodies, it saves 84 percent of the bodies' cost (1.08 to 0.25 ms) at a picture change of
 *  0.009 (the largest cone-average change); subdiv 2 at 0.05 saves 89 percent at 0.012, and subdiv 3 is unsteady between launches. Below about 128 bodies a second level saves next to nothing (45.3's knee). */
export const FLY_EYE_SECOND_LEVEL = Object.freeze({ subdiv: 2, threshold: 0.03 });

/**
 * createFlyEyeFrame({ device, scene, axes, P, size, hear, coarse, ring, pieces }) -> { submit(view), collect(ticket), frame(view), hearing, asks(), n, destroy() }.
 * device: a gfx/device.js WebGPU device. scene: the field (flyEngineView.makeScene); its rows are fixed, its bodies move with each view's scene. axes: the ommatidial axes (Float64Array, 3 per axis). P: the first pose.
 * view: { eye, P, scene? }. coarse: null (one level), true (FLY_EYE_SECOND_LEVEL, 45.3's measured choice), or { subdiv, threshold } of your own. `pieces` replaces the engine's builders (a gate's scripted parts); a page
 * never passes it.
 */
export async function createFlyEyeFrame({ device, scene, axes, P, size = FLY_EYE_DEFAULTS.size, hear = FLY_EYE_DEFAULTS.hear, coarse = FLY_EYE_DEFAULTS.coarse, ring = FLY_EYE_DEFAULTS.ring, pieces = {} } = {}) {
    if (!device || !device.gpu) throw new Error("createFlyEyeFrame: device -- a gfx/device.js WebGPU device");
    if (!scene || !Array.isArray(scene.balls)) throw new Error("createFlyEyeFrame: scene -- the field (flyEngineView.makeScene)");
    if (typeof hear !== "boolean") throw new Error("createFlyEyeFrame: hear " + hear + " -- true (the default) or false");
    if (!Number.isInteger(ring) || ring < 2) throw new Error("createFlyEyeFrame: ring " + ring + " -- a whole number, at least 2 (one frame in flight needs two read-back slots)");
    if (!Number.isInteger(size) || size < 8) throw new Error("createFlyEyeFrame: size " + size + " -- a whole number, at least 8");
    if (!(coarse === null || coarse === true || (typeof coarse === "object" && !Array.isArray(coarse)))) throw new Error("createFlyEyeFrame: coarse " + coarse + " -- null (one level), true (FLY_EYE_SECOND_LEVEL) or { subdiv, threshold }");
    if (coarse === true) coarse = FLY_EYE_SECOND_LEVEL;
    const K = { buildMovingFields, createLumaBatch, createPageGather, frameViews: engineFrameViews, faceViewProj: engineFaceViewProj, channelYield, ...pieces };
    const near = V.FIELD.near, far = V.FIELD.far, bg = [V.FIELD.sky[0] / 255, V.FIELD.sky[1] / 255, V.FIELD.sky[2] / 255, 1];
    const made = [];
    const keep = (x) => { made.push(x); return x; };
    try {
        const fields = keep(K.buildMovingFields(device, scene, 6, { coarse }));
        const targets = [0, 1, 2, 3, 4, 5].map(() => keep(device.texture({ render: true, width: size, height: size })));
        const atlas = keep(device.texture({ render: true, width: 6 * size, height: size }));
        const batch = keep(await K.createLumaBatch({ gpu: device.gpu, targets, size }));
        const yieldTask = hear ? K.channelYield() : null;
        if (yieldTask) made.push({ destroy: () => yieldTask.close && yieldTask.close() });
        const gather = keep(await K.createPageGather({ gpu: device.gpu, lumaBuffer: batch.buffer, size, axes, P, ring, hear: yieldTask ? { yieldTask } : null }));
        const copies = (enc) => { for (let f = 0; f < 6; f++) enc.copyTextureToTexture({ texture: atlas.gpu, origin: { x: f * size, y: 0, z: 0 } }, { texture: targets[f].gpu }, [size, size, 1]); };
        const submit = (view) => {
            if (!view || !view.eye || !view.P) throw new Error("flyEyeFrame.submit: a view { eye, P, scene? }");
            if (view.scene) fields.setScene(view.scene);
            const list = [];
            K.frameViews(device, [0, 1, 2, 3, 4, 5].map((f) => ({ scene: fields.scenes[f], viewProj: K.faceViewProj(view.eye, f, { near, far }), eye: view.eye, viewport: [f * size, 0, size, size] })), { target: atlas, clear: bg, defer: list });
            gather.setPose(view.P);
            return gather.submit({ prelude: (enc) => { copies(enc); batch.encode(enc); }, before: list });
        };
        let gone = false;
        return {
            hearing: hear, n: gather.n, size,
            submit: (view) => { if (gone) throw new Error("flyEyeFrame: destroyed"); return submit(view); },
            collect: (ticket) => gather.collect(ticket),
            async frame(view) { return gather.collect(await submit(view)); },
            asks: () => (typeof gather.asks === "function" ? gather.asks() : 0),
            destroy() { if (gone) return; gone = true; for (const x of made.reverse()) { try { x.destroy(); } catch (e) { /* the device is going away */ } } },
        };
    } catch (e) { for (const x of made.reverse()) { try { x.destroy(); } catch (er) { /* best effort */ } } throw e; }
}
