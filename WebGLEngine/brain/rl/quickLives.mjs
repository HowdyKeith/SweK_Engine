// WebGLEngine/brain/rl/quickLives.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// THE SAME TRAININGS, SOONER: the compass and homing flies, the scenes they see, the odours through the projection neurons and the pinball tables, each worked out another way to the same bit. Nothing here
// decides anything: a thing that is not one of these, or that cannot be had here, is handed back as it came. tools/ship/quickLives-selfcheck.mjs holds every one beside the plain way, and the gates that
// pin earlier rounds' files go on holding them: no scene was edited for this.
//
//   quickFly(fly)        a fly that flies as `fly` does, its two long loops in WebAssembly (brain/rl/compassQuick.cpp), for any CompassFly that sees and learns as that class does, also inside a fly that
//                        wraps it in `inner` (the homing flies). The one given is not changed, and the two share no state from the next life's start. What it learned is read at `w`, a copy. Else `fly`.
//   quickView(env)       the same environment, its ring neurons' activity with each landmark's angle worked out once (CompassEnv's view and the typed scenes'; the mixed one's two as well)
//   quickOdours(env)     the same environment, its Kenyon cells chosen without sorting all of them (PnOdorEnv and what extends it, unless it chooses another way)
//   quickly(opts)        trainDockES's or evaluate's options with envFactory and policyFactory giving these, and the same fly and scene again from call to call where it is one of these: evaluate() gives every
//                        fly its weights anew and every life begins with reset(seed), which sets all of it. `opts` is not changed.
//   COMPASS_SHA, COMPASS_WASM   the first 16 hex digits of the sha-256 of the source it was built from, and the built file as text
// BUILD (clang 18, from brain/rl; an --export for each function in the source's extern "C"; then put the base64 and the source's sha below):
//   clang++ --target=wasm32 -O3 -ffp-contract=off -msimd128 -mbulk-memory -fno-builtin -nostdlib -fno-exceptions -fno-rtti -Wl,--no-entry -Wl,--strip-all -Wl,--export=... -o compassQuick.wasm compassQuick.cpp
// Pure: no I/O, no clock, no Math.random.
"use strict";
import { CompassFly, NE, ANGLE, BUMP } from "./compassFly.mjs";
import { CompassEnv, NR, GOAL, CLOCK, KR, PREF, wrap } from "./compassEnv.mjs";
import { TypedCompassEnv, TypedHomeEnv } from "./typedSceneEnv.mjs";
import { MixedHomeTrainEnv } from "./mixedHomeTrainEnv.mjs";
import { PnOdorEnv } from "./pnOdorEnv.mjs";
import { quickPinball } from "../pinball/pinballQuick.mjs";

export const COMPASS_SHA = "1b9f714d4852f8dc";
const ROW = 48, pref = Float64Array.from(PREF), own = CompassFly.prototype;

