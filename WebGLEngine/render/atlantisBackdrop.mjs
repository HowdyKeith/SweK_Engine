// WebGLEngine/render/atlantisBackdrop.mjs -- Atlantis as the bomber page's scenery
//
// atlantis-host.html (noniv/atlantis, MIT; tools/ship/atlantisPatch.mjs) is drawn by WebGPU in a frame behind the
// bomber page's WebGL canvas. With "Atlantis" chosen as scenery, the MAIN view clears transparent, its fields (the
// ground, the grid and the pylons) and its sky and fog are taken away for that one draw, and the city's camera is
// the main camera. The small windows are drawn after it with the fields put back, because they look from other
// places than the main camera and the city behind them could only be the main camera's.
//
// The bomber's world is Z-UP (x east, y north, z up, metres); the city's is Y-UP (y up, yaw 0 looking along -z,
// ui/seaFrame.mjs's convention). cityFromZUp is the rotation between them, x' = x, y' = z, z' = -y, so north in
// the bomber's world is -z in the city's, and the arena's origin is the city's centre, at one metre to the metre.
//
// WHAT IS NOT CLAIMED: that the city has been seen behind the bomber. This sandbox's software WebGPU loses its
// device while the city is built (as the Abyssal Garden's does); the gate checks the mapping, the switching and the
// camera handed over, not the picture. The bomber's subs and planes are drawn in front of all of the city (no depth).
"use strict";
import { seaCameraFromView } from "../ui/seaFrame.mjs";

export const ATLANTIS = "atlantis";
export const FIELDS = "fields";
export const ATLANTIS_LABEL = "Atlantis (WebGPU)";
export const ATLANTIS_HOST = "/atlantis-host.html?host";
export const ATLANTIS_API = "atlantisApi";

/** A Z-up point or direction as the city's Y-up one. */
export const cityFromZUp = (v) => [v[0], v[2], -v[1]];

/** The city's camera for a Z-up camera at `pos` looking at `look`, with a vertical field of view in degrees. */
export function atlantisCamera(pos, look, fovYDeg) {
    const d = [look[0] - pos[0], look[1] - pos[1], look[2] - pos[2]];
    return seaCameraFromView(cityFromZUp(pos), cityFromZUp(d), fovYDeg, 1, [0, 0, 0]);
}

/**
 * The scenery switch for a page: { set(kind), kind(), state(), beforeMain(camera), afterMain() }.
 *   fieldsObjects  the objects that ARE the fields scenery (hidden for the main draw while Atlantis is on)
 *   makeFrame()    makes the frame element (put behind the canvas by the page); called once, on the first switch on
 * beforeMain(camera) and afterMain() bracket the main draw; between them the scene draws as the city's foreground.
 */
export function atlantisScenery({ THREE, scene, renderer, fieldsObjects, makeFrame }) {
    let kind = FIELDS, frame = null, saved = null;
    const api = () => { try { return frame && frame.contentWindow && frame.contentWindow[ATLANTIS_API] || null; } catch { return null; } };
    return {
        set(k) {
            kind = k === ATLANTIS ? ATLANTIS : FIELDS;
            if (kind === ATLANTIS && !frame) { frame = makeFrame(); frame.src = ATLANTIS_HOST; }
            if (frame) frame.style.display = kind === ATLANTIS ? "" : "none";
            return kind;
        },
        kind: () => kind,
        /** "off", "waiting" (the city is not drawn yet) or "live". */
        state() { if (kind !== ATLANTIS) return "off"; const a = api(); return a && a.ready ? "live" : "waiting"; },
        beforeMain(camera) {
            if (kind !== ATLANTIS) return false;
            const a = api();
            if (a && a.ready) { const look = new THREE.Vector3(); camera.getWorldDirection(look).add(camera.position); a.camera = atlantisCamera(camera.position.toArray(), look.toArray(), camera.fov); }
            saved = { bg: scene.background, fog: scene.fog, clear: renderer.getClearAlpha(), vis: fieldsObjects.map((o) => o.visible) };
            scene.background = null; scene.fog = null; renderer.setClearAlpha(0); fieldsObjects.forEach((o) => { o.visible = false; });
            return true;
        },
        afterMain() {
            if (!saved) return false;
            scene.background = saved.bg; scene.fog = saved.fog; renderer.setClearAlpha(saved.clear); fieldsObjects.forEach((o, i) => { o.visible = saved.vis[i]; });
            saved = null; return true;
        },
        /** For a gate: the frame element, once made. */
        frame: () => frame,
    };
}
