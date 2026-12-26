// WebGLEngine/render/coinPusherSim.mjs -- UNNUMBERED (the version is chosen at ship time). The physics and rules of a Vegas-style coin pusher,
// on Jolt (vendor/jolt, MIT). No DOM, no clock, no randomness of its own (the caller passes a seeded rand), so it runs headless in Node and
// is gated by render/coinPusherSim-selfcheck.mjs. The page is coin-pusher.html.
//
// UNITS: 1 world unit = 10 cm, so a coin (a US quarter's size: 26.5 mm across, 2 mm thick, 8 g) is radius 0.1325 and thickness 0.02, and
// gravity is 98.1 units/s^2. Jolt's tolerances are tuned for bodies of about a metre, so the scale buys a factor of ten, and the penetration
// slop and speculative distance are set below the coin's thickness (the defaults, 0.02, would equal it).
//
// THE MACHINE: a floor; a pusher (a kinematic box whose top is the upper shelf) sweeping toward the player; a fixed back wall just above the
// pusher's top, so coins on the shelf are scraped off its front as it retracts; two side walls; an open front edge. A piece that falls off
// the front is WON, anything that falls elsewhere (nowhere, by construction, unless a wall is changed) is LOST.
//
// TOWERS (coin stacks built from a model, see coin-pusher.html): a tower is ONE rigid body, a static compound of short coin STACKS (CHUNK coins
// glued, one cylinder each), while it stands. A tall pile of thin cylinders jitters and costs many contacts; one body costs one. When it is
// disturbed -- moved SHATTER_MOVE from where it settled or tilted SHATTER_TILT from how it settled -- it is replaced, in the same step, by
// one dynamic body per stack at the same place, with the velocity of that point of the tower. From then on every stack is its own body.
"use strict";

export const COIN = Object.freeze({ r: 0.1325, h: 0.02, mass: 8 });
export const CHUNK = 4;                                    // coins per tower stack
export const G = 98.1;
export const MACHINE = Object.freeze({ halfW: 2.4, floorZ0: -5.0, front: 0.5, pusherHalf: [2.35, 0.4, 1.2], pusherZ: -2.9, stroke: 0.55, period: 3.2,
    wallZ: -2.95, wallBottom: 0.83, dropY: 3.0, dropZ: -1.95, lostY: -1.5 });
const SHATTER_MOVE = 0.25, SHATTER_TILT = 8 * Math.PI / 180;
export const TOWER_ARM_S = 1.5, TOWER_MASS_MAX = 40 * COIN.mass;   // not velocity: a tower on a coin bed spikes to 1-3/s in single steps while going nowhere
export const LIMITS = Object.freeze({ bodies: 1600, pieces: 1400 });
// FREEZING (our own sleep). Jolt puts a whole ISLAND of touching bodies to sleep only when every one is still, and a coin pile is one island
// that the pusher keeps awake, so every coin costs a full solve every step. Here a coin that has stayed within FREEZE.still_d of one spot for FREEZE.still_s, lies on the
// floor beyond the pusher's reach (FREEZE.reach past its furthest front), and has nothing moving within FREEZE.near, is switched to STATIC: it
// still collides, at almost no cost. It is switched back to dynamic as soon as something moving comes within FREEZE.near (checked every step,
// before anything can travel that far). A frozen coin cannot fall, so only coins already thawed by a push go over the edge.
export const FREEZE = Object.freeze({ still_d: 0.012, still_s: 0.5, near: 0.45, hot_v: 0.25, hot_w: 2.0, reach: 0.3, shelfY: 0.6 });   // still = net drift under still_d for still_s (a resting pile jitters at up to ~0.1/s, so speed alone cannot tell)

