// WebGLEngine/main/worldTools.mjs -- 2026-12-30 -- OUT OF main.js: window.splat, the particle, molecule and window loaders, the screens and the builder.
//
// Moved as it stood, word for word, its comments with it; only the path of an import() is one folder longer. main.js calls each function in the very place where its lines were, once, as it
// starts, and hands over by name what they lean on. What main.js changes later, or has not made yet, stands behind "main", which reads and sets the variable itself.
// Gate: tools/ship/mainParts-selfcheck.mjs. To read main.js as the one text it was: mainText() in tools/ship/mainText.mjs.

export function worldTools1({ _activeSplats, avatarRegistry, blindWeights, camera, centroid, chooseShot, codropsDrift, DEFAULT_LIMITS, describeSource, disintegrate, duel, fetchWithProgress, flyShell, fromShaderConvention, gl, GRAVITY, handWeights, launchAngles, launchShell, leadMoving, LICENCE_TEXTS, LIMITS_PROVENANCE, liquefyElement, makeTransitionPass, maxRange, maxRangeDrag, parseSplatFile, parseTransition, parseWgsl, PATTERN_NAMES, PATTERNS, reachable, REACHED_SOURCES, selfieGallery, sensitivity, series, SEVERITY_NAMES, severityOf, solve, solveElevation, SplatRenderer, spreadRadius, stepStars, untunedWeights, validateTransition, validateWgsl, WGSL_LIMITS, writePly, writeSplat }) {
window.splat = {
    /** Load a .ply or .splat from a URL and add to the world. */
    load: async (url, opts = {}) => {
        console.log("[splat] loading", url);
        // v4199 -- *** THIS REPORTED NOTHING AT ALL UNTIL NOW. *** A .ply is routinely tens of megabytes and
        // the only feedback was the console line above, then silence until it either appeared or did not.
        // net/fetchProgress.js streams the body and reports what has arrived; ui/localModelRun.js's
        // progressLine() turns that into a line WITHOUT inventing a percentage when the server's
        // Content-Length cannot be compared to the decoded bytes it counts.
        const got = await fetchWithProgress(url, {
            cache: "no-store", file: url,
            onProgress: opts.onProgress || ((ev) => {
                if (ev.total) console.log(`[splat] ${((ev.loaded / ev.total) * 100).toFixed(0)}% (${ev.loaded} of ${ev.total} bytes)`);
                else console.log(`[splat] ${ev.loaded} bytes -- ${ev.totalUnknownBecause}`);
            }),
        });
        if (!got.ok) throw new Error(`splat fetch failed: ${got.status} ${url}`);
        const buf = got.bytes.buffer.slice(got.bytes.byteOffset, got.bytes.byteOffset + got.bytes.byteLength);
        const parsed = parseSplatFile(buf, url);
        console.log(`[splat] parsed ${parsed.count} gaussians from ${url}; bbox center=`, parsed.bbox.center, "size=", parsed.bbox.size);
        const sr = new SplatRenderer(gl, parsed);
        if (opts.position) sr.position = opts.position.slice();
        else {
            // Drop ~10 units in front of the camera at eye height by default
            sr.position = [
                (camera.position?.x ?? 0),
                (camera.position?.y ?? 5),
                (camera.position?.z ?? 0) - 10,
            ];
        }
        if (typeof opts.scale === "number") sr.scale = opts.scale;
        _activeSplats.push(sr);
        console.log(`[splat] added at`, sr.position, `scale=${sr.scale}. ${_activeSplats.length} active`);
        return sr;
    },
    /**
     * v358 — add an already-parsed splat struct directly (skipping
     * .ply fetch/decode). Use with engine/splatGenerator.js outputs
     * or any compatible struct: {count, positions, scales, quats,
     * colors, opacities, bbox}.
     */
    add: (splat, opts = {}) => {
        if (!splat || typeof splat.count !== "number" || !splat.positions) {
            throw new Error("splat.add: expects {count, positions, scales, quats, colors, opacities, bbox}");
        }
        const sr = new SplatRenderer(gl, splat);
        sr.position = opts.position ? opts.position.slice() : [
            (camera.position?.x ?? 0),
            (camera.position?.y ?? 5),
            (camera.position?.z ?? 0) - 10,
        ];
        if (typeof opts.scale === "number") sr.scale = opts.scale;
        _activeSplats.push(sr);
        console.log(`[splat] added inline ${splat.count} gaussians at`, sr.position, `scale=${sr.scale}. ${_activeSplats.length} active`);
        return sr;
    },
    // v1014 — BAKE a loaded splat to a compact, recentered, height-normalized
    // point set {positions, colors, count} (downsampled to maxPoints). Reusable:
    // feed it back via splat.add, or hand it to the avatar room as a grabbable.
    bake: (src, opts = {}) => {
        let sr = src;
        if (src == null) sr = _activeSplats[_activeSplats.length - 1];      // most recent
        else if (typeof src === "number") sr = _activeSplats[src];
        const sp = sr && sr.splat;
        if (!sp || !sp.positions) { console.warn("[splat] bake: no loaded splat to bake"); return null; }
        const N = sp.count || (sp.positions.length / 3 | 0);
        const maxN = Math.max(64, opts.maxPoints || 2000);
        const stride = Math.max(1, Math.floor(N / maxN));
        const outN = Math.floor(N / stride);
        let cx = 0, cy = 0, cz = 0, mnY = Infinity, mxY = -Infinity;
        for (let j = 0, i = 0; j < outN; j++, i += stride) {
            const y = sp.positions[i * 3 + 1];
            cx += sp.positions[i * 3]; cy += y; cz += sp.positions[i * 3 + 2];
            if (y < mnY) mnY = y; if (y > mxY) mxY = y;
        }
        cx /= outN; cy /= outN; cz /= outN;
        const s = 1 / ((mxY - mnY) || 1);                                   // height → ~1 unit
        const pos = new Float32Array(outN * 3), col = new Float32Array(outN * 3);
        for (let j = 0, i = 0; j < outN; j++, i += stride) {
            pos[j * 3]     = (sp.positions[i * 3]     - cx) * s;
            pos[j * 3 + 1] = (sp.positions[i * 3 + 1] - cy) * s;
            pos[j * 3 + 2] = (sp.positions[i * 3 + 2] - cz) * s;
            if (sp.colors) { col[j * 3] = sp.colors[i * 3]; col[j * 3 + 1] = sp.colors[i * 3 + 1]; col[j * 3 + 2] = sp.colors[i * 3 + 2]; }
            else { col[j * 3] = 0.7; col[j * 3 + 1] = 0.8; col[j * 3 + 2] = 0.95; }
        }
        console.log(`[splat] baked ${outN} of ${N} gaussians (stride ${stride})`);
        return { positions: pos, colors: col, count: outN };
    },
    // v1014 — bake the current splat + drop it into the avatar room (the KPop
    // panel diorama) as a grabbable the avatar can fetch. splat.bakeToRoom().
    bakeToRoom: (opts = {}) => {
        const baked = window.splat.bake(opts.src, opts);
        if (!baked) return null;
        const ifr = document.querySelector('iframe[src*="avatarstage"]');
        if (!ifr || !ifr.contentWindow) { console.warn("[splat] bakeToRoom: the avatar panel isn\'t open (pip.show())"); return baked; }
        ifr.contentWindow.postMessage({ type: "grab:add", splat: { positions: baked.positions, colors: baked.colors }, x: (typeof opts.x === "number" ? opts.x : -0.35) }, "*");
        console.log("[splat] baked splat handed to the avatar room as a grabbable");
        return baked;
    },
    /**
     * v4195 -- WRITE a loaded splat back out as .ply or .splat. The export half: until now this tree could
     * read four splat formats and produce none of them, so a scene loaded here could never leave.
     *
     * *** COLOUR IS THE ONE FIELD THAT DOES NOT SURVIVE A ROUND TRIP, AND IT IS WORTH SAYING SO HERE. ***
     * engine/splatParser.js CLAMPS f_dc to a displayable 0..1 on the way in, so a splat whose coefficient
     * saturated cannot be recovered: 0.5 + SH_C0 * 9.0 clamps to 1.0, and the inverse of 1.0 is 1.773.
     * Measured on the gate's fixture: 1.5e-7 worst error where the colour did not saturate, 7.23 where it
     * did. Position, scale, rotation and opacity are byte-exact. Higher SH bands were never read at all
     * (f_rest_*, 45 floats a splat), so they are not written either -- this exports what it imported.
     */
    save: (src, opts = {}) => {
        let sr = src;
        if (src == null) sr = _activeSplats[_activeSplats.length - 1];
        else if (typeof src === "number") sr = _activeSplats[src];
        const sp = (sr && sr.splat) || sr;
        if (!sp || !sp.positions || !sp.quats) { console.warn("[splat] save: no loaded splat with a shader-convention struct"); return null; }
        const gaussians = fromShaderConvention(sp);
        const fmt = (opts.format || "ply").toLowerCase();
        const bytes = fmt === "splat" ? writeSplat(gaussians)
                                      : writePly(gaussians, { format: opts.plyFormat || "binary_little_endian" });
        console.log(`[splat] wrote ${gaussians.length} gaussians as .${fmt} (${bytes.length} bytes)`);
        if (opts.download !== false && typeof document !== "undefined") {
            const a = document.createElement("a");
            a.href = URL.createObjectURL(new Blob([bytes], { type: "application/octet-stream" }));
            a.download = opts.name || `swek-splat.${fmt}`;
            a.click();
            setTimeout(() => URL.revokeObjectURL(a.href), 10000);
        }
        return bytes;
    },
    list: () => _activeSplats.slice(),
    clear: () => {
        for (const sp of _activeSplats) {
            try { sp.dispose(); } catch {}
        }
        _activeSplats.length = 0;
        console.log("[splat] cleared all");
    },
    remove: (sr) => {
        const i = _activeSplats.indexOf(sr);
        if (i >= 0) {
            try { sr.dispose(); } catch {}
            _activeSplats.splice(i, 1);
        }
    },
};
console.log("[SPLAT] ready — drop a .ply/.splat: splat.load('http://.../scene.ply')");

// v4199 — DOM DISINTEGRATION. ui/domToTexture.js rasterises a live subtree (v4120, and it refused
// html2canvas by name); ui/domDisintegrate.js samples that into ui/gestureVfx.js's own particles, colour and
// all. Console: domFx.disintegrate(document.querySelector('#someHud')).
window.domFx = {
    /** @returns { particles, canvas, why } -- `why` is non-null ONLY when the list is empty, so an empty
     *  result names its cause instead of being a silent nothing. */
    disintegrate: async (el, opts = {}) => {
        const target = typeof el === "string" ? document.querySelector(el) : el;
        if (!target) { console.warn("[domFx] no such element:", el); return null; }
        const out = await disintegrate(target, opts);
        if (!out.particles.length) console.warn("[domFx] no particles —", out.why);
        else console.log(`[domFx] ${out.particles.length} particles from`, target);
        return out;
    },

    // v4202 — LIQUEFY. render/liquefyModel.mjs holds a displacement field that REMEMBERS: strokes push
    // pixels, and the push decays back to nothing. Every other displacement in this engine — the five
    // radial shaders of v4196 among them — recomputes itself from `time` and animates forever. This one
    // settles, and PROVES it has settled: lq.probe() is !isQuiet(field), which is exactly the
    // level-triggered source engine/frameDirty.js wants. Console: domFx.liquefy('#hud').
    liquefy: async (el, opts = {}) => {
        const target = typeof el === "string" ? document.querySelector(el) : el;
        if (!target) { console.warn("[domFx] no such element:", el); return null; }
        const out = await liquefyElement(target, opts);
        if (!out.liquefy) { console.warn("[domFx] no liquefy —", out.why); return out; }
        target.parentNode?.insertBefore(out.canvas, target.nextSibling);
        console.log(`[domFx] liquefy ready on a ${out.canvas.width}x${out.canvas.height} canvas — drag it. ` +
                    `lq.probe() is the frameDirty source; lq.destroy() removes every listener.`);
        return out;
    },
};
console.log("[DOMFX] ready — domFx.disintegrate('#hud') turns an element into coloured particles, " +
            "domFx.liquefy('#hud') lets you smudge one");

// v4201 — INVERT ANY PURE FUNCTION. math/inverseSolve.mjs finds inputs that produce a wanted output, using
// only evaluations — no derivative required, which is the whole point: nothing else in this engine has one
// written down. Idea from bijection/g9 (MIT), whose trick is that a draw function becomes draggable.
//
//   solveFor(([r, g]) => [r * 0.299 + g * 0.587], [0.5], [0, 0])   // which r,g hit that luma?
window.solveFor = (fn, target, start, opts = {}) => {
    if (typeof fn !== "function") { console.warn("[solve] first argument must be a function"); return null; }
    const r = solve(fn, target, start, opts);
    // *** THE RESIDUAL AND THE DEAD INPUTS ARE REPORTED, NOT JUST THE ANSWER. *** A solver that printed only
    // `x` would read as authoritative when it had stopped at a local minimum, and would say nothing about an
    // input that moved no output at all — which is tools/roundhouse/knobLiveness.mjs's "moves nothing", here
    // as a number rather than a verdict.
    const dead = r.sensitivity.map((v, i) => (v === 0 ? i : -1)).filter((i) => i >= 0);
    console.log(`[solve] ${r.ok ? "solved" : "DID NOT SOLVE"} — ${r.why}; residual ${r.residual.toExponential(3)} after ${r.iterations} iterations`);
    console.log("[solve] x =", r.x, " sensitivity =", r.sensitivity);
    if (dead.length) console.log(`[solve] input(s) ${dead.join(", ")} moved NOTHING — they are not part of this answer`);
    return r;
};
window.sensitivityOf = (fn, at) => sensitivity(fn, at);
console.log("[SOLVE] ready — solveFor(fn, target, start) inverts any pure function; sensitivityOf(fn, at) says which inputs matter");

// v4203 — THE READ-AND-NOT-TAKEN REGISTER, REACHABLE. world/reachedLicences.mjs shipped at v4198 and
// nothing but its own gate imported it, so the one fact it exists to preserve — "we looked at this and
// chose not to vendor it, and here is why" — was unreadable without opening a source file. It is the
// counterpart to world/orrery.mjs, which can only see what WAS taken because its evidence is a file on disk.
//   licences.list()        every source, its licence posture and what (if anything) was taken
//   licences.quote(id)     a licence text with the URLs it was read from and its sha256
//   licences.drift()       the codrops finding: one licence restated, not two
window.licences = {
    list: () => {
        for (const e of REACHED_SOURCES) console.log(`  [${severityOf(e)} ${SEVERITY_NAMES[severityOf(e)]}] ${describeSource(e)}`);
        console.log(`[licences] ${REACHED_SOURCES.length} sources read and not vendored. ` +
                    `Severity is how FAR the restriction reaches, not how bad it is.`);
        return REACHED_SOURCES;
    },
    quote: (id) => {
        const q = LICENCE_TEXTS[id];
        if (!q) { console.warn("[licences] no such quotation:", id, "— try:", Object.keys(LICENCE_TEXTS).join(", ")); return null; }
        console.log(`[licences] ${id} — ${q.words} words, sha256 ${q.sha256.slice(0, 12)}, read ${q.retrieved}`);
        console.log(q.text);
        console.log("[licences] read it yourself:", q.sourceUrls.join("  "));
        return q;
    },
    drift: () => { const d = codropsDrift(); console.log("[licences]", d.verdict, d); return d; },
};
console.log("[LICENCES] ready — licences.list() shows every source read and not vendored, with why");

// v4204 — GL TRANSITION SPEC v1. A conforming transition is `vec4 transition(vec2 uv)` and may use
// progress, ratio, getFromColor(uv) and getToColor(uv) without declaring them; the host supplies all four.
// That is the whole portability story: the shader never binds a texture, so it cannot know whether it is
// running over two videos, two DOM rasterisations or two framebuffers. The spec and the validator were
// taken from gl-transitions (MIT); none of its 100 shaders were.
//   transitions.check(glsl)          what is wrong with it, before you spend a compile on it
//   transitions.make(gl, glsl)       a pass, or a refusal that says why
//   transitions.describe(glsl)       author, licence, and the parameters with their defaults
window.transitions = {
    check: (glsl) => {
        const problems = validateTransition(glsl);
        if (!problems.length) console.log("[transitions] conforms");
        else for (const p of problems) console.warn("[transitions] " + p);
        return problems;
    },
    make: (gl, glsl, opts = {}) => {
        const pass = makeTransitionPass(gl, glsl, opts);
        if (pass.error) console.warn("[transitions] " + pass.error + "\n  " + pass.problems.join("\n  "));
        return pass;
    },
    describe: (glsl) => {
        const t = parseTransition(glsl);
        console.log(`[transitions] ${t.meta.name || "unnamed"} by ${t.meta.author || "unknown"} (${t.meta.license || "no licence declared"})`);
        for (const p of t.params) console.log(`    ${p.type} ${p.name} = ${p.default === null ? "(supplied by the host)" : p.default}`);
        return t;
    },
};
console.log("[TRANSITIONS] ready — transitions.check(glsl) validates against the GL Transition spec before you compile it");

// v4205 — SHELLS. A projectile that FALLS: gravity, quadratic drag, and a launch solution with its two
// roots. For any reachable target there are normally TWO elevations that hit it — a FLAT one that arrives
// fast, and a LOB that goes high and drops steeply — and picking between them is the whole tactical content
// of a gun. They meet at maximum range, which is how you know you are at the edge of it.
//   shells.solve(range, rise, speed)     both elevations, or null when nothing reaches
//   shells.fire(range, rise, speed, o)   fly it and report where it actually lands
//   shells.envelope(speed, {drag})       the real max range, which drag cuts by more than half
//   shells.lead(sp, sv, tp, tv, speed)   aim from a MOVING shooter at a moving target
window.shells = {
    solve: (range, rise = 0, speed = 100, g = GRAVITY) => {
        const a = launchAngles(range, rise, speed, g);
        if (!a) { console.warn(`[shells] ${range} m is out of range at ${speed} m/s — max is ${maxRange(speed, rise, g).toFixed(1)} m`); return null; }
        const D = 180 / Math.PI;
        console.log(`[shells] flat ${(a.flat * D).toFixed(2)}° · lob ${(a.lob * D).toFixed(2)}°` + (a.grazing ? " · GRAZING, the roots have met" : ""));
        return a;
    },
    fire: (range, rise = 0, speed = 100, opts = {}) => {
        const a = launchAngles(range, rise, speed, opts.gravity || GRAVITY);
        if (!a) { console.warn("[shells] out of range"); return null; }
        const e = opts.prefer === "lob" ? a.lob : a.flat;
        const r = flyShell({ vx: speed * Math.cos(e), vy: speed * Math.sin(e) }, { groundY: rise, ...opts });
        console.log(`[shells] landed ${r.landed} at ${r.x.toFixed(2)} m after ${r.t.toFixed(2)} s, apex ${r.apex.toFixed(1)} m (wanted ${range} m)`);
        return r;
    },
    envelope: (speed = 100, opts = {}) => {
        const m = maxRangeDrag(speed, opts);
        console.log(`[shells] reach ${m.range.toFixed(1)} m at ${(m.elevation * 180 / Math.PI).toFixed(2)}°` +
                    (opts.drag ? ` — vacuum would say ${maxRange(speed).toFixed(1)} m, so drag takes ${(100 * (1 - m.range / maxRange(speed))).toFixed(1)}%` : " (vacuum, exact)"));
        return m;
    },
    reachable,
    solveElevation,
    lead: (sp, sv, tp, tv, speed) => {
        const r = leadMoving(sp, sv, tp, tv, speed);
        if (!r) { console.warn("[shells] no intercept — the target outruns the shell"); return null; }
        console.log(`[shells] intercept in ${r.t.toFixed(3)} s, aim ${r.aim.map((x) => x.toFixed(1)).join(", ")}`);
        return r;
    },
};
console.log("[SHELLS] ready — shells.solve(range) gives both launch angles; shells.envelope(v,{drag}) the real reach");

// v4206 — TWO GUNNERY BRAINS, ONE OCEAN. Each scores every unknown cell with a weight vector — the same
// shape brain/csTacticsPolicy.js uses for "which enemy does the brain shoot first?" — and fires a REAL
// shell, whose scatter comes from the trajectory rather than from a fudge factor.
//
// The measured finding is a negative one and worth knowing: density and hunt carry the whole result, while
// the ballistics-derived aim feature is worth nothing outside the noise. Knowing where the ship probably is
// beats knowing where the shell will certainly go.
//   naval.duel(seed)           one reproducible duel, hand policy vs blind
//   naval.series(n)            a record over n games, with the mean salvos each
//   naval.ablate(n)            what each feature is worth, against a measured noise floor
window.naval = {
    duel: (seed = 1, opts = {}) => {
        const d = duel(handWeights(), blindWeights(), seed, { v: 12.5, aimError: 2, ...opts });
        console.log(`[naval] seed ${seed}: hand ${d.a.salvos} salvos (${d.a.hits} hits, ${d.a.wasted} wasted) · ` +
                    `blind ${d.b.salvos} · winner ${d.winner}`);
        return d;
    },
    series: (games = 50, opts = {}) => {
        const s = series(handWeights(), blindWeights(), { games, v: 12.5, aimError: 2, ...opts });
        console.log(`[naval] ${games} games — hand ${s.meanSalvosA.toFixed(1)} salvos, blind ${s.meanSalvosB.toFixed(1)}, ${s.a}/${games} wins`);
        return s;
    },
    ablate: (games = 40, opts = {}) => {
        const H = handWeights(), o = { games, v: 12.5, aimError: 2, ...opts };
        const means = [1, 101, 201, 301].map((seed0) => series(H, H, { ...o, seed0 }).meanSalvosA);
        const mu = means.reduce((a, b) => a + b) / means.length;
        const sd = Math.sqrt(means.reduce((a, b) => a + (b - mu) ** 2, 0) / (means.length - 1));
        console.log(`[naval] noise floor ${(2 * sd).toFixed(1)} salvos (sd ${sd.toFixed(2)} across ${means.length} blocks) — read every delta against this`);
        const out = {};
        for (const [name, w] of [["density", { ...H, wDensity: 0 }], ["hunt", { ...H, wHunt: 0 }],
                                 ["aim", { ...H, wAim: 1.5 }], ["parity", { ...H, wParity: 0.35 }]]) {
            let t = 0;
            for (const seed0 of [1, 101, 201]) { const s = series(H, w, { ...o, seed0 }); t += s.meanSalvosB - s.meanSalvosA; }
            out[name] = t / 3;
            console.log(`[naval]   ${name.padEnd(8)} ${(t / 3).toFixed(1).padStart(6)} salvos  ${Math.abs(t / 3) > 2 * sd ? "REAL" : "within noise"}`);
        }
        return { floor: 2 * sd, ...out };
    },
    handWeights, blindWeights, untunedWeights, chooseShot,
};
console.log("[NAVAL] ready — naval.series() duels two gunnery brains; naval.ablate() says which features actually matter");

// v4207 — WGSL CONFORMANCE, in the same mould as v4204's GL Transition check: read the shader, check it
// against the contract, refuse it BEFORE a compile is spent. Sharper here than for GLSL, because WGSL can
// only be compiled by a live WebGPU device — so a shader in this repository was, statically, unchecked.
// It found three: scan.wgsl, mb-scan-blocks.wgsl and fused-single-workgroup.wgsl each ask for
// @workgroup_size(1024), four times the default maxComputeInvocationsPerWorkgroup, and nothing in this tree
// ever passes requiredLimits.
//   wgsl.check(src)          what is wrong with it, against the recorded default limits
//   wgsl.check(src, limits)  ...or against a real device's, e.g. wgsl.check(src, device.limits)
//   wgsl.limits()            the recorded defaults AND how they were sourced, which is the honest half
window.wgsl = {
    check: (src, limits) => {
        const problems = validateWgsl(src, limits ? { limits } : {});
        if (!problems.length) console.log("[wgsl] conforms" + (limits ? " against the limits you passed" : " against the recorded defaults"));
        else for (const p of problems) console.warn("[wgsl] " + p);
        return problems;
    },
    parse: (src) => {
        const p = parseWgsl(src);
        for (const e of p.entryPoints) console.log(`[wgsl] @${e.stage} ${e.name}` + (e.workgroupSize ? ` workgroup_size ${JSON.stringify(e.workgroupSize)}` : ""));
        for (const b of p.bindings) console.log(`[wgsl]   @group(${b.group}) @binding(${b.binding}) ${b.addressSpace}${b.access ? "," + b.access : ""} ${b.name}: ${b.type}`);
        return p;
    },
    limits: () => {
        console.log("[wgsl] recorded defaults:", DEFAULT_LIMITS);
        console.warn(`[wgsl] provenance: ${LIMITS_PROVENANCE.source} — verified against spec: ${LIMITS_PROVENANCE.verifiedAgainstSpec}, ` +
                     `against a device: ${LIMITS_PROVENANCE.verifiedAgainstDevice}. ${LIMITS_PROVENANCE.why}`);
        // v4407 -- THIS LINE USED TO ADVERTISE A CAPABILITY THE FRONT DOOR DID NOT USE. It printed "this
        // browser HAS WebGPU" and main.js reached no WebGPU code at all: measured with the tree's own
        // resolver, 692 modules reached and not one of gfx/device.js, render/tslSource.mjs, the six TSL
        // modules, ui/orreryPost.mjs or ui/webrtxBrowser.js. It now points at the door that does use it, and
        // it distinguishes WITHHELD from ABSENT, because navigator.gpu being undefined means both.
        if (navigator.gpu) console.log("[wgsl] this browser HAS WebGPU — window.gfx.open() opens it, and " +
            LIMITS_PROVENANCE.checkWith + " compares these numbers against it");
        else console.log("[wgsl] no navigator.gpu here — window.gfx.why() says whether that is your BROWSER " +
            "or your ADDRESS, which have different fixes");
        return { DEFAULT_LIMITS, LIMITS_PROVENANCE };
    },
    cannotDo: () => { for (const l of WGSL_LIMITS) console.log("[wgsl] LIMIT: " + l); return WGSL_LIMITS; },
};
console.log("[WGSL] ready — wgsl.check(src) validates WGSL without a GPU; wgsl.limits() says where its numbers came from");

// ---- v4407: THE FRONT DOOR REACHES THE DEVICE -----------------------------------------------------------------
//
// gfx/frontDoor.mjs is imported LAZILY, which is main.js's own idiom (123 other await import() sites) and is
// what keeps the cost at zero for a session that never asks. The reach is still real: tools/ship/moduleRefs.mjs
// counts a dynamic import as a route, so the import graph now runs main.js -> gfx/frontDoor.mjs -> gfx/device.js
// where before it stopped at main.js.
//
// WHAT IT DELIBERATELY DOES NOT DO: replace the render path. The default renderer is untouched. This is a door,
// on the pattern window.fire and window.repoTerrain already use, because on the origin the engine ships from
// there is no WebGPU to render with -- and a round that rerouted the front door before saying that out loud
// would make the LAN worse to fix the localhost.
window.gfx = {
    /** Open the device and report honestly. Returns the door's verdict; safe to call twice. */
    open: async (opts = {}) => {
        const d = await import("../gfx/frontDoor.mjs");
        const r = await d.open(opts);
        console.log("[gfx] " + (r.ready ? "backend " + r.backend : "no device") +
                    (r.why ? " — " + r.why : " — WebGPU present and used"));
        return r;
    },
    /** Why the better backend did not answer, in the terms that fix it. Opens the door if it is shut. */
    why: async () => {
        const d = await import("../gfx/frontDoor.mjs");
        const r = d.status() || await d.open();
        console.log("[gfx] origin " + (r.origin && r.origin.origin) + " secure=" + (r.origin && r.origin.secure));
        console.log("[gfx] webgpu is " + (r.state && r.state.webgpu) + ", webgl2 is " + (r.state && r.state.webgl2));
        if (r.why) console.log("[gfx] " + r.why);
        return r;
    },
    /** The origin verdict alone -- no adapter asked for, which is the order that stops v4118's mistake. */
    origin: async () => (await import("../gfx/frontDoor.mjs")).originVerdict(window),
};
console.log("[gfx] ready — window.gfx.open() reaches gfx/device.js; window.gfx.why() names the ADDRESS when " +
            "that is the reason rather than the machine");

// v4209 — FIREWORKS AS SHELLS. A firework is ONE ballistic object (v4205) that flies, decides a moment, and
// becomes many. Every star is then a ballistic body of its own, which is what lets a crossette break AGAIN —
// something a spawn-at-a-point particle system cannot express. The stars inherit the shell's velocity, so a
// rising shell carries the whole flower up with it instead of leaving a decal pinned in the air.
//   fireworks.launch(speed, opts)   fly a shell and burst it; reports if it never reached its fuse altitude
//   fireworks.patterns()            the six shell types and what makes each different
//   fireworks.sky(n)                n shells at assorted speeds, for a console-side show
window.fireworks = {
    launch: (speed = 55, opts = {}) => {
        const r = launchShell([0, 0, 0], [opts.drift ?? 0, speed, 0], { pattern: "peony", altitude: 40, ...opts });
        if (!r.burstAt) { console.warn("[fireworks] no burst — " + r.why); return r; }
        console.log(`[fireworks] ${opts.pattern || "peony"} burst at ${r.burstAt.y.toFixed(1)} m after ${r.burstAt.t.toFixed(2)} s ` +
                    `— ${r.stars.length} stars, apex ${r.apex.toFixed(1)} m`);
        if (r.shortOfFuse) console.warn(`[fireworks] it never reached its ${opts.altitude ?? 40} m fuse: short by ${r.shortBy.toFixed(1)} m, so it burst at apex`);
        return r;
    },
    step: stepStars,
    patterns: () => {
        for (const n of PATTERN_NAMES) {
            const p = PATTERNS[n];
            console.log(`[fireworks] ${n.padEnd(14)} ${String(p.n).padStart(3)} stars · ${p.speed} m/s · ${p.life}s life · drag ${p.drag}` +
                        (p.breakAfter ? ` · breaks into ${p.breakInto} at ${p.breakAfter}s` : ""));
        }
        return PATTERN_NAMES;
    },
    sky: (n = 5, opts = {}) => {
        const out = [];
        for (let i = 0; i < n; i++) {
            const pattern = PATTERN_NAMES[i % PATTERN_NAMES.length];
            out.push(window.fireworks.launch(45 + i * 6, { pattern, drift: (i - n / 2) * 3, ...opts }));
        }
        return out;
    },
    centroid, spreadRadius,
};
console.log("[FIREWORKS] ready — fireworks.launch() flies a real shell; fireworks.patterns() lists the six");

// v1016 — clean-house avatar registry. Survives a .glb going missing: the
// requested avatar's rename + saved rotation are kept (keyed by url, never
// clobbered by the fallback rig), and re-apply when the file returns.
//   avatarRegistry.setName(url, "Cesium")   name it (shows on the diorama overlay)
//   avatarRegistry.listMissing()            which avatars are currently 404'ing
//   avatarRegistry.recheck()                drop the file back, then call this to reload in place
window.avatarRegistry = Object.assign(avatarRegistry, {
    recheck() {
        const ifr = document.querySelector('iframe[src*="avatarstage"]');
        if (ifr && ifr.contentWindow) { ifr.contentWindow.postMessage({ type: "remount" }, "*"); console.log("[avatarRegistry] recheck \u2014 remounting the KPop diorama"); }
        else console.warn("[avatarRegistry] recheck: open the KPop Listener panel first");
        return avatarRegistry.listMissing();
    },
});
console.log("[avatarRegistry] ready \u2014 rename/recheck a missing avatar: avatarRegistry.setName(url,name) / .recheck()");

// v1018 — selfie gallery: the avatar diorama (single or duo) posts each captured
// pose up here; store it (downscaled) and let window.selfieGallery.open() browse.
window.selfieGallery = selfieGallery;
window.addEventListener("message", (e) => {
    const m = e && e.data;
    if (m && m.type === "selfie:captured" && m.dataURL) {
        Promise.resolve(selfieGallery.add(m.dataURL, { scene: m.scene })).then(() => {
            try { document.querySelector('iframe[src*="avatarstage"]')?.contentWindow?.postMessage({ type: "selfie:saved", count: selfieGallery.count() }, "*"); } catch {}
        });
    } else if (m && m.type === "selfie:openGallery") { try { selfieGallery.open(); } catch {} }
});
console.log("[selfieGallery] ready \u2014 tap the avatar camera; browse with selfieGallery.open()");
}

