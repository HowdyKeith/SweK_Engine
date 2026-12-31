// WebGLEngine/render/subAquarium3d.mjs -- UNNUMBERED (the version is chosen at ship time).
//
// *** THE TANK IN THREE DIMENSIONS: THE SEA ABOVE, THE SUBS BENEATH IT. *** Step 3 of ocean-src-integration.
// sub-aquarium.html drew the tank as a plan and a side view on 2D canvases. This is the third view: the physics sea (render/seaThree.mjs, the surface a hull would float on) over the tank, and every sub
// -- flown by its own pilot, the PD autopilot or the fruit-fly connectome network -- as a hull at its real position and attitude, dimmed toward the water colour by how deep it is (ui/seaDepthTint.mjs).
// The subs live 14 to 40 m down and never surface, so the surface here is the roof of the tank, not a place they break: the tint is what puts them under it.
//
// subPose() is the whole coordinate story and is pure: the tank's (x along the length, y across, depth positive down, heading 0 = +x, a right turn increases it) -> the scene's (X = x, Y = -depth, Z = y;
// rotation about Y by the heading, nose-up pitch about Z). THREE is passed in.
"use strict";
import { raisedMesh } from "./subTankRidgeView.mjs";
import { createSeaMesh, CALM_OPTIONS } from "./seaThree.mjs";
import { STYLES, DEFAULT_STYLE } from "./seaStyles.mjs";
import { seaCameraFromView } from "../ui/seaFrame.mjs";
import { makeOccluder, depthUsable } from "./gardenDepth.mjs";   // 2026-12-05: a backdrop that gives its depth hides the subs behind its rock and kelp
import { createSurface, defaultComponents } from "../physics/ocean/oceanSurface.mjs";
import { applyDepthTint } from "../ui/seaDepthTint.mjs";
import { EXPLORER } from "../physics/mechanics/subModel6dof.mjs";
import { attachCues, poseCues, bubbleStep, dropStep, BUBBLE_MAX } from "./subBallastCues.mjs";
import { createMarks } from "./subAquarium3dMarks.mjs";
import { createClusteredLightingThree } from "./clusteredLightsThree.mjs";   // 2026-11-28: `lights` -- each sub's searchlight, the deep water dark, the engine's fog   // UNNUMBERED (backlog tank-nav-3d, survey-3d-markers): obstacles, goal buoys and survey stations

export const HULL_LENGTH = 16;     // metres on screen: a sub is drawn larger than life so a 500 m tank can be read
export const WATER_COLOUR = 0x0a3b46;
export const TINT_DENSITY = 0.045;

/** The stern planes' and rudder's largest deflection, radians: the MODEL's own (subModel6dof.mjs finMax), so a fin drawn at full command is at the angle the physics gives it. */
export const FIN_MAX = EXPLORER.finMax;

/**
 * The drawn fin angles for a pilot's command ({ pitch, yaw, ... }, each -1..+1; anything else reads as 0): { plane, rudder } as the rotation of each fin's hinge, radians.
 * *** THE SIGNS ARE THE PHYSICS', NOT A GUESS. *** A fin deflects the water toward its trailing edge and is pushed the other way. pitch +1 takes the nose UP, which wants the tail pushed DOWN, so the stern planes'
 * trailing edges go UP (a negative turn about the hull's left axis); yaw +1 takes the nose RIGHT, which wants the tail pushed LEFT, so the rudder's trailing edge goes RIGHT (a negative turn about the vertical).
 * The gate checks both against subModel6dof.forcesAndMoments rather than against this comment.
 */
export function finAngles(cmd) {
    const c = (v) => (typeof v === "number" && Number.isFinite(v) ? Math.max(-1, Math.min(1, v)) : 0), k = cmd || {};
    return { plane: -c(k.pitch) * FIN_MAX, rudder: -c(k.yaw) * FIN_MAX };
}

/**
 * One submarine as a group in the hull's own frame (nose +X, up +Y, the vessel's left +Z): the hull, a conning tower (the sail) with a periscope, and the tail's control surfaces -- a stern plane pair
 * and a rudder, each on a hinge at its LEADING edge so that setting its angle swings its trailing edge, the way the real surface moves. Returns the group; group.userData.parts names the pieces.
 * `geo` caches the shared geometries across subs (pass the same object each time).
 */