// PRIZES: things besides coins that ride the pile and pay when they go over the edge. Real sizes (1 unit = 10 cm), long axes along x.
// shape: "cyl" [radius, half height] or "box" [half x, half y, half z]; round = the convex radius (rounded edges); value in coins (credits).
// A DIE pays the number on its top face as it goes over; a GOLD DIE pays nothing itself and reports its face as a multiplier (the page applies it).
export const PRIZES = Object.freeze({
    chip5:   { shape: "cyl", dims: [0.195, 0.0165], round: 0.004, mass: 10, value: 5,   label: "$5 chip" },          // 39 mm casino chip, 3.3 mm thick
    chip25:  { shape: "cyl", dims: [0.195, 0.0165], round: 0.004, mass: 10, value: 25,  label: "$25 chip" },
    chip100: { shape: "cyl", dims: [0.195, 0.0165], round: 0.004, mass: 10, value: 100, label: "$100 chip" },
    goldbar: { shape: "box", dims: [0.3, 0.06, 0.13], round: 0.01, mass: 240, value: 250, label: "gold bar" },     // a 6 x 2.6 x 1.2 cm ingot (mass capped like towers)
    die:     { shape: "box", dims: [0.08, 0.08, 0.08], round: 0.016, mass: 5, value: 0, label: "die", die: true },  // a 16 mm die, rounded corners
    golddie: { shape: "box", dims: [0.08, 0.08, 0.08], round: 0.016, mass: 12, value: 0, label: "gold die", die: true, multiplier: true },
    bill5:   { shape: "box", dims: [0.78, 0.004, 0.33], round: 0.003, mass: 1, value: 5,  label: "$5 bill" },          // 156 x 66 mm; stiffer and thicker than paper (0.8 mm)
    bill20:  { shape: "box", dims: [0.78, 0.004, 0.33], round: 0.003, mass: 1, value: 20, label: "$20 bill" },
    bill100: { shape: "box", dims: [0.78, 0.004, 0.33], round: 0.003, mass: 1, value: 100, label: "$100 bill" },
    cash:    { shape: "box", dims: [0.78, 0.06, 0.33], round: 0.008, mass: 90, value: 500, label: "stack of cash" },  // a banded bundle, 1.2 cm thick
});
export const PRIZE_KINDS = Object.freeze(Object.keys(PRIZES));
/** The face (1-6) on top of a die with rotation q: +x 1, -x 6, +y 2, -y 5, +z 3, -z 4 (opposites sum to 7). */
export function dieFace(q) {
    const axes = [[[1, 0, 0], 1], [[-1, 0, 0], 6], [[0, 1, 0], 2], [[0, -1, 0], 5], [[0, 0, 1], 3], [[0, 0, -1], 4]];
    let best = 0, face = 1; for (const [a, f] of axes) { const u = qrot(q, a)[1]; if (u > best) { best = u; face = f; } } return face;
}

const L_STATIC = 0, L_MOVING = 1;

/** The pusher's centre z at time t (s): a sine sweep. */
export function pusherZAt(t, M = MACHINE) { return M.pusherZ + M.stroke * Math.sin(2 * Math.PI * t / M.period); }

/** Rotate v by unit quaternion q = [x, y, z, w]. */
export function qrot(q, v) {
    const [x, y, z, w] = q, [vx, vy, vz] = v, tx = 2 * (y * vz - z * vy), ty = 2 * (z * vx - x * vz), tz = 2 * (x * vy - y * vx);
    return [vx + w * tx + (y * tz - z * ty), vy + w * ty + (z * tx - x * tz), vz + w * tz + (x * ty - y * tx)];
}
/** The angle between a body's local up and world up. */
export function tiltOf(q, up = [0, 1, 0]) { const u = qrot(q, [0, 1, 0]); return Math.acos(Math.max(-1, Math.min(1, u[0] * up[0] + u[1] * up[1] + u[2] * up[2]))); }   // angle of the body's up from `up`

/**
 * A coin pusher world. `Jolt` is the initialised module (await (await import(".../jolt-physics.wasm-compat.js")).default()).
 * opts: { rand (a function returning [0, 1), REQUIRED: the sim draws nothing of its own), tempMB (Jolt's scratch, default 96) }.
 */