export function worldTools2({ _p3dRenderer, analyzeMesh, camera, chunkStreamer, decodeP3D, getMaterialRegistry, getSharedPoolStats, main, mountDoomModePanel, showQcBadge, world }) {

/**
 * Default placement: ~10 units in front of the camera at eye height.
 * Same convention as window.splat.load.
 */
function _p3dDefaultPosition(opts) {
    if (opts.position) return opts.position.slice();
    return [
        (camera.position?.x ?? 0),
        (camera.position?.y ?? 5),
        (camera.position?.z ?? 0) - 10,
    ];
}

window.p3d = {
    /** Load a .p3d binary from a URL and add as a world entity. */
    load: async (url, opts = {}) => {
        console.log("[p3d] loading", url);
        const r = await fetch(url, { cache: "no-store" });
        if (!r.ok) throw new Error(`p3d fetch failed: ${r.status} ${url}`);
        const buf = await r.arrayBuffer();
        const decoded = decodeP3D(buf);   // throws on bad magic
        console.log(`[p3d] parsed ${decoded.numVerts} verts / ${decoded.numFaces} tris from ${url}`);
        const id = _p3dRenderer.add({
            mesh: { vertices: decoded.vertices, indices: decoded.indices },
            position: _p3dDefaultPosition(opts),
            rotation: opts.rotation ?? 0,
            scale:    opts.scale    ?? 1,
            color:    opts.color    ?? [0.55, 0.85, 0.65],
            name:     opts.name     ?? url.split("/").pop(),
        });
        console.log(`[p3d] added id=${id} at`, _p3dRenderer.entities.find(e => e.id === id).position);
        // v357 — QC analysis after a successful load
        if (opts.skipQc !== true) {
            analyzeMesh(decoded.vertices, decoded.indices)
                .then(qc => {
                    try { showQcBadge(`p3d:${url.split("/").pop()}`, qc, getSharedPoolStats()); }
                    catch (e) { console.warn("[meshQc] badge display failed:", e?.message ?? e); }
                })
                .catch(e => console.warn("[meshQc] analysis failed:", e?.message ?? e));
        }
        return id;
    },
    /** Add an already-parsed mesh ({vertices, indices}) — bypasses fetch. */
    add: (mesh, opts = {}) => {
        const id = _p3dRenderer.add({
            mesh,
            position: _p3dDefaultPosition(opts),
            rotation: opts.rotation ?? 0,
            scale:    opts.scale    ?? 1,
            color:    opts.color    ?? [0.55, 0.85, 0.65],
            name:     opts.name     ?? `inline-${Date.now()}`,
        });
        console.log(`[p3d] added inline mesh id=${id} (${mesh.vertices.length / 3} verts / ${mesh.indices.length / 3} tris)`);
        // v357 — opportunistic mesh QC in a worker. Auto-display badge
        // unless opts.skipQc is true. The Promise rejects silently so
        // QC failures never block the render path.
        if (opts.skipQc !== true) {
            analyzeMesh(mesh.vertices, mesh.indices)
                .then(qc => {
                    try { showQcBadge(`p3d:${opts.name || `id-${id}`}`, qc, getSharedPoolStats()); }
                    catch (e) { console.warn("[meshQc] badge display failed:", e?.message ?? e); }
                })
                .catch(e => console.warn("[meshQc] analysis failed:", e?.message ?? e));
        }
        return id;
    },
    list:   () => _p3dRenderer.list(),
    clear:  () => { const n = _p3dRenderer.clear(); console.log(`[p3d] cleared ${n}`); return n; },
    remove: (id) => { const ok = _p3dRenderer.remove(id); console.log(`[p3d] remove(${id}) = ${ok}`); return ok; },
    update: (id, patch) => _p3dRenderer.update(id, patch),
    /** v354 — { drawn, culled, total } from the last render call */
    getCullStats: () => _p3dRenderer.getCullStats(),
};
console.log("[P3D] ready — load a .p3d: p3d.load('http://127.0.0.1:8188/view?filename=mesh.p3d')");

// v359 — direct console access to the mesh QC analyzer for testing
window.meshQc = {
    analyze: (positions, indices) => analyzeMesh(positions, indices),
    show:    (name, qc) => showQcBadge(name, qc, getSharedPoolStats()),
    poolStats: () => getSharedPoolStats(),
};

// v359 — world seed console API. Inspect / change the seed that
// CaveCarver + BiomeDecorPool (+ future generators) share. Set or
// regenerate, then reload to apply.
window.worldSeed = (async () => {
    const mod = await import("../engine/worldSeed.js");
    return {
        get:        () => mod.getWorldSeed(),
        set:        (n) => mod.setWorldSeed(n),
        regenerate: () => mod.regenerateSeed(),
    };
})();
// Resolve immediately so `worldSeed.get()` works after a tick
window.worldSeed.then(api => { window.worldSeed = api; });

// v362 — voice translation console API. Direct text-to-text translate
// via LibreTranslate, plus speech synthesis convenience.
//   await voice.translate("hello", "en", "es") → "hola"
//   voice.speak("hola", "es-ES")
window.voice = (async () => {
    const mod = await import("../engine/voiceTranslator.js");
    return {
        translate: (text, from, to, opts = {}) =>
            mod.translateText({ text, from, to, ...opts }).then(r => r.translation),
        speak:     (text, lang) => mod.speak({ text, lang }),
        detectUiLang: () => mod.detectUiLang(),
        showPanel: () => window._voiceTranslate?.show?.(),
        hidePanel: () => window._voiceTranslate?.hide?.(),
    };
})();
window.voice.then(api => { window.voice = api; });

// v365 — WAD parsing console API. Drop a WAD file via fetch+arrayBuffer
// and inspect it. Used by the v366 voxelizer + v367 texture extraction.
//   const buf = await fetch("/freedoom1.wad").then(r => r.arrayBuffer())
//   wad.parse(buf) → { magic, numLumps, lumps, maps }
//   wad.listMaps(wadFile) → ["E1M1", "E1M2", ...]
//   wad.dumpMap(wadFile, "E1M1") → { vertices, sectors, things, ... }
window.wad = (async () => {
    const mod = await import("../tools/wadLoader.js");
    const vox = await import("../tools/wadVoxelizer.js");
    const tex = await import("../tools/wadTextures.js");
    const wtex = await import("../tools/wadWallTextures.js");
    const mat = await import("../tools/wadMaterialPresets.js");
    const things = await import("../tools/wadThings.js");
    const wadThingSpawner = await import("../tools/wadThingSpawner.js");   // v412
    const sprites = await import("../tools/wadSprites.js");
    const thingSprites = await import("../tools/wadThingSprites.js");
    const billboards = await import("../tools/wadBillboards.js");
    const paletteSwap = await import("../tools/wadPaletteSwap.js");
    const animTex     = await import("../tools/wadAnimatedTextures.js");
    const sectorFx    = await import("../tools/wadSectorEffects.js");
    const wallAtlas   = await import("../tools/wadWallAtlas.js");
    return {
        parse:    (buf) => mod.WAD.parse(buf),
        parseMap: (wadFile, name, opts) => mod.WAD.parseMap(wadFile, name, opts),
        listMaps: (wadFile) => mod.WAD.listMaps(wadFile),
        dumpMap:  (wadFile, name) => mod.WAD.dumpMap(wadFile, name),
        THING_TYPES: mod.THING_TYPES,
        voxelize: (parsedMap, opts = {}) => {
            const result = vox.voxelizeWadMap(world, parsedMap, opts);
            if (opts.movecamera !== false && result.playerStart && window.camera) {
                if (window._safeMoveCamera) {
                    window._safeMoveCamera(window.camera,
                        result.playerStart.x,
                        result.playerStart.y,
                        result.playerStart.z);
                } else {
                    window.camera.position.x = result.playerStart.x;
                    window.camera.position.y = result.playerStart.y;
                    window.camera.position.z = result.playerStart.z;
                }
            }
            console.log(`[wad.voxelize] ${parsedMap.name}: ${result.wallVoxelsWritten} wall voxels, ${result.floorVoxelsWritten} floor voxels, ${result.textureLookups ?? 0} texture lookups`);
            return result;
        },
        voxelizeWadMap: vox.voxelizeWadMap,
        buildSectorPolys: vox.buildSectorPolys,
        pointInPolygon:   vox.pointInPolygon,
        palette:    (wadFile, idx) => tex.extractPalette(wadFile, idx ?? 0),
        colormap:   (wadFile) => tex.extractColormap(wadFile),
        listFlats:  (wadFile) => tex.listFlats(wadFile),
        flat:       (wadFile, name, pal) => tex.extractFlat(wadFile, name, pal),
        allFlats:   (wadFile, pal) => tex.extractAllFlats(wadFile, pal),
        walls:      (wadFile) => tex.locateWallTextures(wadFile),
        wallTexture:      (wadFile, name, pal) => wtex.decodeWallTexture(wadFile, name, pal ?? tex.extractPalette(wadFile, 0)),
        allWallTextures:  (wadFile, pal) => wtex.decodeAllWallTextures(wadFile, pal ?? tex.extractPalette(wadFile, 0)),
        wallTextureNames: (wadFile) => wtex.listWallTextureNames(wadFile),
        decodePatch:      wtex.decodePatch,
        defaultWallMaterial:  mat.defaultWallMaterial,
        defaultFloorMaterial: mat.defaultFloorMaterial,
        materials:             mat.WAD_DEFAULT_MATERIALS,
        things:           (parsedMap, opts) => things.thingsToPlacements(parsedMap, opts),
        thingsByKind:     (parsedMap, opts) => things.groupPlacementsByKind(things.thingsToPlacements(parsedMap, opts)),
        // v412 (WAD round) — spawn a map's MONSTER things as live kaiju.
        // Doom monster placements become an actual kaiju encounter on the
        // voxelized geometry, reusing the engine's entity rendering + AI
        // instead of a separate Doom sprite pass.
        //   const p = wad.things(map, { includeSpawns:false });
        //   wad.spawnThingsAsKaiju(p, { maxKaiju: 24 });
        //   wad.previewThingSpawn(p);   // → { total, byKind, byLabel }
        spawnThingsAsKaiju: (placements, opts) =>
            wadThingSpawner.spawnWadThingsAsKaiju(placements, main.kaijuManager, opts),
        previewThingSpawn:  (placements, opts) =>
            wadThingSpawner.previewWadThingSpawn(placements, opts),
        monsterToKaijuMap:  wadThingSpawner.getMonsterMap,
        thingHistogram:   (parsedMap, opts) => things.thingHistogram(parsedMap, opts),
        classifyThing:    things.classifyThing,
        THING_FLAG:       things.THING_FLAG,
        // v380 — sprite lump decoding. Reuses v377's picture format parser.
        //   wad.spriteNames(wadFile)                              → ["TROO", "POSS", ...]
        //   wad.spriteFrame(wadFile, "TROO", "A", 1, pal)        → {width, height, rgba}
        //   wad.spriteSet(wadFile, "TROO", pal)                    → Map<"A1", {...}>
        //   wad.spriteAnim(wadFile)                                  → {TROO:["A","B",...], ...}
        //   wad.spriteForThing(3001)                                  → "TROO"
        spriteNames:    sprites.listSpriteNames,
        spriteFrame:    (wadFile, name, frame, rotation, pal) =>
                          sprites.decodeSpriteFrame(wadFile, name, frame, rotation,
                                                       pal ?? tex.extractPalette(wadFile, 0)),
        spriteSet:      (wadFile, name, pal) =>
                          sprites.decodeSpriteSet(wadFile, name, pal ?? tex.extractPalette(wadFile, 0)),
        spriteAnim:     sprites.spriteAnimationMap,
        parseSpriteName: sprites.parseSpriteName,
        spriteForThing:  thingSprites.thingSpriteName,
        listThingSpriteMap: thingSprites.listThingSpriteMap,
        // v393 — billboard manager for sprite rendering.
        //   const bm = wad.createBillboardManager();
        //   wad.bulkRegisterSprites(bm, wadFile);
        //   bm.spawnFromPlacements(wad.things(map), wad.spriteForThing,
        //                            { unitsPerVoxel: 16 });
        //   ...each frame: bm.prepareFrame(window.camera) → quad list
        BillboardManager: billboards.BillboardManager,
        createBillboardManager: (opts) => new billboards.BillboardManager(opts),
        bulkRegisterSprites: (bm, wadFile, pal) => {
            const decoder = (name, frame, rot) =>
                sprites.decodeSpriteFrame(wadFile, name, frame, rot,
                                             pal ?? tex.extractPalette(wadFile, 0));
            const names = sprites.listSpriteNames(wadFile);
            const { registeredCount } = billboards.registerWadSprites(
                decoder, names, { manager: bm });
            // The helper builds its own manager; we want frames in
            // the caller's. Re-register via the supplied bm instead.
            let n = 0;
            for (const name of names) {
                for (const f of "ABCDEFGHIJKLMNOPQRSTUVWXYZ") {
                    for (let r = 0; r <= 8; r++) {
                        const data = decoder(name, f, r);
                        if (data) { bm.registerFrame(name, f, r, data); n++; }
                    }
                }
            }
            return n;
        },
        // v394 — PLAYPAL → engine material swap. The voxelize
        // material picker can route texture names → a representative
        // palette color, giving Doom maps the Doom palette without
        // pixel-perfect texture atlasing.
        //   const pal = wad.palette(wadFile);
        //   const mats = wad.paletteToMaterials(pal, 100);   // 256 materials at ids 100..355
        //   const lookup = wad.buildFlatColorLookup(wadFile, pal, 100);
        //   wad.voxelize(map, { floorTextureMap: lookup });
        paletteToMaterials:  paletteSwap.paletteToMaterials,
        dominantColor:        paletteSwap.dominantColor,
        averageColor:          paletteSwap.averageColor,
        colorForFlatName:      (wadFile, name, pal) =>
                                  paletteSwap.colorForFlatName(tex.extractFlat, wadFile, name, pal),
        mixWithLight:           paletteSwap.mixWithLight,
        closestPaletteIndex:    paletteSwap.closestPaletteIndex,
        buildFlatColorLookup:    (wadFile, pal, baseMatId) =>
                                    paletteSwap.buildFlatColorLookup(
                                        { flat: tex.extractFlat }, wadFile, pal, baseMatId),
        // v395 — sector-light tint callback for voxelize. Produces a
        // function that routes (matId, sector) → dim PLAYPAL entry id.
        //   const tint = wad.buildSectorLightTint(pal, 100);
        //   wad.voxelize(map, { sectorLightTint: tint });
        buildSectorLightTint:    paletteSwap.buildSectorLightTint,
        // v396 — animated wall textures. Vanilla Doom cycles compiled
        // in; engine can register listeners that fire when a cycle
        // advances. Wire the listener body to update voxel material
        // colors via the engine's material registry.
        //   const anim = wad.createAnimator();
        //   anim.bind("NUKAGE1", (currentFrame) => updateMaterialColor(...));
        //   // in main loop: anim.tick(performance.now());
        TextureAnimator:     animTex.TextureAnimator,
        createAnimator:       (opts) => new animTex.TextureAnimator(opts),
        textureCycles:         animTex.DOOM_TEXTURE_CYCLES,
        cycleForTexture:        animTex.cycleForTextureName,
        isAnimatedTexture:       animTex.isAnimatedTexture,
        // v399 — sector specials (damage floors, secrets, flicker).
        //   const ctrl = new wad.SectorEffectController({
        //     map, getCameraSector: () => 0, onDamage: rate => ...
        //   });
        //   ...each frame: ctrl.tick(performance.now(), dt);
        SECTOR_SPECIAL:                sectorFx.SECTOR_SPECIAL,
        damageRateForSpecial:           sectorFx.damageRateForSpecial,
        isLightSpecial:                  sectorFx.isLightSpecial,
        isSecretSpecial:                  sectorFx.isSecretSpecial,
        SectorEffectController:            sectorFx.SectorEffectController,
        applyLightEffectMaterials:         (map, pal, opts) =>
            sectorFx.ApplyLightEffectMaterials(map, pal,
                { closestPaletteIndex: paletteSwap.closestPaletteIndex, ...opts }),
        // v400 — wall-texture atlas. Pack every wall texture into a
        // single RGBA buffer, register one material per texture into
        // the global registry with atlas UV box as metadata, and
        // return a (texName) → matId function the voxelizer's
        // wallTextureMap option consumes directly.
        //   const atlas = wad.buildWallAtlas(wadFile);
        //   wad.voxelize(map, { wallTextureMap: atlas.matIdFor });
        //   uploadAtlasToGPU(atlas.rgba, atlas.width, atlas.height);
        buildWallAtlas:        (wadFile, pal, opts) =>
            wallAtlas.buildWallAtlas(wadFile, pal ?? tex.extractPalette(wadFile, 0),
                { decodeWallTexture: wtex.decodeWallTexture,
                   wallTextureNames: wtex.listWallTextureNames(wadFile),
                   ...opts }),
    };
})();
window.wad.then(api => { window.wad = api; });

// v398 — global MaterialRegistry. Voxel renderer + debris system
// consult this for per-voxel-id colors; WAD pipeline + animator
// register through it.
window.materials = getMaterialRegistry();

// v397 — Doom-mode panel. Mounts a right-edge minitab + control
// panel that wraps every WAD pipeline feature (palette swap, light
// tint, sprites, animator) into one click-through workflow.
try {
    mountDoomModePanel();
} catch (e) {
    console.warn("[v397] Doom panel mount failed:", e);
}

// v363 — OBJ preview slots console API. Drop an OBJ string into any
// slot; clear individual slots or wipe all. Useful when iterating on
// AI-generated meshes (Trellis / Hunyuan / TripoSR outputs) and
// wanting to keep a few side-by-side for comparison.
//   objSlots.show()                       — reveal the panel
//   objSlots.set(0, objText, {label})    — fill slot 0
//   objSlots.clear(2)                     — wipe slot 2
//   objSlots.clearAll()
//   objSlots.resize(9)                    — grid of 9 (3×3)
window.objSlots = {
    set:     (i, objText, opts = {}) => window._objSlots?.setSlot?.(i, objText, opts),
    clear:   (i) => window._objSlots?.clearSlot?.(i),
    clearAll:() => window._objSlots?.clearAll?.(),
    resize:  (n) => window._objSlots?.resize?.(n),
    show:    () => window._objSlots?.show?.(),
    hide:    () => window._objSlots?.hide?.(),
    toggle:  () => window._objSlots?.toggle?.(),
    count:   () => window._objSlots?.getSlotCount?.(),
};

// v368 — Audio bus (Web Audio API). Replaces the absent JS-side audio
// and bypasses the broken winmm.dll VBA path. 8 synth voices ship in
// code (no asset bundling needed); register URLs for sampled SFX.
//   audio.play("happy")                     — synth voice
//   audio.playSpatial("ping", x, y, z)     — 3D HRTF panning
//   audio.register("door", "/sfx/door.wav")
//   await audio.preload("door")
//   audio.setVolume(0.4); audio.setMuted(true)
window.audio = (async () => {
    const mod = await import("../engine/audioBus.js");
    const bus = mod.getAudioBus();
    return {
        play:        (name, opts) => bus.play(name, opts),
        playSpatial: (name, x, y, z, opts) => bus.playSpatial(name, x, y, z, opts),
        register:    (name, urlOrBuffer) => bus.register(name, urlOrBuffer),
        preload:     (name) => bus.preload(name),
        setVolume:   (v) => bus.setVolume(v),
        getVolume:   () => bus.getVolume(),
        setMuted:    (b) => bus.setMuted(b),
        isMuted:     () => bus.isMuted(),
        listVoices:  () => bus.listVoices(),
        // v913/v914 — play an arbitrary audio file (e.g. a pipeline-generated
        // MusicGen/AudioGen/Bark clip, or any URL/data-URL) through the engine
        // bus. Must register + preload the buffer before play (play() only
        // sounds from loaded buffers, else it falls back to a synth ping).
        playClip:    async (url, opts) => { try { const nm = "_clip_" + Date.now(); await bus.register(nm, url); await bus.preload(nm); return bus.play(nm, opts); } catch (e) { return null; } },
        // v914 — set a clip as the looping ambient track (stops any prior one).
        setAmbientClip: async (url, opts) => { try { const nm = "_amb_" + Date.now(); await bus.register(nm, url); const ok = await bus.preload(nm); if (!ok && !bus._buffers.has(nm)) return false; return bus.loopClip(nm, opts); } catch (e) { return false; } },
        stopAmbient: () => { try { bus.stopAmbient(); } catch {} },
        bus,
    };
})();
window.audio.then(api => { window.audio = api; });

// v376 — Perf dashboard console API. Toggle the live perf HUD.
//   perf.show() / perf.hide() / perf.toggle()
//   perf.sample()  — force immediate sample (useful for tests)
//   perf.history() — snapshot of frame-time + section history ring buffers
window.perf = {
    show:    () => window._perfDashboard?.show?.(),
    hide:    () => window._perfDashboard?.hide?.(),
    toggle:  () => window._perfDashboard?.toggle?.(),
    sample:  () => window._perfDashboard?._sample?.(),
    history: () => window._perfDashboard?._history?.(),
};

// v1290 — extra metrics line for the live perf HUD (PerfHudLive reads this if present):
// system load (CPU/GPU/mem from systemPerf) + chunk-streamer numbers. Defensive so a
// missing source just drops its line. Returns a small HTML string.
window._perfExtra = () => {
    const parts = [];
    try {
        const s = window.systemPerf?.snapshot?.();
        if (s) {
            const cpu = Math.round((s.cpuLoad01 || 0) * 100);
            const gpu = (s.gpuLoad01 != null) ? Math.round(s.gpuLoad01 * 100) + "%" : "n/a";
            const mem = (s.memUsedMB != null) ? Math.round(s.memUsedMB) + " MB" : "n/a";
            parts.push(`cpu ${cpu}% · gpu ${gpu} · mem ${mem}`);
            if ((s.errorsRecent | 0) || (s.warnsRecent | 0)) parts.push(`err ${s.errorsRecent | 0} · warn ${s.warnsRecent | 0}`);
        }
    } catch (e) {}
    try {
        const cs = (typeof chunkStreamer !== "undefined") ? chunkStreamer.stats?.() : null;
        if (cs && typeof cs === "object") {
            const k = Object.keys(cs).filter(key => typeof cs[key] === "number").slice(0, 5).map(key => `${key} ${cs[key]}`);
            if (k.length) parts.push(k.join(" · "));
        }
    } catch (e) {}
    return parts.map(p => `<div>${p}</div>`).join("");
};
}

