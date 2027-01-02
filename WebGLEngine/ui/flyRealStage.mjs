// WebGLEngine/ui/flyRealStage.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/flyRealRun-selfcheck.mjs
//
// THE STAGE OF fly-real.html: skeleton, poses and picture put together, and the loop that runs only while there is something to draw (registered first: docs/fly-real.md).
//
//   loadParts({ base, bristles, fly, limit }) the finished arrays, built in a worker (render/flyRealWorker.mjs), of the female or, with fly "male", of him; throws if the model is not there, or not within `limit` ms
//   lookAhead({ canvas, view, room })         the card's side made ready while the model loads (docs/fly-real-light.md); createStage takes it as `look`. `room`: loadRoom's promise, asked for here if it is not given
//   createStage({ canvas, parts, look, soft, view, stateAt, onTick })
//      .wake()                         something may have changed: look at once
//      .setView(view)                  another camera
//      .rest(on)                       begin no picture until it is let go, but for a camera that moves or a canvas of another size: without a card the machine is wanted for the fly that is to take this one's place
//      .resize(cssW, cssH, dpr)
//      .stats                          counts for the page and its gates: pictures drawn, how many were live, samples in the picture on show, and what the fly is doing. `shown`: the first picture is finished
//
// `stateAt(now)` says what the fly is doing (ui/flyAvatarDrive.mjs, or the page's own buttons). When the average is finished the loop STOPS: no animation frame is asked for until a message comes,
// the camera moves, or the time of the next small movement is there. While it is stopped a slow timer asks `stateAt` whether the state has changed by itself.
// WITHOUT A CARD (`soft`) a picture takes a quarter to half a second, a browser queues two or three of them, and asking whether one is finished holds the page until it is. So the next picture is begun only when the last
// one is finished AND the messages that came in meanwhile have been read (timers do this: animation frames wait in that same queue), and the pictures are made cheaper: no small bristles on a moving fly, none in the
// shadows, and a beating wing at SOFT_BEATS places of its stroke and not at thirty-two.
import { makeRig } from "../render/flyRealRig.mjs";
import { makePoser, createMover } from "../render/flyRealPose.mjs";
import { createLook } from "../render/flyRealLook.mjs";
import { loadRoom } from "../render/flyRealRoom.mjs";
import { createPace, createStretch, finenessOf, canvasOf, cameraOf, VIEWS } from "./flyRealPace.mjs";

export const POLL_MS = 120, LOAD_MS = 30000, SOFT_BEATS = 8;

export function loadParts({ base = "/vendor/flybody/", bristles = {}, begun = () => {}, worker = "/render/flyRealWorker.mjs", fly = "female", thin = "/render/flyRealThin.bin", limit = LOAD_MS } = {}) {
    return new Promise((done, fail) => {
        const w = new Worker(worker, { type: "module" }), end = (f, x) => { clearTimeout(late); w.terminate(); f(x); }, late = setTimeout(() => end(fail, new Error("the model took too long to load")), limit);
        w.onmessage = ({ data }) => (data.begun ? begun() : (performance.mark("fly:model"), data.ok) ? end(done, data) : end(fail, new Error(data.why))); w.onerror = (e) => end(fail, new Error(e.message || "the worker did not start"));
        w.postMessage({ json: base + "fly.json", bin: base + "fly.bin", bristles, fly, thin });
    });
}

// what the picture has to know of the model before the model is there: how many bodies it has, and which of them are the wings
const BODIES = 67, WINGS = { left: 8, right: 9 };
/** The card's side of a fly that is still loading: hand it to createStage as `look`. `made` is there when the card is ready. */
export function lookAhead({ canvas, view = VIEWS.panel, room = loadRoom() }) {
    const r = canvas.getBoundingClientRect(), c = canvasOf(r.width || 420, r.height || 230, globalThis.devicePixelRatio || 1), f = finenessOf(c.w, c.h, 0), look = createLook({ canvas, room, bodies: BODIES, wingBodies: WINGS }); look.resize(c.w, c.h, f.scale); performance.mark("fly:context");
    const none = { rows: new Float32Array(BODIES * 12), wingRows: new Float32Array(24), beats: 1, open: 0, fan: 0, turn: 0, balls: Array.from({ length: 6 }, () => [0, 0, -1, 0.1]), middle: [0, 0, 1], ground: [0, 0], spread: 3.4, sharp: 0 };
    look.made = look.rehearse({ ...none, ...cameraOf(view, c.w / c.h) }); look.made.catch(() => {}); return look;
}