export function createCoinPusher(Jolt, opts = {}) {
    if (!Jolt || typeof Jolt.JoltInterface !== "function") throw new Error("coinPusherSim: needs the initialised Jolt module");
    if (typeof opts.rand !== "function") throw new Error("coinPusherSim: opts.rand (a seeded random function) is required");
    const rand = opts.rand, M = MACHINE;
    const settings = new Jolt.JoltSettings();
    settings.mTempBufferSize = (opts.tempMB || 96) * 1024 * 1024;
    settings.mMaxBodies = LIMITS.bodies; settings.mMaxBodyPairs = 8192; settings.mMaxContactConstraints = 8192;
    const ol = new Jolt.ObjectLayerPairFilterTable(2); ol.EnableCollision(L_MOVING, L_MOVING); ol.EnableCollision(L_MOVING, L_STATIC);
    const bpl = new Jolt.BroadPhaseLayerInterfaceTable(2, 2); bpl.MapObjectToBroadPhaseLayer(L_STATIC, new Jolt.BroadPhaseLayer(0)); bpl.MapObjectToBroadPhaseLayer(L_MOVING, new Jolt.BroadPhaseLayer(1));
    settings.mObjectLayerPairFilter = ol; settings.mBroadPhaseLayerInterface = bpl; settings.mObjectVsBroadPhaseLayerFilter = new Jolt.ObjectVsBroadPhaseLayerFilterTable(bpl, 2, ol, 2);
    const ji = new Jolt.JoltInterface(settings), sys = ji.GetPhysicsSystem(), bi = sys.GetBodyInterface();
    const ps = sys.GetPhysicsSettings(); ps.mPenetrationSlop = 0.002; ps.mSpeculativeContactDistance = 0.01; ps.mNumVelocitySteps = opts.velocitySteps || 4; sys.SetPhysicsSettings(ps);
    const tv = new Jolt.Vec3(0, -G, 0); sys.SetGravity(tv);
    // temporaries, reused (every `new Jolt.X` lives on the wasm heap until destroyed)
    const T = { v: new Jolt.Vec3(0, 0, 0), w: new Jolt.Vec3(0, 0, 0), p: new Jolt.RVec3(0, 0, 0), q: new Jolt.Quat(0, 0, 0, 1) };
    const setP = (x, y, z) => { T.p.Set(x, y, z); return T.p; }, setQ = (q) => { T.q.Set(q[0], q[1], q[2], q[3]); return T.q; };

    const staticBox = (hx, hy, hz, x, y, z, friction = 0.3) => {
        const s = new Jolt.BodyCreationSettings(new Jolt.BoxShape(new Jolt.Vec3(hx, hy, hz), 0.005), new Jolt.RVec3(x, y, z), new Jolt.Quat(0, 0, 0, 1), Jolt.EMotionType_Static, L_STATIC);
        s.mFriction = friction; s.mRestitution = 0.1; const b = bi.CreateBody(s); bi.AddBody(b.GetID(), Jolt.EActivation_DontActivate); Jolt.destroy(s); return b;
    };
    const floorLen = M.front - M.floorZ0;
    staticBox(M.halfW + 0.3, 0.5, floorLen / 2, 0, -0.5, (M.front + M.floorZ0) / 2, opts.floorFriction ?? 0.08);   // polished steel                     // the floor, ending at the open front edge
    for (const sx of [-1, 1]) staticBox(0.15, 2.5, floorLen / 2 + 0.3, sx * (M.halfW + 0.15), 2.5, (M.front + M.floorZ0) / 2);   // side walls
    const ph = M.pusherHalf;
    staticBox(M.halfW, 1.5, 0.15, 0, M.wallBottom + 1.5, M.wallZ);                                         // the back wall, just above the shelf
    const pusherSettings = new Jolt.BodyCreationSettings(new Jolt.BoxShape(new Jolt.Vec3(ph[0], ph[1], ph[2]), 0.005), new Jolt.RVec3(0, ph[1], pusherZAt(0)), new Jolt.Quat(0, 0, 0, 1), Jolt.EMotionType_Kinematic, L_MOVING);
    pusherSettings.mFriction = 0.3; const pusher = bi.CreateBody(pusherSettings); bi.AddBody(pusher.GetID(), Jolt.EActivation_Activate); Jolt.destroy(pusherSettings);

    const coinShape = new Jolt.CylinderShape(COIN.h / 2, COIN.r, opts.coinRound ?? 0.005);   // half-round rims: sharper (0.001) costs ~25% more solve time (deep GJK/EPA) and paid out less in the 30 s trace
    const chunkShape = new Jolt.CylinderShape(CHUNK * COIN.h / 2, COIN.r, 0.006);
    const pieces = [];                  // { kind: "coin"|"chunk", body, value, color, born } -- one per live dynamic body that is not a standing tower
    const towers = [];                  // { body, parts: [{ off: [x,y,z], color }], age, armed }
    let t = 0, steps = 0, won = 0, lost = 0, dropped = 0, shattered = 0, version = 0, frozenN = 0;
    const events = [];                  // drained by the caller: { type: "won"|"lost"|"drop"|"shatter"|"land", value, x, z, speed }

    function addDynamic(shape, mass, x, y, z, q, v, w, cast = false) {
        const s = new Jolt.BodyCreationSettings(shape, setP(x, y, z), setQ(q), Jolt.EMotionType_Dynamic, L_MOVING);
        s.mOverrideMassProperties = Jolt.EOverrideMassProperties_CalculateInertia; s.mMassPropertiesOverride.mMass = mass;
        s.mFriction = opts.coinFriction ?? 0.2; s.mRestitution = 0.15; s.mMotionQuality = cast && opts.linearCast !== false ? Jolt.EMotionQuality_LinearCast : Jolt.EMotionQuality_Discrete;   // continuous only for falling things (a pile of LinearCast coins costs more and gains nothing)
        const b = bi.CreateBody(s); Jolt.destroy(s);
        if (v) { T.v.Set(v[0], v[1], v[2]); T.w.Set(w ? w[0] : 0, w ? w[1] : 0, w ? w[2] : 0); bi.SetLinearAndAngularVelocity(b.GetID(), T.v, T.w); }
        bi.AddBody(b.GetID(), Jolt.EActivation_Activate); return b;
    }
    function bodyCount() { return pieces.length + towers.length; }
    function addCoin(x, y, z, q = [0, 0, 0, 1], v = null, w = null, color = null, cast = false) {
        if (bodyCount() >= LIMITS.pieces) return null;
        const p = { kind: "coin", body: addDynamic(coinShape, COIN.mass, x, y, z, q, v, w, cast), value: 1, color, born: t, landed: false, lastVy: 0 };
        pieces.push(p); version++; return p;
    }
    const prizeShapes = {};
    for (const k of PRIZE_KINDS) { const P = PRIZES[k]; prizeShapes[k] = P.shape === "cyl" ? new Jolt.CylinderShape(P.dims[1], P.dims[0], P.round) : new Jolt.BoxShape(new Jolt.Vec3(P.dims[0], P.dims[1], P.dims[2]), P.round); }
    function addPrize(kind, x, y, z, q = [0, 0, 0, 1], v = null, w = null, cast = true) {
        const P = PRIZES[kind]; if (!P) throw new Error("coinPusherSim: unknown prize " + kind);
        if (bodyCount() >= LIMITS.pieces) return null;
        const p = { kind: "prize", prize: kind, body: addDynamic(prizeShapes[kind], Math.min(P.mass, TOWER_MASS_MAX), x, y, z, q, v, w, cast), value: P.value, born: t, landed: false, lastVy: 0 };
        pieces.push(p); version++; return p;
    }
    /** Drop a prize like a coin, from above the shelf at x. */
    function dropPrize(kind, x) {
        const P = PRIZES[kind]; if (!P) throw new Error("coinPusherSim: unknown prize " + kind);
        const half = P.dims[0], lim = M.halfW - half - 0.05, xc = Math.max(-lim, Math.min(lim, x)), a = (rand() - 0.5) * (P.die ? 3 : 0.4), s = Math.sin(a / 2);
        const p = addPrize(kind, xc, M.dropY, M.dropZ, [s * 0.6, s * 0.4, s * 0.69, Math.cos(a / 2)], [(rand() - 0.5) * 0.3, -2, 0.4 + rand() * 0.4], [(rand() - 0.5) * (P.die ? 20 : 4), 0, (rand() - 0.5) * (P.die ? 20 : 4)]);
        if (p) events.push({ type: "prizeDrop", value: 0, prize: kind, x: xc, z: M.dropZ });
        return p;
    }
    /** Set a prize down on the floor pile at (x, z), from `lift` above the floor (it falls onto whatever is there). */
    function placePrize(kind, x, z, lift = 0.25) {
        const P = PRIZES[kind]; if (!P) throw new Error("coinPusherSim: unknown prize " + kind);
        const lim = M.halfW - P.dims[0] - 0.05; return addPrize(kind, Math.max(-lim, Math.min(lim, x)), lift + P.dims[1], z, [0, 0, 0, 1], null, null, true);
    }
    function removePiece(i) { const p = pieces[i]; if (p.frozen) frozenN--; bi.RemoveBody(p.body.GetID()); bi.DestroyBody(p.body.GetID()); pieces.splice(i, 1); version++; }

    /** Lay `n` coins flat in rows on the floor in front of the pusher and on its shelf, with a little jitter. */
    function fill(n) {
        const step = 2 * COIN.r + 0.012, cols = Math.floor((2 * M.halfW - 0.1) / step), z0 = pusherZAt(0) + ph[2] + 0.02;   // from the shelf front at t = 0: the pusher then sweeps a stroke into the pile
        let k = 0;
        for (let layer = 0; layer < 6 && k < n; layer++) {
            const off = layer % 2 ? step / 2 : 0, rows = Math.floor((M.front - 0.06 - z0 - COIN.r - off) / step) + 1;   // the front row overhangs the edge a little, as on a real machine
            for (let r = 0; r < rows && k < n; r++) for (let c = 0; c < cols - (layer % 2) && k < n; c++, k++) {
                const x = -M.halfW + 0.05 + COIN.r + off + c * step + (rand() - 0.5) * 0.01, z = z0 + COIN.r + off + r * step + (rand() - 0.5) * 0.01;
                addCoin(x, COIN.h / 2 + 0.001 + layer * (COIN.h + 0.002), z);
            }
        }
        // a layer on the shelf, between the back wall and the shelf's front at its retracted position
        const s0 = M.wallZ + 0.2, s1 = pusherZAt(0.75 * M.period) + ph[2] - 0.1;
        for (let r = 0; s0 + COIN.r + r * step + COIN.r < s1 && k < n; r++) for (let c = 0; c < cols && k < n; c++, k++)
            addCoin(-M.halfW + 0.05 + COIN.r + c * step, 2 * ph[1] + COIN.h / 2 + 0.002, s0 + COIN.r + r * step);
        return k;
    }

    /** Drop one coin from above the shelf at lateral position x (clamped to the machine), tumbling a little. */
    function drop(x) {
        const lim = M.halfW - COIN.r - 0.05, xc = Math.max(-lim, Math.min(lim, x));
        const a = (rand() - 0.5) * 0.6, ax = [rand() - 0.5, 0, rand() - 0.5], n = Math.hypot(ax[0], ax[2]) || 1, s = Math.sin(a / 2);
        const p = addCoin(xc, M.dropY, M.dropZ, [ax[0] / n * s, 0, ax[2] / n * s, Math.cos(a / 2)], [(rand() - 0.5) * 0.3, -2, 0.4 + rand() * 0.4], [(rand() - 0.5) * 6, 0, (rand() - 0.5) * 6], null, true);
        if (p) { dropped++; events.push({ type: "drop", value: 1, x: xc, z: M.dropZ }); }
        return p;
    }

    /**
     * Add a tower: `cols` = [{ x, z, chunks, color }] (offsets from the tower's centre, in units; chunks = stacks of CHUNK coins), placed with its
     * centre at (cx, cz), its base resting `lift` above the floor (default: on the top of whatever is there is not known -- the caller lifts it).
     */
    function addTower(cols, cx, cz, lift = 0.0) {
        const nParts = cols.reduce((a, c) => a + c.chunks, 0);
        if (!nParts) return null;
        if (bodyCount() + nParts >= LIMITS.pieces) return null;
        const hc = CHUNK * COIN.h, sc = new Jolt.StaticCompoundShapeSettings(), parts = [];
        const cs = new Jolt.CylinderShapeSettings(hc / 2, COIN.r, 0.006);
        for (const c of cols) for (let k = 0; k < c.chunks; k++) { const off = [c.x, hc / 2 + k * hc, c.z]; T.v.Set(off[0], off[1], off[2]); T.q.Set(0, 0, 0, 1); sc.AddShape(T.v, T.q, cs, 0); parts.push({ off, color: c.color || null }); }
        const shape = sc.Create().Get();
        const body = addDynamic(shape, Math.min(CHUNK * COIN.mass * nParts, TOWER_MASS_MAX), cx,   // capped: a body hundreds of times a coin's mass resting on coins makes the solver pop
            lift, cz, [0, 0, 0, 1], null, null, true);
        const tw = { body, parts, age: 0, armed: false }; towers.push(tw); version++; return tw;
    }

    function shatter(i) {
        const tw = towers[i], b = tw.body, P = b.GetPosition(), Q = b.GetRotation(), V = b.GetLinearVelocity(), W = b.GetAngularVelocity(), C = b.GetCenterOfMassPosition();
        const p = [P.GetX(), P.GetY(), P.GetZ()], q = [Q.GetX(), Q.GetY(), Q.GetZ(), Q.GetW()], v = [V.GetX(), V.GetY(), V.GetZ()], w = [W.GetX(), W.GetY(), W.GetZ()], com = [C.GetX(), C.GetY(), C.GetZ()];
        bi.RemoveBody(b.GetID()); bi.DestroyBody(b.GetID()); towers.splice(i, 1);
        for (const part of tw.parts) {
            const o = qrot(q, part.off), x = p[0] + o[0], y = p[1] + o[1], z = p[2] + o[2], r = [x - com[0], y - com[1], z - com[2]];
            const vp = [v[0] + w[1] * r[2] - w[2] * r[1], v[1] + w[2] * r[0] - w[0] * r[2], v[2] + w[0] * r[1] - w[1] * r[0]];
            const body = addDynamic(chunkShape, CHUNK * COIN.mass, x, y, z, q, vp, w, true);
            pieces.push({ kind: "chunk", body, value: CHUNK, color: part.color, born: t, landed: true, lastVy: 0 });
        }
        shattered++; version++; events.push({ type: "shatter", value: tw.parts.length, x: p[0], z: p[2] });
    }

    /** One fixed step of dt seconds (default 1/60), the collision solved in `sub` sub-steps (default 2). */
    function step(dt = 1 / 60, sub = 2) {
        t += dt; steps++;
        T.p.Set(0, ph[1], pusherZAt(t)); T.q.Set(0, 0, 0, 1); bi.MoveKinematic(pusher.GetID(), T.p, T.q, dt);
        ji.Step(dt, sub);
        // towers: arm once calm, then shatter when disturbed
        for (let i = towers.length - 1; i >= 0; i--) {
            const tw = towers[i], b = tw.body; tw.age += dt;
            const Q = b.GetRotation();
            const q = [Q.GetX(), Q.GetY(), Q.GetZ(), Q.GetW()];
            const P = b.GetPosition(), x = P.GetX(), y = P.GetY(), z = P.GetZ();
            if (!tw.armed) { if (tw.age >= TOWER_ARM_S) { tw.armed = true; tw.up = qrot(q, [0, 1, 0]); tw.home = [x, z]; } continue; }   // tilt and travel count from where it settled: a pile is not flat
            if (Math.hypot(x - tw.home[0], z - tw.home[1]) > SHATTER_MOVE || tiltOf(q, tw.up) > SHATTER_TILT || y < -0.2) shatter(i);
        }
        // pieces: landings (for the clink), wins and losses
        for (let i = pieces.length - 1; i >= 0; i--) {
            const p = pieces[i], P = p.body.GetPosition(), y = P.GetY();
            if (!p.landed) { const vy = p.body.GetLinearVelocity().GetY(); if (p.lastVy < -1.5 && vy > p.lastVy * 0.3) { p.landed = true; events.push({ type: "land", value: p.value, x: P.GetX(), z: P.GetZ(), speed: -p.lastVy, kind: p.kind === "prize" ? p.prize : p.kind }); } p.lastVy = vy; if (t - p.born > 3) p.landed = true; }
            if (y < M.lostY) {
                const front = P.GetZ() > M.front - 0.05, ev = { type: front ? "won" : "lost", value: p.value, x: P.GetX(), z: P.GetZ(), kind: p.kind === "prize" ? p.prize : p.kind };
                if (p.kind === "prize" && PRIZES[p.prize].die) { const Q = p.body.GetRotation(); ev.face = p.face || dieFace([Q.GetX(), Q.GetY(), Q.GetZ(), Q.GetW()]); if (PRIZES[p.prize].multiplier) ev.multiplier = ev.face; else ev.value = ev.face; }
                if (front) won += ev.value; else lost += ev.value; events.push(ev); removePiece(i);
            } else if (p.kind === "prize" && PRIZES[p.prize].die && y > 0 && P.GetZ() < M.front - 0.02) { const Q = p.body.GetRotation(); p.face = dieFace([Q.GetX(), Q.GetY(), Q.GetZ(), Q.GetW()]); }   // the face it showed on the table, not mid-tumble
        }
        for (let i = towers.length - 1; i >= 0; i--) if (towers[i].body.GetPosition().GetY() < M.lostY) shatter(i);
        if (freezeOn) freezeStep(dt);
    }

    const freezeOn = opts.freeze !== false, cell = FREEZE.near, hot = new Map(), frontMax = M.pusherZ + M.stroke + ph[2];
    const key = (ix, iz) => ix * 73856093 ^ iz * 19349663;
    function freezeStep(dt) {
        hot.clear();
        const mark = (x, z) => { const k = key(Math.floor(x / cell), Math.floor(z / cell)); let a = hot.get(k); if (!a) hot.set(k, (a = [])); a.push(x, z); };
        const nearHot = (x, z) => { const ix = Math.floor(x / cell), iz = Math.floor(z / cell); for (let dx = -1; dx <= 1; dx++) for (let dz = -1; dz <= 1; dz++) { const a = hot.get(key(ix + dx, iz + dz)); if (a) for (let j = 0; j < a.length; j += 2) if (Math.hypot(a[j] - x, a[j + 1] - z) < FREEZE.near) return true; } return false; };
        for (const p of pieces) {
            if (p.frozen) continue;
            const V = p.body.GetLinearVelocity(), W = p.body.GetAngularVelocity(), v = Math.hypot(V.GetX(), V.GetY(), V.GetZ()), w = Math.hypot(W.GetX(), W.GetY(), W.GetZ()), P = p.body.GetPosition();
            const x = P.GetX(), y = P.GetY(), z = P.GetZ();
            let moved = false;
            if (!p.anchor || (moved = Math.hypot(x - p.anchor[0], y - p.anchor[1], z - p.anchor[2]) > FREEZE.still_d)) { p.anchor = [x, y, z]; p.still = 0; } else p.still += dt;
            if (moved || v > FREEZE.hot_v || w > FREEZE.hot_w) mark(x, z);   // a coin being pushed along drifts past still_d: wake what lies ahead of it
        }
        for (const tw of towers) { const V = tw.body.GetLinearVelocity(); if (Math.hypot(V.GetX(), V.GetY(), V.GetZ()) > FREEZE.hot_v) { const P = tw.body.GetPosition(); for (const part of tw.parts) mark(P.GetX() + part.off[0], P.GetZ() + part.off[2]); } }
        for (const p of pieces) {
            const P = p.body.GetPosition(), x = P.GetX(), z = P.GetZ();
            if (p.frozen) { if (nearHot(x, z)) { bi.SetMotionType(p.body.GetID(), Jolt.EMotionType_Dynamic, Jolt.EActivation_Activate); p.frozen = false; p.still = 0; p.anchor = null; frozenN--; } continue; }
            if (p.still >= FREEZE.still_s && P.GetY() < FREEZE.shelfY && z > frontMax + FREEZE.reach && !nearHot(x, z)) { bi.SetMotionType(p.body.GetID(), Jolt.EMotionType_Static, Jolt.EActivation_DontActivate); p.frozen = true; frozenN++; }
        }
    }

    /**
     * Fill typed arrays for drawing: each of coins / chunks gets [x, y, z, qx, qy, qz, qw] per piece; standing towers' parts go into chunks too.
     * Returns { coins, chunks, colors } counts and fills `out.chunkColor` ([r, g, b] or -1 for the default) in chunk order.
     */
    function read(out) {
        let nc = 0, nk = 0, np = 0;
        const put = (arr, k, x, y, z, q) => { const o = k * 7; arr[o] = x; arr[o + 1] = y; arr[o + 2] = z; arr[o + 3] = q[0]; arr[o + 4] = q[1]; arr[o + 5] = q[2]; arr[o + 6] = q[3]; };
        for (const p of pieces) {
            const P = p.body.GetPosition(), Q = p.body.GetRotation(), q = [Q.GetX(), Q.GetY(), Q.GetZ(), Q.GetW()];
            if (p.kind === "coin") { if (nc < out.maxCoins) put(out.coins, nc++, P.GetX(), P.GetY(), P.GetZ(), q); }
            else if (p.kind === "prize") { if (out.prizes && np < out.maxPrizes) { out.prizes[np * 8] = PRIZE_KINDS.indexOf(p.prize); out.prizes.set([P.GetX(), P.GetY(), P.GetZ(), ...q], np * 8 + 1); np++; } }
            else if (nk < out.maxChunks) { out.chunkColor[nk] = p.color; put(out.chunks, nk++, P.GetX(), P.GetY(), P.GetZ(), q); }
        }
        for (const tw of towers) {
            const P = tw.body.GetPosition(), Q = tw.body.GetRotation(), q = [Q.GetX(), Q.GetY(), Q.GetZ(), Q.GetW()], p = [P.GetX(), P.GetY(), P.GetZ()];
            for (const part of tw.parts) { if (nk >= out.maxChunks) break; const o = qrot(q, part.off); out.chunkColor[nk] = part.color; put(out.chunks, nk++, p[0] + o[0], p[1] + o[1], p[2] + o[2], q); }
        }
        return { coins: nc, chunks: nk, prizes: np, pusherZ: pusherZAt(t) };
    }

    function stats() {
        return { t, steps, won, lost, dropped, shattered, pieces: pieces.length, coins: pieces.filter((p) => p.kind === "coin").length, chunks: pieces.filter((p) => p.kind === "chunk").length, prizes: pieces.filter((p) => p.kind === "prize").length,
            towers: towers.length, towerParts: towers.reduce((a, tw) => a + tw.parts.length, 0), awake: sys.GetNumActiveBodies(Jolt.EBodyType_RigidBody), frozen: frozenN, version };
    }
    function drainEvents() { return events.splice(0, events.length); }
    /** Run `seconds` of play with no drops, then zero the score and clear events: a fresh fill sheds its loose front coins before the player starts. */
    function settle(seconds = 3) { for (let k = 0, n = Math.round(seconds * 60); k < n; k++) step(1 / 60, 1); won = 0; lost = 0; events.length = 0; }
    function destroy() { Jolt.destroy(ji); }
    return { fill, settle, drop, dropPrize, placePrize, addTower, step, read, stats, drainEvents, destroy, get towers() { return towers; }, get pieces() { return pieces; } };
}

