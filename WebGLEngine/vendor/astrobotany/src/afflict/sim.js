// Fire, ice and sickness on one plant, as a game sees them: a small stepped simulation over the plant's sap paths (network.js). No three.js,
// no Math.random, no clock, and only sums and roots, so every machine that takes the same steps gets the same plant.
//
//   const fire = createAffliction(grow({ family: 'oak', seed: 5 }), { kind: 'burn', seed: 1 })
//   fire.start([0, 0.1, 0.2]); fire.on('ash', e => ...); fire.step(1 / 60, { wind: 1, wet: 0 })
import { Rng } from '../core/rng.js'
import { rootOf } from '../families/editions.js'
import { AFFLICTIONS, resolveKind, STRAINS, susceptible } from './kinds.js'
import { NEAR, networkOf, patchAt } from './network.js'

const { max, min, floor, round, sqrt } = Math, clamp = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x, ramp = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t) }
/** Seconds of one inner step. step(dt) saves up and takes whole ones, so frame rate does not change the result. */
export const TICK = 0.05
/** Numbers per patch in state: char 0..1 (scorched .. burnt through; also the scars), fire 0..1, ice 0..1, sick 0..1, then gone 0..1 (burnt away or
 *  dropped), broken 0 or 1 (shattered off), warmth 0..1.. (what has soaked in before it catches), scar 0..1. */
export const STATE = 8, CHAR = 0, FIRE = 1, ICE = 2, SICK = 3, GONE = 4, BROKEN = 5, WARM = 6, SCAR = 7
const CALM_AIR = { wind: 0.3, direction: 0.4, wet: 0, temperature: null }

/**
 * createAffliction(meshData, { kind, strain, seed, pace = 1, from }) -> affliction.
 *   kind 'burn' | 'freeze' | 'infect'; strain: what moves in (STRAINS), or give the strain as the kind. from: what toJSON() returned.
 * .start(point | 'ground', r) begins at a point of the plant's own space (metres): it may be called again, anywhere, with another kind
 *   as .start(point, { kind, strain }). .step(dt, { wind 0..3, direction (radians), wet 0..1, temperature (C, or null for none) }) returns the
 *   events of that step. .cure(point, r) puts out, thaws and heals within r metres; without arguments, everywhere. .at(vertex) ->
 *   { char, fire, ice, sick, gone }. .shatter(point, r) breaks a frozen plant there: what grew out from there goes too. .share: { burnt, burning,
 *   frozen, sick, gone } 0..1 of the plant. .settled: nothing moves any more. .toJSON() to save it.
 */