export function worldTools3({ chunkStreamer, ENGINE_VERSION, main, world }) {
window.kaijuSim = {
    start() { window._kaijuSimEnabled = true; console.log("[kaijuSim] STARTED — kaiju spawn, civ sim, and narrative are now live"); return true; },
    stop()  { window._kaijuSimEnabled = false; console.log("[kaijuSim] STOPPED — world is quiet (no spawning). kaijuSim.start() to resume."); return true; },
    status(){ const on = window._kaijuSimEnabled; console.log(`[kaijuSim] ${on ? "RUNNING" : "stopped (clean)"}`); return on; },
};
console.log("[KAIJU-SIM] quiet by default (v444). 'kaijuSim.start()' to bring the kaiju world to life · 'kaijuSim.stop()' to silence it");

// v335 — feature status + one-shot enable. Surfaces which opt-in
// systems are currently on, and provides a single call to flip them
// all. Useful when testing v331+ changes that ship disabled by
// default — the user can paste `enableAllFeatures()` in the console
// (or run it as part of a multi-line script) to bring everything online.
window.engineStatus = () => {
    const status = {
        version:      ENGINE_VERSION,
        streamer:     chunkStreamer.isEnabled(),
        meshPP:       main.meshPP.isEnabled?.() ?? false,
        gridGrow:     main.dynamicGridRadius?.isEnabled?.() ?? false,
        worldChunks:  world.chunks.size,
        gridRadius:   world.gridRadius,
    };
    console.table(status);
    return status;
};
window.enableAllFeatures = () => {
    chunkStreamer.setEnabled(true);
    main.meshPP.setEnabled(true);
    try { main.dynamicGridRadius?.setEnabled?.(true); } catch {}
    console.log("[main] enabled: streamer + meshPP + gridGrow (if available)");
    return window.engineStatus();
};
console.log(`[ENGINE ${ENGINE_VERSION}] 'engineStatus()' to inspect · 'enableAllFeatures()' to flip on streamer/meshPP/gridGrow`);

// v336 — storage diagnostics. Lists every voxelengine.* localStorage
// key with byte size + a short preview so you can see what's actually
// persisted across reloads. Use after `resetWorld()` to confirm what
// was/wasn't cleared, or before a session to know your starting state.
window.inspectStorage = () => {
    const rows = [];
    let totalBytes = 0;
    try {
        for (let i = 0; i < localStorage.length; i++) {
            const k = localStorage.key(i);
            if (!k || !k.startsWith("voxelengine.")) continue;
            const v = localStorage.getItem(k) ?? "";
            const bytes = v.length;
            totalBytes += bytes;
            rows.push({
                key:     k.replace("voxelengine.", ""),
                bytes,
                preview: v.length > 60 ? v.slice(0, 57) + "..." : v,
            });
        }
    } catch (e) {
        console.warn("[inspectStorage]", e?.message ?? e);
        return null;
    }
    rows.sort((a, b) => b.bytes - a.bytes);
    console.table(rows);
    console.log(`[inspectStorage] ${rows.length} keys, ${totalBytes} bytes total`);
    return { count: rows.length, totalBytes, rows };
};

// v336 — knock down over-tall mountains. Convenience wrapper around
// world.knockDownMountains for use after upgrading from pre-v336 worlds
// where each force-paint stacked another 5-20 stones on existing peaks.
// Default cap Y=30 (single intentional mountain pass goes to ~Y=30).
window.knockDownMountains = (maxY = 30) => world.knockDownMountains(maxY);

// v336 — universal audio mute. Single switch for every audio source:
// AudioManager (sfx + ambient + speech), kpop TTS, procedural music,
// room ambience, and the master gain. Persists across reloads.
// The 🔊/🔇 button in the KPop LISTENER panel now calls this.
window._muteState = { muted: false, savedVolume: 1.0 };
window.muteAllAudio = () => {
    const s = window._muteState;
    if (s.muted) return;   // already muted
    s.muted = true;
    // Save current master volume so unmute can restore it
    try {
        s.savedVolume = window.audioManager?.audio?._masterVolume ?? 1.0;
    } catch {}
    try { window.audioManager?.setMasterVolume?.(0); } catch {}
    try { window.audioManager?.stopAll?.(); } catch {}
    try { window.audioManager?.muteSpeech?.(); } catch {}
    try { if (window.kpop) window.kpop._ttsMuted = true; } catch {}
    try { window.procMusic?.stop?.(); } catch {}
    try { window.roomAmbience?.stop?.(); } catch {}
    try { localStorage.setItem("voxelengine.muteAll", "1"); } catch {}
    console.log("[mute] all audio sources silenced");
};
window.unmuteAllAudio = () => {
    const s = window._muteState;
    if (!s.muted) return;
    s.muted = false;
    try { window.audioManager?.setMasterVolume?.(s.savedVolume ?? 1.0); } catch {}
    try { window.audioManager?.unmuteSpeech?.(); } catch {}
    try { if (window.kpop) window.kpop._ttsMuted = false; } catch {}
    try { window.procMusic?.resume?.(); } catch {}
    try { window.roomAmbience?.resume?.(); } catch {}
    try { localStorage.removeItem("voxelengine.muteAll"); } catch {}
    console.log(`[mute] all audio restored (master = ${s.savedVolume?.toFixed?.(2)})`);
};
window.toggleMuteAll = () => {
    if (window._muteState.muted) window.unmuteAllAudio();
    else                          window.muteAllAudio();
    return window._muteState.muted;
};
// Restore mute state on next-tick so AudioManager has time to construct
setTimeout(() => {
    try {
        if (localStorage.getItem("voxelengine.muteAll") === "1") {
            window.muteAllAudio();
        }
    } catch {}
}, 100);
console.log("[MUTE] 'muteAllAudio()' / 'unmuteAllAudio()' / 'toggleMuteAll()' — universal silence");
}