export async function createStage({ canvas, parts, look: ahead = null, soft = false, view = VIEWS.panel, stateAt, onTick = () => {} }) {
    const rig = makeRig(parts.rig), poser = makePoser(rig), mover = createMover(poser), wings = { left: rig.index.wing_left, right: rig.index.wing_right }; if (ahead && (rig.n !== BODIES || wings.left !== WINGS.left || wings.right !== WINGS.right)) throw new Error("the model has other bodies than the picture was made ready for");
    if (ahead) { await ahead.made; performance.mark("fly:made"); ahead.fill(parts); performance.mark("fly:filled"); } const look = ahead || createLook({ canvas, parts, bodies: rig.n, wingBodies: wings });
    const pace = createPace({ fixed: soft ? 2 : null }), stretch = createStretch(), out = {}; let W = 2, H = 2, cam = { ...view }, drawn = null, camDrawn = null, raf = 0, timer = 0, dead = false, resting = false, shown = null, compiled = false, fence = null, before = 0;
    const soon = soft ? (f) => setTimeout(() => f(performance.now()), 6) : requestAnimationFrame.bind(globalThis), drop = soft ? clearTimeout : cancelAnimationFrame;
    const stats = { ready: false, shown: false, pictures: 0, live: 0, settled: 0, samples: 0, level: 0, scale: 1, hair: true, thin: false, layered: false, state: "", source: "", tick: -1, gait: 1, t: 0, still: false, asleep: false, wakes: 0, busyMs: 0, lastLiveMs: 0, width: 0, height: 0, lift: 0 };

    const same = (a, b) => { if (!a || !b || a.slide !== b.slide || a.beats.length !== b.beats.length) return false; for (let i = 0; i < a.q.length; i++) if (a.q[i] !== b.q[i]) return false; for (let k = 0; k < 3; k++) if (a.root.p[k] !== b.root.p[k]) return false; for (let k = 0; k < 4; k++) if (a.root.q[k] !== b.root.q[k]) return false; return a.beats.every((x, i) => x.every((v, j) => v === b.beats[i][j])); };
    const sameCam = (a, b) => a && b && a.az === b.az && a.el === b.el && a.fov === b.fov && a.follow === b.follow && a.at.every((x, i) => x === b.at[i]);
    function viewOf(whole) {
        const pose = soft && whole.beats.length > SOFT_BEATS ? { ...whole, beats: Array.from({ length: SOFT_BEATS }, (_, i) => whole.beats[Math.floor(i * whole.beats.length / SOFT_BEATS)]) } : whole, p = poser.partsOf(pose, out); out.rows = p.rows; out.wingRows = p.wingRows; const c = cameraOf(cam, W / H, p.lift, rig.size); stats.lift = p.lift;
        return { ...p, ...c, turn: 0, ground: [p.slide, 0], spread: 3.4, sharp: 0 };
    }
    function size(level) { const f = finenessOf(W, H, level); if (f.scale !== stats.scale || f.hair !== stats.hair || look.size[0] !== W || look.size[1] !== H) { look.resize(W, H, f.scale); look.bristles(f.hair); drawn = null; } stats.scale = f.scale; stats.hair = f.hair; stats.level = level; }

    // has the card finished the picture that was marked last?
    const gl = look.renderer.getContext(), mark = () => { if (fence) return; fence = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0); gl.flush(); };
    const finished = () => { if (fence && gl.getSyncParameter(fence, gl.SYNC_STATUS) !== gl.SIGNALED && !gl.isContextLost()) return false; if (fence) { gl.deleteSync(fence); fence = null; if (!stats.shown) performance.mark("fly:shown"); stats.shown = true; } return true; };

    function frame(now) {
        raf = 0; if (dead) return; if (fence) { finished(); if (soft) { raf = soon(frame); return; } } if (resting && drawn && sameCam(cam, camDrawn)) return;
        const t0 = performance.now(), s = stateAt(now), k = stretch(s), t = Math.max(0, (now - k.t0) / 1000), since = Math.max(1 / 60, stats.asleep ? 0 : (now - before) / 1000), pose = mover.update(k.state, t, now / 1000, { gait: k.gait, seed: k.seed, id: k.id, step: since }); before = now;
        stats.state = k.state; stats.source = s.source; stats.tick = s.tick; stats.gait = k.gait; stats.t = t; stats.asleep = false; onTick(now);
        if (drawn && !sameCam(cam, camDrawn)) drawn = null;
        const step = pace.next(now, !same(pose, drawn)); stats.still = step.draw === "settle" || step.draw === "none";
        if (soft && step.draw !== "none") look.bristles(step.draw === "settle");
        if (step.draw === "live") { if (!soft || look.size[0] !== W || look.size[1] !== H) size(step.level); shown = viewOf(pose); look.live(shown); look.show(0); stats.thin = look.thin; stats.layered = look.layered; drawn = pose; camDrawn = { ...cam }; stats.pictures++; stats.live++; stats.lastLiveMs = now; }
        else if (step.draw === "settle") { look.settle(shown, { fine: !soft }); look.show(step.share); stats.pictures++; stats.settled++; }
        stats.samples = pace.samples; if (step.draw !== "wait" && !stats.ready) stats.ready = true; if ((soft || !stats.shown) && (step.draw === "live" || step.draw === "settle")) mark();
        stats.busyMs += performance.now() - t0;
        if (step.draw === "none") sleep(k, t); else raf = soon(frame);
    }
    /** Nothing to draw: wait for the next small movement, or until the state changes. */
    function sleep(k, t) {
        stats.asleep = true; clearTimeout(timer); const next = poser.stillUntil(k.state, t, { seed: k.seed }), wait = Math.max(4, Math.min(POLL_MS, (next - t) * 1000 - 6));
        timer = setTimeout(() => {
            if (dead || raf) return; const now = performance.now(), s = stretch(stateAt(now)), later = (now - k.t0) / 1000; onTick(now);
            if (s.id !== k.id || later + 0.02 >= next || !sameCam(cam, camDrawn)) wake(); else sleep(k, later);
        }, wait);
    }
    function wake() { clearTimeout(timer); if (!raf && !dead && compiled) { stats.wakes++; raf = soon(frame); } }

    const stage = {
        stats, look, poser, rig, wake, viewOf, get camera() { return cam; }, get pace() { return pace; },
        setView(v) { cam = { ...cam, ...v, at: (v.at || cam.at).slice() }; wake(); },
        resize(cssW, cssH, dpr) { const c = canvasOf(cssW, cssH, soft ? 1 : dpr); if (c.w === W && c.h === H) return; W = c.w; H = c.h; stats.width = W; stats.height = H; drawn = null; wake(); },
        /** One picture of any pose, for the page's gates: live, or the average of `samples`. The loop goes on afterwards as if nothing had been. */
        still(pose, { samples = 0, full = false } = {}) { size(pace.level); const v = viewOf(pose); look.live(v, { full }); if (samples) for (let i = 0; i < samples; i++) look.settle(v); look.show(samples ? 1 : 0); drawn = null; pace.restart(); const url = canvas.toDataURL("image/png"); wake(); return url; },
        cover(pose, o) { size(pace.level); const m = look.cover(viewOf(pose), o); drawn = null; pace.restart(); wake(); return m; },
        rest(on) { resting = on; if (!on) wake(); },
        stop() { dead = true; clearTimeout(timer); if (raf) drop(raf); look.dispose(); },
    };
    canvas.addEventListener("webglcontextlost", (e) => { e.preventDefault(); dead = true; }); canvas.addEventListener("webglcontextrestored", () => location.reload());
    const r = canvas.getBoundingClientRect(); stage.resize(r.width || 420, r.height || 230, globalThis.devicePixelRatio || 1); size(pace.level); await look.ready(viewOf(poser.poseOf("rest", 0))); compiled = true; wake();
    return stage;
}