export function createAffliction(d, options = {}) {
  const saved = options.from ?? null, seed = saved?.seed ?? options.seed ?? 1, pace = options.pace ?? saved?.pace ?? 1, net = networkOf(d), N = net.count, how = susceptible(d.genome), S = new Float32Array(N * STATE)
  let { kind, strain } = resolveKind(saved ?? options), t = 0, spare = 0, version = 1, live = [], isLive = new Uint8Array(N), wasShare = 0, said = {}, last = [], sprouted = new Uint8Array(N), resting = 0
  const calls = new Map(), rng = new Rng(`afflict:${rootOf(d.genome.family)}:${d.genome.seed}:${seed}`), luck = Float32Array.from({ length: N }, () => rng.next()), total = net.mass.reduce((a, b) => a + b, 0) || 1, H = net.height
  const wake = k => { if (!isLive[k]) { isLive[k] = 1; live.push(k) } resting = 0 }
  const point = k => [net.at[k * 3], net.at[k * 3 + 1], net.at[k * 3 + 2]]
  const emit = (type, k, more = {}) => { const e = { type, t: round(t * 1000) / 1000, kind, ...(strain ? { strain } : {}), at: k < 0 ? [0, 0, 0] : point(k), patch: k, ...more }; last.push(e); for (const f of calls.get(type) ?? []) f(e); for (const f of calls.get('*') ?? []) f(e); return e }

  // How each patch takes it, from how thick it is and what the species is made of.
  const thin = Float32Array.from({ length: N }, (_, k) => 1 - ramp(0.002, 0.03, net.thick[k])), last1 = Float32Array.from({ length: N }, (_, k) => 1.5 + 13 * ramp(0.001, 0.05, net.thick[k]) + luck[k] * 1.4) // seconds it burns for

  function start(at = 'ground', o = {}) {
    if (typeof o === 'number') o = { r: o }; if (o.kind || o.strain) ({ kind, strain } = resolveKind({ kind: o.kind ?? 'infect', strain: o.strain }))
    const r = o.r ?? net.cell * 1.1, list = []
    if (at === 'ground') { for (let k = 0; k < N; k++) if (net.low[k] <= net.floor && net.leaf[k] < 0.6) list.push(k); if (!list.length) list.push(patchAt(net, [0, 0, 0])) }
    else { const near = patchAt(net, at, k => !S[k * STATE + BROKEN]); if (near < 0) return []; for (let k = 0; k < N; k++) if (k === near || (net.at[k * 3] - at[0]) ** 2 + (net.at[k * 3 + 1] - at[1]) ** 2 + (net.at[k * 3 + 2] - at[2]) ** 2 < r * r) list.push(k); list.sort((a, b) => (a !== near) - (b !== near) || a - b) }
    const strong = o.strength ?? 1
    for (const k of list) { const j = k * STATE; if (S[j + BROKEN]) continue; if (kind === 'burn') { if (S[j + CHAR] < 0.9) S[j + WARM] = max(S[j + WARM], 1.05 * strong) } else if (kind === 'freeze') S[j + ICE] = max(S[j + ICE], 0.12 * strong); else S[j + SICK] = max(S[j + SICK], 0.12 * strong); wake(k) }
    // What resists says so at once, so a game can tell the player why.
    const h = kind === 'infect' ? how.infect[strain] : how[kind]; said = {}; wasShare = 0; version++
    emit(kind === 'burn' ? 'ignite' : kind, list[0], { how: h.how, why: h.why }); return list
  }

  function tick(env) {
    const dt = TICK * pace, wx = Math.cos(env.direction) * env.wind, wz = Math.sin(env.direction) * env.wind, wet = clamp(env.wet), H1 = how.burn, H2 = how.freeze, H3 = how.infect[strain ?? 'bloom'], T = STRAINS[strain ?? 'bloom'], hot = env.temperature === null || env.temperature === undefined ? 0 : max(0, env.temperature) / 30, cold = env.temperature === null || env.temperature === undefined ? 1 : clamp(1.2 - env.temperature / 25, 0.2, 1.6)
    const { first, to, long, over, overFirst, at, leaf, role, low } = net, n = live.length; let kept = 0
    // Each reads what its neighbours were before this tick, so the order they are looked at in does not matter.
    for (let q = 0; q < n; q++) {
      const k = live[q], j = k * STATE; if (S[j + BROKEN]) { isLive[k] = 0; continue }
      const f0 = S[j + FIRE], i0 = S[j + ICE], s0 = S[j + SICK]; let busy = false
      // ---- Fire. Warmth soaks in, it catches, burns its time, and goes out as coals.
      if (S[j + WARM] > 0 || f0 > 0) {
        const c = S[j + CHAR], burning = S[j + WARM] >= 1 && c < H1.cap && i0 < 0.35, wants = burning ? ramp(0, 0.12, c) * (1 - 0.72 * ramp(0.62, 1, c / H1.cap)) * (0.55 + 0.45 * thin[k]) * (1 - wet * 0.75) * (0.55 + 0.45 * min(1, H1.factor)) + 0.25 : 0
        S[j + FIRE] = clamp(f0 + (wants - f0) * min(1, dt * (wants > f0 ? 2.6 : 0.35 + thin[k] * 1.2)))
        if (burning) {
          S[j + CHAR] = min(H1.cap, c + dt / last1[k] * (0.5 + 0.5 * f0) * (0.6 + 0.4 * H1.factor)); if (c === 0) emit('spread', k, { fire: true })
          // The flame goes on: up most of all, with the wind, into what is thin, and into whatever hangs above it.
          const push = dt * f0 * 2 * H1.factor * (1 - wet * 0.8)
          for (let e = first[k]; e < first[k + 1]; e++) { const m = to[e], b = m * STATE; if (S[b + CHAR] >= H1.cap || S[b + BROKEN]) continue; const l = long[e] * net.cell || 1, up = (at[m * 3 + 1] - at[k * 3 + 1]) / l, blow = ((at[m * 3] - at[k * 3]) * wx + (at[m * 3 + 2] - at[k * 3 + 2]) * wz) / l; S[b + WARM] += push * max(0.12, 0.75 + up * 0.85 + blow * 0.5) * (0.72 + 0.6 * thin[m]) * (0.75 + luck[m] * 0.5) / (1 + S[b + ICE] * 5) / clamp(long[e], 0.6, 1.7); if (S[b + ICE] > 0) S[b + ICE] = max(0, S[b + ICE] - push * 0.5); wake(m) }
          for (let e = overFirst[k]; e < overFirst[k + 1]; e++) { const m = over[e], b = m * STATE; if (S[b + CHAR] >= H1.cap || S[b + BROKEN]) continue; S[b + WARM] += push * 0.55 * thin[m] * (0.5 + luck[m]); wake(m) }
          if (wet > 0.65 || H1.how === 'steams') S[j + WARM] = max(0, S[j + WARM] - dt * (wet * 0.5 + (H1.how === 'steams' ? 0.1 : 0))) // rain and its own water put it out
        } else S[j + WARM] = max(0, S[j + WARM] - dt * 0.05)
        // What is thin and burnt through is gone: it curls up, and drops.
        if (leaf[k] > 0.4 || thin[k] > 0.8) { const g = S[j + GONE], w = ramp(0.55, 1, S[j + CHAR]) * (leaf[k] > 0.4 ? 1 : 0.35); if (w > g) { S[j + GONE] = min(w, g + dt * 0.6); if (g < 0.8 && S[j + GONE] >= 0.8) emit('ash', k, { r: net.cell }) } }
        busy ||= burning || S[j + FIRE] > 0.004 || S[j + WARM] > 0.01
        if (f0 > 0.02 && S[j + FIRE] <= 0.02) { S[j + FIRE] = 0; emit('out', k) }
      }
      // ---- Ice. Runs quickest where it is thin and wet, thickens behind, and holds until it is thawed.
      if (i0 > 0) {
        const melt = hot * (0.05 + thin[k] * 0.06) + S[j + FIRE] * 0.8 + (H2.how === 'quenches' ? 0.045 : 0), grow = env.temperature > 4 ? 0 : kind === 'freeze' || env.temperature < 0 ? (0.1 + 0.16 * thin[k]) * H2.factor * cold * (1 + wet * 0.7) : 0
        S[j + ICE] = clamp(i0 + (i0 < H2.cap ? grow * dt : 0) - melt * dt, 0, 1); if (i0 >= 0.5 && S[j + ICE] < 0.12 && melt > grow) { S[j + SCAR] = max(S[j + SCAR], 0.35 * leaf[k] + 0.1); S[j + CHAR] = max(S[j + CHAR], 0.26 * leaf[k]); emit('thaw', k); wake(k) }
        if (i0 > 0.3 && grow > melt * 0.6) for (let e = first[k]; e < first[k + 1]; e++) { const m = to[e], b = m * STATE; if (S[b + BROKEN] || S[b + ICE] > i0) continue; if (S[b + ICE] === 0) wake(m); S[b + ICE] = min(i0, S[b + ICE] + dt * 0.55 * H2.factor * cold * (0.6 + 0.4 * thin[m]) * (0.5 + luck[m]) * (i0 - 0.3) / clamp(long[e], 0.6, 1.7)) }
        if (i0 < 0.55 && S[j + ICE] >= 0.55) emit('spread', k, { ice: true })
        if (S[j + FIRE] > 0 && S[j + ICE] > 0.35) { S[j + WARM] = 0 }
        busy ||= S[j + ICE] !== i0 || (i0 < H2.cap && grow > melt)
      }
      // ---- Sickness. Runs in the wood, up and out, and only then into the blades; sets growths behind it.
      if (s0 > 0) {
        const c = H3.cap * (0.86 + 0.14 * luck[k]), burnt = S[j + CHAR] > 0.6 || S[j + FIRE] > 0.3, grow = burnt ? -0.5 : (0.09 + 0.07 * luck[k]) * T.pace * H3.factor * (1 - S[j + ICE] * 0.9)
        S[j + SICK] = clamp(s0 + (s0 < c || grow < 0 ? grow * dt : 0), 0, 1)
        if (s0 > 0.22 && grow > 0 && S[j + SICK] <= c + 0.05) for (let e = first[k]; e < first[k + 1]; e++) { const m = to[e], b = m * STATE; if (S[b + BROKEN] || S[b + SICK] > s0 || S[b + CHAR] > 0.6) continue; const up = (at[m * 3 + 1] - at[k * 3 + 1]) / (long[e] * net.cell || 1); if (S[b + SICK] === 0) wake(m); S[b + SICK] = min(s0, S[b + SICK] + dt * 0.42 * T.pace * H3.factor * (1 - 0.45 * leaf[m]) * (0.8 + up * 0.3) * (0.35 + luck[m] * 1.1) * (1 + wet * 0.4) / clamp(long[e], 0.6, 1.7)) }
        if (!sprouted[k] && S[j + SICK] > 0.55) { sprouted[k] = 1; emit('sprout', k, { does: T.does, r: net.cell }) }
        busy ||= S[j + SICK] !== s0
      }
      if (S[j + SCAR] > 0 && i0 === 0 && s0 === 0 && f0 === 0) busy = busy || false
      if (busy) live[kept++] = k; else isLive[k] = 0
    }
    for (let q = n; q < live.length; q++) live[kept++] = live[q]; live.length = kept; t += TICK; version++
    if (!live.length) resting++; else resting = 0
  }

  let shareAt = -1, shares = null
  /** How much of the plant, by its skin: { burnt, burning, frozen, sick, gone, taken } 0..1. */
  function share() {
    if (shareAt === version) return shares; let c = 0, f = 0, i = 0, s = 0, g = 0, b = 0; for (let k = 0; k < N; k++) { const m = net.mass[k], j = k * STATE; c += m * S[j]; f += m * S[j + FIRE]; i += m * S[j + ICE]; s += m * S[j + SICK]; g += m * max(S[j + GONE], S[j + BROKEN]); b += m * S[j + BROKEN] }
    shareAt = version; return shares = { burnt: c / total, burning: f / total, frozen: i / total, sick: s / total, gone: g / total, broken: b / total, taken: (kind === 'burn' ? c : kind === 'freeze' ? i : s) / total }
  }

  const me = {
    get kind() { return kind }, get strain() { return strain }, seed, network: net, state: S, susceptible: how, start,
    /** Goes up whenever state changed. */ get version() { return version }, get time() { return t }, get settled() { return !live.length }, get share() { return share() },
    /** Events of the last step. */ get events() { return last },
    step(dt, env = {}) {
      last = []; const e = { ...CALM_AIR, ...env }; if (e.temperature > 4 && !live.length && share().frozen > 0.001) for (let k = 0; k < N; k++) if (S[k * STATE + ICE] > 0) wake(k) // it has turned warm
      if (!live.length) { t += dt; return last } spare += min(dt, 1); let guard = 24
      while (spare >= TICK - 1e-9 && guard--) { spare -= TICK; tick(e) }
      const now = share().taken; for (const mark of [0.25, 0.5, 0.75, 0.9]) if (wasShare < mark && now >= mark) emit('taken', -1, { share: mark }); wasShare = max(wasShare, now)
      if (!live.length && !said.done) { said.done = 1; emit('settled', -1, { share: now }) } return last
    },
    /** Put out, thaw and heal within r metres of a point, or everywhere. What was burnt stays burnt; what was only touched keeps a scar. */
    cure(p = null, r = Infinity) {
      let n = 0, first1 = -1; for (let k = 0; k < N; k++) {
        const j = k * STATE; if (p && (net.at[k * 3] - p[0]) ** 2 + (net.at[k * 3 + 1] - p[1]) ** 2 + (net.at[k * 3 + 2] - p[2]) ** 2 > r * r) continue; const hurt = max(S[j + SICK], S[j + ICE] * 0.6, S[j + FIRE], S[j + CHAR]); if (hurt < 0.01 && !S[j + WARM]) continue
        if (S[j + SICK] > 0.3) { S[j + SCAR] = max(S[j + SCAR], S[j + SICK] * 0.8); S[j + CHAR] = max(S[j + CHAR], 0.2 * S[j + SICK]) } if (S[j + ICE] > 0.5) S[j + SCAR] = max(S[j + SCAR], 0.4 * leafy(k)); if (S[j + CHAR] > 0.25) S[j + SCAR] = max(S[j + SCAR], S[j + CHAR])
        S[j + FIRE] = S[j + ICE] = S[j + SICK] = S[j + WARM] = 0; sprouted[k] = 0; n += hurt > 0.01; if (first1 < 0 && hurt > 0.01) first1 = k
      }
      live = live.filter(k => { const j = k * STATE, on = S[j + FIRE] > 0 || S[j + ICE] > 0 || S[j + SICK] > 0 || S[j + WARM] > 0; if (!on) isLive[k] = 0; return on })
      if (n) { version++; last = []; emit('cure', first1, { patches: n }); wasShare = share().taken } return n
    },
    /** Grow back what burnt or broke off, a share at a time: 1 makes it whole. */
    regrow(amount = 1) { for (let k = 0; k < N; k++) for (const c of [CHAR, GONE, SCAR, BROKEN]) { const j = k * STATE + c; S[j] = c === BROKEN ? amount >= 1 ? 0 : S[j] : max(0, S[j] - amount) } version++ },
    /** Break it where it is frozen: the patches near the point, and all that grew out from them. Returns their numbers, or none when it is not brittle there. */
    shatter(p, r = net.cell * 1.6) {
      const near = patchAt(net, p, k => !S[k * STATE + BROKEN]); if (near < 0 || S[near * STATE + ICE] < 0.5) return []
      const hit = new Uint8Array(N); hit[near] = 1; for (let k = 0; k < N; k++) if (S[k * STATE + ICE] > 0.5 && (net.at[k * 3] - net.at[near * 3]) ** 2 + (net.at[k * 3 + 1] - net.at[near * 3 + 1]) ** 2 + (net.at[k * 3 + 2] - net.at[near * 3 + 2]) ** 2 < r * r) hit[k] = 1
      // Along the sap from the ground, everything fed through a broken patch comes down with it.
      const order = Array.from({ length: N }, (_, k) => k).sort((a, b) => net.rise[a] - net.rise[b] || a - b); for (const k of order) if (net.feed[k] >= 0 && hit[net.feed[k]] && net.low[k] > net.floor) hit[k] = 1
      const out = []; for (let k = 0; k < N; k++) if (hit[k] && !S[k * STATE + BROKEN]) { S[k * STATE + BROKEN] = 1; S[k * STATE + GONE] = 1; out.push(k) }
      version++; last = []; emit('shatter', near, { patches: out, share: share().broken, r }); return out
    },
    /** What a vertex of the mesh is going through, 0..1 each, smoothed over the patches around it. */
    at(v) { const o = { char: 0, fire: 0, ice: 0, sick: 0, gone: 0, scar: 0 }; for (let q = 0; q < NEAR; q++) { const w = net.share[v * NEAR + q] / 65535, j = net.ids[v * NEAR + q] * STATE; if (!w) continue; o.char += S[j] * w; o.fire += S[j + 1] * w; o.ice += S[j + 2] * w; o.sick += S[j + 3] * w; o.gone += S[j + 4] * w; o.scar += S[j + SCAR] * w } return o },
    /** Hear every event of one type, or '*'. Returns a function that stops it. */
    on(type, f) { if (!calls.has(type)) calls.set(type, new Set()); calls.get(type).add(f); return () => calls.get(type).delete(f) },
    /** Only what differs from a healthy plant. createAffliction(sameMesh, { from: json }) goes on from there. */
    toJSON() { const patches = []; for (let k = 0; k < N; k++) { const j = k * STATE; let any = false; for (let c = 0; c < STATE; c++) if (S[j + c]) any = true; if (any) patches.push([k, sprouted[k], ...Array.from(S.subarray(j, j + STATE))]) } return { v: 1, kind, ...(strain ? { strain } : {}), seed, pace, t, spare, patches, live: [...live], count: N } },
  }
  const leafy = k => 0.4 + 0.6 * net.leaf[k]
  if (saved) { if (saved.count !== N) throw new Error('createAffliction: saved on another mesh (another plant, or another detail)'); t = saved.t; spare = saved.spare; for (const [k, flags, ...v] of saved.patches) { S.set(v, k * STATE); sprouted[k] = flags } for (const k of saved.live) wake(k); wasShare = share().taken }
  return me
}
export { AFFLICTIONS, STRAINS }