export function worldTools4({ _sfx, camera, screenWall, world }) {
window.screenWall = {
    setSource: (s) => screenWall.setSource(s),
    rebuild:   () => screenWall.rebuild(world, Math.round(camera.position.x), Math.round(camera.position.z), 48),
    clear:     () => screenWall.clear(),
    placeWall: (opts = {}) => {
        const w = opts.width ?? 11, h = opts.height ?? 6, dist = opts.dist ?? 8;
        const yaw = camera.yaw || 0;
        const fx = -Math.sin(yaw), fz = -Math.cos(yaw);   // forward (yaw 0 = -Z)
        const rx = Math.cos(yaw), rz = -Math.sin(yaw);    // right
        const baseX = camera.position.x + fx * dist, baseZ = camera.position.z + fz * dist;
        let gy = 1; for (let y = 58; y >= 1; y--) { const v = world.voxelAt(Math.round(baseX), y, Math.round(baseZ)); if (v !== 0 && v !== 10 && v !== 11) { gy = y + 1; break; } }
        let placed = 0;
        for (let i = -(w >> 1); i <= (w >> 1); i++) {
            for (let j = 0; j < h; j++) {
                const wx = Math.round(baseX + rx * i), wz = Math.round(baseZ + rz * i), wy = gy + j;
                try { world.setVoxel(wx, wy, wz, 20); placed++; } catch {}
            }
        }
        const r = screenWall.rebuild(world, Math.round(camera.position.x), Math.round(camera.position.z), 48);
        try { window.kpop?.info?.("Screen wall", `${placed} screens · ${r.quads} faces — point a phone camera at it`); } catch {}
        return { placed, quads: r.quads };
    },
};
// v1056 — push a still picture or a looping video onto the in-world screen wall.
// showImage takes any image URL; showVideo plays a video element and re-uploads
// its frames onto the wall texture (~15fps), mirroring the IP-camera path.
window.screenWall._vid = null; window.screenWall._vloop = null;
window.screenWall.showImage = (url) => { try { window.screenWall.placeWall(); } catch {} screenWall.setSource(String(url || "")); return true; };
window.screenWall.showVideo = (url) => {
    try { window.screenWall.placeWall(); } catch {}
    let v = window.screenWall._vid;
    if (!v) { v = document.createElement("video"); v.crossOrigin = "anonymous"; v.loop = true; v.muted = true; v.playsInline = true; window.screenWall._vid = v; }
    v.src = String(url || ""); v.play().catch(() => {});
    const tick = () => { if (!window.screenWall._vid) return; try { if (v.readyState >= 2) screenWall.setSource(v); } catch {} window.screenWall._vloop = setTimeout(tick, 66); };
    clearTimeout(window.screenWall._vloop); tick();
    return true;
};
window.screenWall.stopVideo = () => { const v = window.screenWall._vid; if (window.screenWall._vloop) { clearTimeout(window.screenWall._vloop); window.screenWall._vloop = null; } if (v) { try { v.pause(); } catch {} v.src = ""; } return true; };
// v1048 — IP camera source. The bridge proxies the camera as a same-origin
// MJPEG stream (/camera/mjpeg); a hidden <img> consumes it and we re-upload the
// live frame onto the screen-wall texture ~12×/sec. window.ipCamera.start()
// also builds a wall in front of you if there isn't one. MJPEG cameras work
// with no extra software; RTSP needs ffmpeg on the bridge (handled server-side).
window.ipCamera = {
    _img: null, _loop: null, on: false,
    start(url) {
        if (!this._img) { this._img = new Image(); }
        try { window.screenWall.placeWall(); } catch {}   // v1152 — ensure a surface exists
        const qs = url ? ("?url=" + encodeURIComponent(url) + "&t=") : "?t=";
        this._img.src = "/camera/mjpeg" + qs + Date.now();
        this.on = true;
        const tick = () => {
            if (!this.on) return;
            try { if (this._img && this._img.naturalWidth > 0) screenWall.setSource(this._img); } catch {}
            this._loop = setTimeout(tick, 80);
        };
        clearTimeout(this._loop); tick();
        try { window.kpop?.info?.("IP camera", "Streaming onto the screen wall — window.ipCamera.stop() to end."); } catch {}
        return true;
    },
    stop() {
        this.on = false;
        if (this._loop) { clearTimeout(this._loop); this._loop = null; }
        if (this._img) this._img.src = "";
        return true;
    },
};
// v1155 — mirror the GPU terminal onto a screen wall in the world. A small
// floating terminal (an iframe of /terminal.html) is the interactive control you
// type into; its live canvas is re-uploaded onto the wall ~11×/sec, same texture
// path as the camera feed. So a real shell runs on a screen inside the 3D world.
window.terminalWall = function () {
    if (window.terminalWall._on) { try { window.terminalWall._box.style.outline = "2px solid #6fe0c8"; setTimeout(() => { if (window.terminalWall._box) window.terminalWall._box.style.outline = ""; }, 600); } catch {} return true; }
    try { window.screenWall.placeWall(); } catch {}
    const box = document.createElement("div");
    box.style.cssText = "position:fixed;right:14px;bottom:14px;width:380px;height:244px;z-index:99999;border:1px solid #2a3a4a;border-radius:8px;overflow:hidden;box-shadow:0 8px 30px rgba(0,0,0,.6);background:#06080c;";
    const hdr = document.createElement("div"); hdr.style.cssText = "height:22px;background:#0c1420;color:#7fd1ff;font:11px ui-monospace,monospace;display:flex;align-items:center;justify-content:space-between;padding:0 8px;";
    hdr.innerHTML = "<span>\u2328 terminal \u2192 wall (type here)</span>";
    const x = document.createElement("span"); x.textContent = "\u2715"; x.style.cssText = "cursor:pointer;color:#f88;"; hdr.appendChild(x);
    const ifr = document.createElement("iframe"); ifr.src = "/terminal.html"; ifr.style.cssText = "width:100%;height:calc(100% - 22px);border:0;display:block;";
    box.append(hdr, ifr); document.body.appendChild(box);
    let loop = null;
    const tick = () => {
        try { const doc = ifr.contentDocument; const cv = doc && (doc.querySelector(".xterm-screen canvas") || doc.querySelector("canvas")); if (cv && cv.width > 0) screenWall.setSource(cv); } catch {}
        loop = setTimeout(tick, 90);
    };
    ifr.addEventListener("load", () => { clearTimeout(loop); setTimeout(tick, 300); });
    const stop = () => { window.terminalWall._on = false; if (loop) clearTimeout(loop); try { box.remove(); } catch {} };
    x.addEventListener("click", stop);
    window.terminalWall._on = true; window.terminalWall._box = box; window.terminalWall._stop = stop;
    try { window.kpop?.info?.("Terminal", "Terminal mirrored onto the wall \u2014 type in the floating panel."); } catch {}
    return true;
};
window.terminalWall._on = false;
window.terminalWall.stop = () => { try { window.terminalWall._stop && window.terminalWall._stop(); } catch {} };
// v528 — build palette: the Builder role places voxels into the world, either
// in front of the Commander's camera (mode-based) or at an explicit x,z from a
// minimap tap. voxel 0 = erase.
window.builder = {
    place: (voxel, mode, at) => {
        voxel = voxel | 0; mode = mode || "block";
        let bx, bz;
        if (at && typeof at.x === "number") { bx = Math.round(at.x); bz = Math.round(at.z); }
        else {
            const yaw = camera.yaw || 0, fx = -Math.sin(yaw), fz = -Math.cos(yaw), d = 6;
            bx = Math.round(camera.position.x + fx * d); bz = Math.round(camera.position.z + fz * d);
        }
        const top = (x, z) => { for (let y = 62; y >= 0; y--) { const v = world.voxelAt(x, y, z); if (v !== 0 && v !== 10 && v !== 11) return y; } return 0; };
        let placed = 0;
        const set = (x, y, z, id) => { try { world.setVoxel(x, y, z, id); placed++; } catch {} };
        if (mode === "clear") {
            for (let dx = -1; dx <= 1; dx++) for (let dz = -1; dz <= 1; dz++) set(bx + dx, top(bx + dx, bz + dz), bz + dz, 0);
        } else if (mode === "pillar") {
            const t = top(bx, bz); for (let i = 1; i <= 5; i++) set(bx, t + i, bz, voxel);
        } else if (mode === "platform") {
            for (let dx = -1; dx <= 1; dx++) for (let dz = -1; dz <= 1; dz++) set(bx + dx, top(bx + dx, bz + dz) + 1, bz + dz, voxel);
        } else if (mode === "wall") {
            const yaw = camera.yaw || 0, rx = Math.cos(yaw), rz = -Math.sin(yaw);
            for (let i = -2; i <= 2; i++) { const x = Math.round(bx + rx * i), z = Math.round(bz + rz * i), t = top(x, z); for (let j = 1; j <= 3; j++) set(x, t + j, z, voxel); }
        } else {   // block (voxel 0 → erase the top solid)
            const t = top(bx, bz);
            if (voxel === 0) set(bx, t, bz, 0); else set(bx, t + 1, bz, voxel);
        }
        try { window.kpop?.info?.("Build", `${placed} voxel${placed !== 1 ? "s" : ""} @ ${bx},${bz}`); } catch {}
        if (placed) { const sname = voxel === 0 ? "break_dirt" : ({ 1: "place_stone", 2: "place_dirt", 3: "place_grass", 4: "place_sand", 5: "place_snow", 10: "place_water", 12: "place_lava", 20: "place_screen" }[voxel] || "place_stone"); _sfx(sname, 0.55); }   // v531
        return { placed, x: bx, z: bz };
    },
};
}