export function buildSub(THREE, material, geo = {}) {
    const g = (k, make) => geo[k] || (geo[k] = make());
    const L = HULL_LENGTH, R = HULL_LENGTH * 0.28, hingeX = -L * 0.69, chord = L * 0.25;
    const group = new THREE.Group(); group.rotation.order = "YZX";
    const hull = new THREE.Mesh(g("hull", () => new THREE.SphereGeometry(1, 14, 10)), material); hull.scale.set(L, R, R); group.add(hull);
    const tower = new THREE.Mesh(g("tower", () => new THREE.BoxGeometry(L * 0.375, R * 0.8, R * 0.49)), material); tower.position.set(L * 0.19, R * 1.2, 0); group.add(tower);
    const scope = new THREE.Mesh(g("scope", () => new THREE.CylinderGeometry(R * 0.05, R * 0.05, R * 0.7, 6)), material); scope.position.set(L * 0.28, R * 1.95, 0); group.add(scope);
    const hingeGeo = (w, h, d) => new THREE.BoxGeometry(w, h, d).translate(-w / 2, 0, 0);   // the box hangs aft of its hinge
    const planes = new THREE.Mesh(g("planes", () => hingeGeo(chord, R * 0.07, R * 2.4)), material); planes.position.set(hingeX, 0, 0); group.add(planes);
    const rudder = new THREE.Mesh(g("rudder", () => hingeGeo(chord, R * 2.0, R * 0.07)), material); rudder.position.set(hingeX, 0, 0); group.add(rudder);
    group.userData.parts = { hull, tower, scope, planes, rudder };
    return group;
}

/** Set a built sub's fins to a pilot's command (see finAngles). */
export function poseFins(group, cmd) {
    const a = finAngles(cmd), P = group.userData.parts;
    P.planes.rotation.z = a.plane; P.rudder.rotation.y = a.rudder;
    return a;
}

/** The scene pose of a snapshot row ({x, y, depth, heading, pitch}). */
export function subPose(s) { return { x: s.x, y: -s.depth, z: s.y, rotY: s.heading, rotZ: s.pitch }; }