/**
 * Turn voxels into tower columns. `voxels` = [[ix, iy, iz, r, g, b], ...] (integer cells, y up, colours 0-1); keeps the top voxel's colour
 * per (ix, iz) column. The footprint is fitted inside `maxCols` columns along its longer side (columns one coin apart), each column's height
 * becomes stacks of CHUNK coins at the same aspect, and the whole is scaled down until it holds at most `maxChunks` stacks.
 */
export function voxelsToTower(voxels, { maxCols = 7, maxChunks = 220, aspect = 1 } = {}) {
    if (!voxels.length) return { cols: [], chunks: 0 };
    let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity, y0 = Infinity;
    for (const v of voxels) { x0 = Math.min(x0, v[0]); x1 = Math.max(x1, v[0]); z0 = Math.min(z0, v[2]); z1 = Math.max(z1, v[2]); y0 = Math.min(y0, v[1]); }
    const span = Math.max(x1 - x0, z1 - z0) + 1, pitch = 2 * COIN.r + 0.01, hc = CHUNK * COIN.h;
    for (let cols = Math.min(maxCols, span); cols >= 1; cols--) {
        const cell = span / cols, grid = new Map();
        for (const v of voxels) {
            const gx = Math.min(cols - 1, Math.floor((v[0] - x0) / cell)), gz = Math.min(cols - 1, Math.floor((v[2] - z0) / cell)), key = gx + "," + gz, top = v[1] - y0 + 1;
            const g = grid.get(key); if (!g || top > g.top) grid.set(key, { gx, gz, top, color: [v[3], v[4], v[5]] });
        }
        const unitH = pitch * aspect / cell;                         // a voxel's height in world units at this footprint
        const out = []; let total = 0;
        for (const g of grid.values()) { const chunks = Math.max(1, Math.round(g.top * unitH / hc)); out.push({ x: (g.gx - (cols - 1) / 2) * pitch, z: (g.gz - (cols - 1) / 2) * pitch, chunks, color: g.color }); total += chunks; }
        if (total <= maxChunks) return { cols: out, chunks: total };
    }
    return { cols: [], chunks: 0 };
}