let built;   // undefined: not tried; null: cannot be had here
const moduleOf = () => { if (built === undefined) try { built = new WebAssembly.Module(Uint8Array.from(atob(COMPASS_WASM), (c) => c.charCodeAt(0))); } catch { built = null; } return built; };
/** See the header. */
export function quickFly(fly) {
    if (!fly || typeof fly !== "object") return fly;
    if (fly.inner) { const inner = quickFly(fly.inner); if (inner === fly.inner) return fly; const q = Object.create(fly); q.inner = inner; return q; }
    if (!(fly instanceof CompassFly) || fly._see !== own._see || fly._learn !== own._learn || fly._fresh !== own._fresh || !moduleOf()) return fly;
    const X = new WebAssembly.Instance(built).exports, at = (p, n) => new Float64Array(X.memory.buffer, p, n), now = at(X.nowAt(), NR * ROW), first = at(X.firstAt(), NR * ROW), seen = at(X.seenAt(), NR), sums = at(X.sumsAt(), ROW), bump = at(X.bumpAt(), ROW);
    const lay = (from, to) => { for (let k = 0; k < NE; k++) for (let j = 0; j < NR; j++) to[j * ROW + k] = from[k * NR + j]; };
    lay(fly.w0, first); lay(fly.w, now);
    const q = Object.create(fly); q.phi = fly.phi; q._v = new Float64Array(NE);
    Object.defineProperty(q, "w", { get() { const w = new Float64Array(NE * NR); for (let k = 0; k < NE; k++) for (let j = 0; j < NR; j++) w[k * NR + j] = now[j * ROW + k]; return w; } });
    q._fresh = () => X.fresh();
    q._see = (o) => { for (let j = 0; j < NR; j++) seen[j] = o[j]; X.see(); for (let k = 0; k < NE; k++) q._v[k] = sums[k]; };
    q._learn = (o, a, b) => { for (let k = 0; k < NE; k++) bump[k] = Math.exp(BUMP * (Math.cos(ANGLE[k] - q.phi) - 1)); X.learn(a, b); };
    return q;
}
/** One set of landmarks seen from a heading, by every ring neuron or by those of class g. */
const look = (o, marks, th, cls, g) => { for (const m of marks) { const at = wrap(m.az - th), s = m.s; for (let j = 0; j < NR; j++) if (cls === null || cls[j] === g) o[j] += s * Math.exp(KR * (Math.cos(at - pref[j]) - 1)); } };
function plainView() { const o = new Float64Array(NR + 2); look(o, this.marks, this.th, null, 0); o[GOAL] = this.goal; o[CLOCK] = this.t; return o; }
function typedView() {
    const sets = this.sets; if (!sets) return plainView.call(this);
    const o = new Float64Array(NR + 2), cls = this.cls, seen = sets.map((marks) => marks.map((m) => wrap(m.az - this.th)));
    for (let j = 0; j < NR; j++) { const g = cls[j], marks = sets[g], at = seen[g]; let v = 0; for (let n = 0; n < marks.length; n++) v += marks[n].s * Math.exp(KR * (Math.cos(at[n] - pref[j]) - 1)); o[j] = v; }
    o[GOAL] = this.goal; o[CLOCK] = this.t; return o;
}
/** See the header. */
export function quickView(env) {
    if (env && env.constructor === MixedHomeTrainEnv) { quickView(env.envs.type); quickView(env.envs.all); return env; }
    const view = env && env._obs; if (view === CompassEnv.prototype._obs) env._obs = plainView; else if (view && (view === TypedCompassEnv.prototype._obs || view === TypedHomeEnv.prototype._obs)) env._obs = typedView;
    return env;
}
/** See the header. */
export function quickOdours(env) {
    if (!(env instanceof PnOdorEnv) || env.kcsOf !== PnOdorEnv.prototype.kcsOf) return env;
    const lists = env.byPn.map((l) => ({ k: Int32Array.from(l, (e) => e[0]), n: Float64Array.from(l, (e) => e[1]) })), some = new Float64Array(env.nk);
    env.kcsOf = (g) => {
        const inp = env.input, { pnGlom, nk, k: most } = env; inp.fill(0);
        for (let p = 0; p < lists.length; p++) { const gi = pnGlom[p]; if (gi < 0 || !(g[gi] > 0)) continue; const a = g[gi], { k, n } = lists[p]; for (let i = 0; i < k.length; i++) inp[k[i]] += a * n[i]; }
        let c = 0; for (let k = 0; k < nk; k++) if (inp[k] > 0) some[c++] = inp[k];
        const out = []; if (c <= most) { for (let k = 0; k < nk; k++) if (inp[k] > 0) out.push(k); return out; }
        const sorted = some.subarray(0, c).sort(), least = sorted[c - most]; let ties = 0; for (let i = c - most; i < c && sorted[i] === least; i++) ties++;   // of those level with the last to fire, the lowest numbers fire
        for (let k = 0; k < nk; k++) if (inp[k] > least || (inp[k] === least && ties-- > 0)) out.push(k);
        return out;
    };
    return env;
}
/** See the header. */
export function quickly(opts) {
    const out = { ...opts }, { envFactory, policyFactory } = opts, envs = new Map(); let fly = null;
    if (envFactory) out.envFactory = (o = {}) => {
        const key = JSON.stringify(o); if (envs.has(key)) return envs.get(key);
        const env = envFactory(o), known = env._obs === CompassEnv.prototype._obs || env._obs === TypedCompassEnv.prototype._obs || env._obs === TypedHomeEnv.prototype._obs || env.constructor === MixedHomeTrainEnv;
        if (known) { quickView(env); envs.set(key, env); } else if (env instanceof PnOdorEnv) { const was = env.kcsOf; quickOdours(env); if (env.kcsOf !== was) envs.set(key, env); } else if ("sim" in env) quickPinball(env);
        return env;
    };
    if (policyFactory) out.policyFactory = (d) => { if (fly) return fly; const p = policyFactory(d), q = quickFly(p); if (q !== p) fly = q; return q; };
    return out;
}
const COMPASS_WASM = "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";
export { COMPASS_WASM };