/** How close the camera sits to a sub it is following (metres): the hull is drawn 32 m long, so the tower and the tail fill the panel. */
// 2026-11-17 (nextRounds fly-dark-sub-3d): THE DARK-COMPASS MARK THE PLAN VIEW HAD AND THIS VIEW DID NOT. A sub whose compass is dark wears an amber ring in the horizontal plane at its
// depth and an amber GHOST LINE along the heading its autopilot believes (the snapshot's compass.seen) -- the plan view's drawDark, in the scene's frame: a heading h points along
// (cos h, 0, -sin h), as the hull's nose does. 2026-11-20 -- the survey's stations, the sea's obstacles and the couriers' goals are drawn by render/subAquarium3dMarks.mjs (the
// branch claude/inspiring-mayer-9mdcut's createMarks, taken over main's buoys and navStore when the two were merged for v4932; the dark mark has no counterpart there and stays here).
export const DARK_COLOUR = 0xf6a623, DARK_RING = HULL_LENGTH * 0.9, GHOST = 2.2;
/** The dark-compass mark of a snapshot row, or null when its compass is not dark: { centre [X, Y, Z], r, tip [X, Y, Z] or null (a non-finite belief draws the ring only) }. */
export function darkMark(s, scale = 1) {
    if (!s || !s.compass || s.compass.valid) return null;
    const p = subPose(s), r = DARK_RING * scale, seen = s.compass.seen;
    return { centre: [p.x, p.y, p.z], r, tip: Number.isFinite(seen) ? [p.x + Math.cos(seen) * r * GHOST, p.y, p.z - Math.sin(seen) * r * GHOST] : null };
}
/** Keep `store` ({ group, dark: Map }, made by darkStore) in step with a snapshot: one ring and ghost line per dark sub. Returns { dark } (the count). */
export function darkStore(THREE) {
    const group = new THREE.Group(), ringGeo = new THREE.BufferGeometry().setFromPoints(Array.from({ length: 48 }, (_, i) => new THREE.Vector3(Math.cos((i / 48) * 2 * Math.PI), 0, Math.sin((i / 48) * 2 * Math.PI))));
    return { group, ringGeo, darkMat: new THREE.LineBasicMaterial({ color: DARK_COLOUR }), dark: new Map() };
}
export function syncDark(THREE, store, snapshot, scale = 1) {
    const liveDark = new Set();
    for (const s of snapshot) {
        const mk = darkMark(s, scale); if (!mk) continue;
        liveDark.add(s.id);
        let d = store.dark.get(s.id);
        if (!d) { const ring = new THREE.LineLoop(store.ringGeo, store.darkMat), ghost = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]), store.darkMat); store.group.add(ring, ghost); d = { ring, ghost }; store.dark.set(s.id, d); }
        d.ring.position.set(mk.centre[0], mk.centre[1], mk.centre[2]); d.ring.scale.setScalar(mk.r);
        d.ghost.visible = !!mk.tip;
        if (mk.tip) { const a = d.ghost.geometry.attributes.position.array; a.set([mk.centre[0], mk.centre[1], mk.centre[2], mk.tip[0], mk.tip[1], mk.tip[2]]); d.ghost.geometry.attributes.position.needsUpdate = true; }
    }
    for (const [id, d] of store.dark) if (!liveDark.has(id)) { store.group.remove(d.ring, d.ghost); d.ghost.geometry.dispose(); store.dark.delete(id); }
    return { dark: store.dark.size };
}
export const FOLLOW_DIST = 70;
/** The camera for an orbit `view` ({ yaw, pitch, dist }) around `centre` ({ x, y, z }): a point on a sphere about the centre, looking at it. At the tank's centre this is the pose the page has always had. */
export function cameraPose(centre, view) {
    return { pos: [centre.x + view.dist * Math.sin(view.yaw) * Math.cos(view.pitch), centre.y + 5 + view.dist * Math.sin(view.pitch), centre.z + view.dist * Math.cos(view.yaw) * Math.cos(view.pitch)],
             look: [centre.x, centre.y, centre.z] };
}
/** One frame of the follow: the centre moves a fraction `k` of the way to the target (an exponential approach, so a sub that turns is followed and a jump is not a cut). */
export function followStep(centre, target, k = 0.18) {
    const f = Math.max(0, Math.min(1, k));
    return { x: centre.x + (target.x - centre.x) * f, y: centre.y + (target.y - centre.y) * f, z: centre.z + (target.z - centre.z) * f };
}

/**
 * @returns { render(snapshot, t, pov), setView(yaw, pitch, dist), resize(w, h), sea, subs: Map, lit, dispose() }
 * LIGHTS (2026-11-28, Keith: "lets do the aquarium lighting"): `lights: { fog }` makes the tank deep water -- the page's ambient and sun turned down to a glimmer -- and
 * gives every sub a SEARCHLIGHT from its nose, slightly down (render/clusteredLightsThree.mjs: a clustered spot with its own shadow tile, so the floor and the other boats
 * catch the beam and each other's shadows); `fog` lays the engine's haze (render/volumetricFog.mjs) under the surface only -- thick below 0 m, gone above it, the camera
 * looking down through the water -- with the beams standing in it. `lit` then answers { state (switches: lamps, casters, fogOn, freeze, extra), lights, stats, capture() }.
 */
// the lamp sits `ahead` metres before the drawn bow (measured from the built hull: buildSub draws a 32 m boat for HULL_LENGTH 16 -- a lamp placed by HULL_LENGTH sat inside
// the hull and every beam was its own boat's shadow, found 2026-11-28)
export const SUB_LAMP = Object.freeze({ range: 140, innerAngle: 0.2, outerAngle: 0.32, intensity: 4000, color: [1, 0.95, 0.85], down: 0.35, ahead: 0.6 });
export const UNDERWATER_FOG = Object.freeze({ density: 0.014, falloff: 0.6, baseHeight: 0, albedo: 0.9, ambient: [0.006, 0.03, 0.045], lightDir: [-200, 300, 100], lightColor: [0.05, 0.07, 0.08], g: 0.6, maxDistance: 1600, steps: 48, jitter: true });
export function createView3d(THREE, canvas, { length = 500, width = 300, depthMax = 50, seed = 1, subScale = 1, models = null, lights = null } = {}) {
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false });
    renderer.setPixelRatio(1); renderer.setClearColor(0x03121c, 1);   // the vendored three.js makes the drawing buffer's alpha either way (measured: getContextAttributes().alpha is true with `alpha: false`), so the backdrop needs only a transparent CLEAR; it stays opaque until setBackdrop
    const scene = new THREE.Scene(); scene.background = new THREE.Color(0x03121c);
    const ambient = new THREE.AmbientLight(0x88aacc, lights ? 0.1 : 0.8), sun = new THREE.DirectionalLight(0xffffff, lights ? 0.18 : 1.1); scene.add(ambient); sun.position.set(-200, 300, 100); scene.add(sun);
    const lighting = lights ? createClusteredLightingThree(THREE, renderer, { maxLights: 40, space: "view", viewCells: [16, 9, 24], maxPerCell: 24, atlasSize: 2048, slots: 4, cascades: 0 }) : null;
    const litState = { lamps: true, casters: true, fogOn: !!(lights && lights.fog), freeze: false, extra: [] }, lit = lights ? { state: litState, lights: [], stats: null, capture: null, frames: 0 } : null;
    let litFog = lights && lights.fog ? lighting.createFog({ lighting: true }) : null, litTarget = null, want = null; const emptyScene = new THREE.Scene();
    if (lit) lit.capture = () => new Promise((res) => { want = res; });
    const makeSea = (style) => { const q = createSeaMesh(THREE, createSurface({ components: defaultComponents(seed, STYLES[style]) }), { half: Math.max(length, width) * 0.55, n: 64, color: WATER_COLOUR, opacity: 0.55 }); q.mesh.position.set(length / 2, 0, width / 2); return q; };
    let seaStyle = DEFAULT_STYLE, sea = makeSea(seaStyle); scene.add(sea.mesh); if (lights) sea.mesh.userData.noShadow = true;   // the translucent roof would shadow the whole tank
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(length, width), new THREE.MeshStandardMaterial({ color: 0x1d2a25, roughness: 1 })); floor.rotation.x = -Math.PI / 2; floor.position.set(length / 2, -depthMax, width / 2); scene.add(floor);
    if (lighting) lighting.patch(floor.material);
    // v4901 -- the GPU sea as a backdrop: a same-origin frame (sea-host.html) sits BEHIND this canvas, which goes transparent; each frame the sea's camera is set to this camera's pose (ui/seaFrame.mjs). The physics sea and the floor are hidden
    // (the floor is opaque and would cover the sea). It is the documented approximation: the subs are drawn in front of all the water, the depth tint is what puts them under it.
    let backdrop = null, bopts = { api: "seaApi", scale: 1, offset: [0, 0, 0], ceiling: null };   // 2026-12-05: the frame's handle, how this view's metres map into it, and a ceiling for the view's camera (render/seaStyles.mjs gardenBackdrop)
    const occ = makeOccluder(THREE); scene.add(occ.mesh);   // drawn first, depth only, hidden until a usable grid comes
    const backdropApi = () => { try { return backdrop && backdrop.contentWindow && backdrop.contentWindow[bopts.api] || null; } catch { return null; } };
    const box = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(length, depthMax, width)), new THREE.LineBasicMaterial({ color: 0x1c2c44 })); box.position.set(length / 2, -depthMax / 2, width / 2); scene.add(box); box.userData.noShadow = true;
    const camera = new THREE.PerspectiveCamera(50, canvas.width / canvas.height, 1, 4000);
    const view = { yaw: 0.6, pitch: 0.55, dist: 430 };   // v4899: closer, so the tank fills its panel
    const subs = new Map(), geo = {};
    const marks = createMarks(THREE, scene, { depthMax }); let obstacles = [];   // the sea's obstacles are handed in by the page each frame (setObstacles); goals and survey stations are read from the snapshot
    let reef = null; const ground = { fn: null, mesh: null, mat: null };   // FOLLOW-UP 46: the raised floor (setFloor)
    let modelHost = models;   // v4909: a render/subModels3d.mjs host (or null): when a hull has a model assigned it is put on the boat, the procedural hull staying as the fallback
    // v4901 -- the ballast: bubbles while a tank is blown, a drop weight that falls (render/subBallastCues.mjs holds the arithmetic)
    let bubbles = { list: [], counter: 0 }, weights = [], lastT = null; const wasReleased = new Map();
    const bubbleGeo = new THREE.BufferGeometry(); bubbleGeo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(BUBBLE_MAX * 3), 3)); bubbleGeo.setDrawRange(0, 0);
    const bubblePts = new THREE.Points(bubbleGeo, new THREE.PointsMaterial({ color: 0xcdf2ff, size: 1.4, transparent: true, opacity: 0.8, depthWrite: false })); bubblePts.frustumCulled = false; scene.add(bubblePts);
    const weightMat = new THREE.MeshStandardMaterial({ color: 0x3a3f45, roughness: 0.8, metalness: 0.4 }); if (lighting) lighting.patch(weightMat);
    bubblePts.userData.noShadow = true;
    const dark = darkStore(THREE); scene.add(dark.group);   // 2026-11-17: the dark-compass ring and ghost line (the obstacles, goals and stations are `marks`, above)
    // v4899 -- FOLLOW: the camera orbits a centre, and the centre is the tank's middle unless a sub is being followed, when it eases toward that sub (and eases back when it is not).
    const home = { x: length / 2, y: -15, z: width / 2 };
    let centre = { ...home }, follow = null, distBefore = null, focus = null;   // focus: a scene point the camera orbits instead of a sub (the Sea OGRE's monster), overriding the follow
    const place = () => { const q = cameraPose(centre, view); camera.position.set(q.pos[0], bopts.ceiling !== null ? Math.min(q.pos[1], bopts.ceiling) : q.pos[1], q.pos[2]); camera.lookAt(q.look[0], q.look[1], q.look[2]); };   // an underwater backdrop keeps the camera under its ceiling
    return {
        get sea() { return sea; }, subs, scene, camera, renderer,
        /** The physics sea's style (a key of render/seaStyles.mjs STYLES): rebuilds the surface and puts the mesh where the old one was. An unknown name throws and changes nothing. Returns the style now drawn. */
        setSeaStyle(name) {
            if (!Object.prototype.hasOwnProperty.call(STYLES, name)) throw new Error(`subAquarium3d.setSeaStyle: unknown style "${name}" (${Object.keys(STYLES).join(", ")})`);
            const vis = sea.mesh.visible, next = makeSea(name); scene.remove(sea.mesh); sea.dispose(); sea = next; sea.mesh.visible = vis; scene.add(sea.mesh); seaStyle = name; if (lights) sea.mesh.userData.noShadow = true; return seaStyle;
        },
        getSeaStyle: () => seaStyle,
        /** Turn the GPU sea backdrop on with its frame element (or off with null). On: the canvas clears transparent, the physics sea and the floor are hidden. Returns "on" or "off". */
        setBackdrop(frame, opts = {}) {
            backdrop = frame || null;
            bopts = { api: opts.api || "seaApi", scale: opts.scale ?? 1, offset: opts.offset ? [...opts.offset] : [0, 0, 0], ceiling: backdrop && Number.isFinite(opts.ceiling) ? opts.ceiling : null, depth: !!(backdrop && opts.depth) };
            if (!bopts.depth) occ.clear();
            scene.background = backdrop ? null : new THREE.Color(0x03121c); renderer.setClearColor(0x03121c, backdrop ? 0 : 1);
            sea.mesh.visible = !backdrop; floor.visible = !backdrop;
            return backdrop ? "on" : "off";
        },
        /** "off" (no backdrop), "waiting" (the frame's sea is not ready) or "live" (the sea's camera follows this one). */
        /** For a gate: is the backdrop's depth hiding things this frame (a usable grid came with the camera last sent)? */
        occluding: () => occ.mesh.visible,
        backdropState() { if (!backdrop) return "off"; const a = backdropApi(); return a && a.ready ? "live" : "waiting"; },
        setView(yaw, pitch, dist) { view.yaw = yaw; view.pitch = Math.max(0.05, Math.min(1.5, pitch)); view.dist = Math.max(25, Math.min(1500, dist)); },
        /** Follow a sub by id (null stops). Following from far away moves in to FOLLOW_DIST and remembers where it was; stopping puts the distance back. Returns what is followed now. */
        setFollow(id) {
            if (id && subs.has(id)) { if (follow === null && view.dist > 150) { distBefore = view.dist; view.dist = FOLLOW_DIST; } follow = id; }
            else { follow = null; if (distBefore !== null) { view.dist = distBefore; distBefore = null; } }
            return follow;
        },
        getFollow: () => follow,
        /** The sea's obstacles as the tank gives them (tank.sceneNow(): [{ type island|berg|ship, group, x, y, r, keel }]) -- drawn at the next frame as columns, floating discs with a keel and hulls; an empty list (or null) takes them away. Goal buoys and survey stations need no call: they come with the snapshot. */
        /** FOLLOW-UP 46: a floor that is not flat, floor(x, y) -> depth in metres (or null for the flat one): its raised part is drawn as ground over the floor's plane (render/subTankRidgeView.mjs), also over the GPU sea, where the flat floor is not drawn. The same function again changes nothing. Returns the number of triangles drawn. */
        setFloor(fn) {
            if ((fn || null) === ground.fn) return ground.mesh ? ground.mesh.geometry.index.count / 3 : 0;
            if (ground.mesh) { scene.remove(ground.mesh); ground.mesh.geometry.dispose(); ground.mesh = null; }
            ground.fn = fn || null; if (reef) reef.floor(ground.fn); if (!fn) return 0;
            const m = raisedMesh(fn, { length, width, base: depthMax }), g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(m.positions, 3)); g.setAttribute("color", new THREE.BufferAttribute(m.colors, 3)); g.setIndex(m.index); g.computeVertexNormals();
            if (!ground.mat) { ground.mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, side: THREE.DoubleSide }); if (lighting) lighting.patch(ground.mat); }
            ground.mesh = new THREE.Mesh(g, ground.mat); scene.add(ground.mesh); return m.index.length / 3;
        },
        /** 2026-12-31 -- plants on the floor (render/alienReef.mjs's createReef), or null for none. Not over a backdrop, which has a bottom of its own. */
        setReef(r) { if (reef) { scene.remove(reef.root); reef.dispose(); } reef = r || null; if (reef) { reef.floor(ground.fn); scene.add(reef.root); } return !!reef; },
        setObstacles(list) { obstacles = Array.isArray(list) ? list : []; return obstacles.length; },
        /** For a gate: how many of each mark the view holds right now. */
        marksCounts: () => marks.counts(),
        /** v4909 -- a render/subModels3d.mjs host (or null to take every model off at the next frame's sync): the boats wear the models the host's store assigns to the tank's hull. Answers the host now in use. */
        setModels(host) { if (!host && modelHost) for (const m of subs.values()) modelHost.release(m); modelHost = host || null; return modelHost; },
        getModels: () => modelHost,
        /** Orbit a scene point [X, Y, Z] (or null to stop): the centre eases to it like a follow. */
        setFocus(p) { focus = p ? { x: p[0], y: p[1], z: p[2] } : null; return focus; },
        getCentre: () => ({ ...centre }),
        /** The camera's position in scene metres { x, y, z } (y up, 0 the surface): where the sea's sound is heard from. */
        getCamera: () => ({ x: camera.position.x, y: camera.position.y, z: camera.position.z }),
        getView: () => ({ ...view }),
        resize(w, h) { renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); },
        /** One frame. `pov` (optional) is { pos: [x, y, z], look: [x, y, z] } in scene coordinates and REPLACES the orbit camera for this frame (a first-person view; the follow centre keeps easing as before). */
        render(snapshot, t = 0, pov = null) {
            sea.update(t); if (reef) { reef.root.visible = !backdrop; reef.step(t); }
            const live = new Set();
            for (const s of snapshot) {
                live.add(s.id);
                let m = subs.get(s.id);
                if (!m) {
                    const mat = new THREE.MeshStandardMaterial({ color: new THREE.Color().setHSL((s.hue % 360) / 360, 0.7, 0.55), roughness: 0.5, metalness: 0.2 });
                    applyDepthTint(THREE, mat, { level: 0, density: TINT_DENSITY, color: WATER_COLOUR });
                    if (lighting) lighting.patch(mat);
                    m = buildSub(THREE, mat, geo); attachCues(THREE, m, geo, HULL_LENGTH); m.userData.bowX = new THREE.Box3().setFromObject(m).max.x; m.scale.setScalar(subScale); m.userData.mat = mat; scene.add(m); subs.set(s.id, m);
                }
                const p = subPose(s); m.position.set(p.x, p.y, p.z); m.rotation.set(0, p.rotY, p.rotZ); poseFins(m, s.cmd); poseCues(m, s);
                if (modelHost) modelHost.sync(m, s);
            }
            syncDark(THREE, dark, snapshot, subScale);
            for (const [id, m] of subs) if (!live.has(id)) { if (modelHost) modelHost.release(m); scene.remove(m); m.userData.mat.dispose(); subs.delete(id); wasReleased.delete(id); }
            marks.update(obstacles, snapshot);
            // the ballast cues that live in the world, not on the hull: the bubbles of a tank being blown, and a weight that has just been released
            const dt = lastT === null ? 0 : Math.max(0, Math.min(0.25, t - lastT)); lastT = t;
            const emits = snapshot.filter((s) => s.tank && s.tank.blowing).map((s) => [s.x, -s.depth, s.y]);
            bubbles = bubbleStep(bubbles.list, dt, emits, bubbles.counter);
            const pos = bubbleGeo.attributes.position.array; bubbles.list.forEach((b, i) => { pos[i * 3] = b.x; pos[i * 3 + 1] = b.y; pos[i * 3 + 2] = b.z; }); bubbleGeo.attributes.position.needsUpdate = true; bubbleGeo.setDrawRange(0, bubbles.list.length);
            for (const s of snapshot) {
                const rel = !!(s.tank && s.tank.released);
                if (rel && wasReleased.get(s.id) === false) { const mesh = new THREE.Mesh(geo.weight || (geo.weight = new THREE.BoxGeometry(HULL_LENGTH * 0.25, HULL_LENGTH * 0.28 * 0.12, HULL_LENGTH * 0.28 * 0.5)), weightMat); scene.add(mesh); weights.push({ mesh, x: s.x, y: -s.depth - HULL_LENGTH * 0.28 * 1.05, z: s.y, v: 0, rest: -1, gone: false }); }
                wasReleased.set(s.id, rel);
            }
            weights = weights.map((w) => { const n = { ...dropStep(w, dt, -depthMax + 0.4), mesh: w.mesh }; n.mesh.position.set(n.x, n.y, n.z); if (n.gone) scene.remove(n.mesh); return n; }).filter((w) => !w.gone);
            if (follow !== null && !subs.has(follow)) { follow = null; if (distBefore !== null) { view.dist = distBefore; distBefore = null; } }   // the followed sub left the tank
            const tgt = focus ? focus : follow !== null ? subs.get(follow).position : home;
            centre = followStep(centre, { x: tgt.x, y: tgt.y, z: tgt.z });
            place();
            if (pov) { camera.position.set(pov.pos[0], pov.pos[1], pov.pos[2]); camera.lookAt(pov.look[0], pov.look[1], pov.look[2]); }
            if (backdrop) { const a = backdropApi(); if (a && a.ready) { const d = new THREE.Vector3(); camera.getWorldDirection(d); a.camera = seaCameraFromView([camera.position.x, camera.position.y, camera.position.z], [d.x, d.y, d.z], camera.fov, bopts.scale, bopts.offset); 
                if (bopts.depth) { a.wantDepth = true; if (a.depth && depthUsable(a.depth.cam, a.camera)) occ.update(a.depth, bopts.scale, camera, renderer); else occ.clear(); } } else occ.clear(); } else occ.clear();
            if (!lighting) { renderer.render(scene, camera); return; }
            // the searchlights: from each hull's nose, down a little, taken from the drawn hull's own transform (so the beam points where the model points)
            scene.traverse((o) => { if ((o.isLine || o.isLineSegments || o.isPoints) && !o.userData.noShadow) o.userData.noShadow = true; });
            const L = [];
            if (litState.lamps) for (const [, m] of subs) { if (L.length >= 16) break; m.updateMatrixWorld(true); const nose = new THREE.Vector3(m.userData.bowX + SUB_LAMP.ahead / subScale, 0, 0).applyMatrix4(m.matrixWorld), d = new THREE.Vector3(1, -SUB_LAMP.down, 0).transformDirection(m.matrixWorld);
                L.push({ type: "spot", position: nose.toArray(), direction: d.toArray(), range: SUB_LAMP.range, innerAngle: SUB_LAMP.innerAngle, outerAngle: SUB_LAMP.outerAngle, color: SUB_LAMP.color, intensity: SUB_LAMP.intensity, shadow: true, priority: 1 }); }
            for (const l of litState.extra) L.push(l);
            lit.lights = L; lit.stats = lighting.update(L, lighting.cameraOf(camera)); lighting.renderShadows(litState.casters ? scene : emptyScene);
            if (litFog && litState.fogOn && !backdrop) {
                const w = renderer.domElement.width, h = renderer.domElement.height;
                if (!litTarget || litTarget.width !== w || litTarget.height !== h) { if (litTarget) litTarget.dispose(); litTarget = new THREE.WebGLRenderTarget(w, h, { depthTexture: new THREE.DepthTexture(w, h, THREE.UnsignedIntType), minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }); }
                renderer.setRenderTarget(litTarget); renderer.render(scene, camera); renderer.setRenderTarget(null); litFog.render(litTarget, camera, UNDERWATER_FOG, { fogLights: "spots" });
            } else renderer.render(scene, camera);
            if (want) { const gl = renderer.getContext(), W = renderer.domElement.width, H = renderer.domElement.height, px = new Uint8Array(W * H * 4); gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, px); const r = want; want = null; let b = ""; for (let i = 0; i < px.length; i += 0x8000) b += String.fromCharCode.apply(null, px.subarray(i, i + 0x8000)); camera.updateMatrixWorld(); r({ w: W, h: H, b64: btoa(b), vp: new THREE.Matrix4().multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse).toArray(), eye: camera.position.toArray() }); }
            lit.frames++;
        },
        lit,
        /** For a gate: how many bubbles the view holds and how many it DRAWS, and how many dropped weights it holds, right now. */
        /** For a gate: how many dark-compass marks the view holds right now. */
        darkCount() { return dark.dark.size; },
        cues() { return { bubbles: bubbles.list.length, drawn: bubbleGeo.drawRange.count, weights: weights.length, resting: weights.filter((w) => w.rest >= 0).length }; },
        dispose() { if (reef) reef.dispose(); marks.dispose(); if (ground.mesh) ground.mesh.geometry.dispose(); if (ground.mat) ground.mat.dispose(); bubbleGeo.dispose(); weightMat.dispose(); sea.dispose(); for (const k of Object.keys(geo)) geo[k].dispose(); renderer.dispose(); },
    };
}

export function reportLines() {
    return ["[subAquarium3d] the tank in three dimensions: the physics sea as the roof, every sub at its position and attitude, tinted by depth (density " + TINT_DENSITY + "/m: 14 m " + (100 * (1 - Math.exp(-TINT_DENSITY * 14))).toFixed(0) + "%, 40 m " + (100 * (1 - Math.exp(-TINT_DENSITY * 40))).toFixed(0) + "%)",
        "  tank (x, y, depth, heading, pitch) -> scene (X = x, Y = -depth, Z = y, rotation Y = heading, Z = pitch)"];
}
