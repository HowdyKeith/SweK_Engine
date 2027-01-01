// WebGLEngine/main/picture.mjs -- 2026-12-30 -- OUT OF main.js: the effects after the picture, water, video frames and schematics.
//
// Moved as it stood, word for word, its comments with it; only the path of an import() is one folder longer. main.js calls each function in the very place where its lines were, once, as it
// starts, and hands over by name what they lean on. What main.js changes later, or has not made yet, stands behind "main", which reads and sets the variable itself.
// Gate: tools/ship/mainParts-selfcheck.mjs. To read main.js as the one text it was: mainText() in tools/ship/mainText.mjs.

export function picture1({ BloomPass, BTCADDR, canvas, Fsr1Pass, Fsr2Pass, FxaaPass, gl, GRASS_CPU, GRASS_UNIFORM_DEFAULTS, main, makeGrassMaterial, makeSwiftShaderPass, PhosphorPass, RunnerPanel, SECP, SLOPE_CULL, SLOPE_SHOULDER, SmaaPass, SWIFT_CPU, SWIFT_DEFAULTS, SWIFT_KNOBS, swiftShaderNames }) {
main.bloomPass   = new BloomPass(gl, canvas.width, canvas.height);
main.phosphorPass = new PhosphorPass(gl, canvas.width, canvas.height);   // v1074
main.fxaaPass = new FxaaPass(gl, canvas.width, canvas.height);
main.smaaPass = new SmaaPass(gl, canvas.width, canvas.height);
main.fsr1Pass = new Fsr1Pass(gl);   // the upscaler switch's FSR 1; where its shaders do not compile the switch goes to the browser stretch, and the choice stays stored
main.fsr2Pass = new Fsr2Pass(gl);   // ...and its FSR 2, the same way
if ((!main.fsr1Pass.ok && window.__swekEngineUpscaler?.get() === "fsr1") || (!main.fsr2Pass.ok && window.__swekEngineUpscaler?.get() === "fsr2")) window.__swekEngineUpscaler.set("bilinear", { from: "no-fsr1", persist: false });
console.log("[smaa] " + (main.smaaPass && main.smaaPass.ok ? "ready -- GFX panel's SMAA toggle (off by default; used instead of FXAA when on)" : "unavailable (shader compile failed)"));
console.log("[fxaa] " + (main.fxaaPass && main.fxaaPass.ok ? "ready -- GFX panel's Anti-aliasing toggle (off by default)" : "unavailable (shader compile failed)"));
// v1074 — true GL CRT/phosphor pass. Bloom composites into the phosphor FBO,
// then a fullscreen shader applies barrel/scanlines/phosphor-tint/glow/vignette.
// Opt-in; tint follows the live --game-color (the Pip-Boy EffectColor from v1073).
window.phosphor = {
    set(on) { if (!main.phosphorPass || !main.phosphorPass.ok) return { ok: false, error: "phosphor unavailable (shader failed)" }; main.phosphorPass.enabled = !!on; document.documentElement.classList.toggle("gl-phosphor", !!on); return { ok: true, enabled: main.phosphorPass.enabled }; },
    config(c = {}) { if (!main.phosphorPass) return { ok: false }; for (const k of ["tintAmt", "scan", "barrel", "aberration", "vignette", "bloom", "flicker"]) if (typeof c[k] === "number") main.phosphorPass[k] = c[k]; if (Array.isArray(c.tint)) main.phosphorPass.setTint(c.tint); return window.phosphor.status(); },
    status() { return main.phosphorPass ? { ok: main.phosphorPass.ok, enabled: main.phosphorPass.enabled, tint: main.phosphorPass.tint, scan: main.phosphorPass.scan, barrel: main.phosphorPass.barrel, aberration: main.phosphorPass.aberration, vignette: main.phosphorPass.vignette, bloom: main.phosphorPass.bloom } : { ok: false }; },
};
console.log("[phosphor] " + (main.phosphorPass && main.phosphorPass.ok ? "ready — window.phosphor.set(true) for the CRT pass (tint follows the in-game color)" : "unavailable (shader compile failed)"));

// *** v4169 -- THE FOURTEEN SwiftUIShaders PORTS, REACHABLE AT LAST. ***
//
// They shipped at v4163-v4164 with a CPU reference, a gate, and no way to run: swiftShaderPass.js ended in
// `module.exports`, which is a ReferenceError in a browser ES module, so the file could be loaded by exactly
// one thing -- the gate, through Node's createRequire. referenceKind caught it as an orphan rescued by a
// SENTENCE (this file's own ENGINE_VERSION changelog names it at length), which is the census's whole point.
//
// This is an OFF-SCREEN pass by design, not another link in the phosphor/bloom chain. Each shader is a
// SwiftUI layerEffect -- a filter over a finished image -- so it takes a source (a canvas, an ImageBitmap, or
// raw RGBA) and returns a canvas. That keeps it usable for the thing it was ported for (stylising a texture,
// a sprite, a captured frame) without putting fourteen opt-in shaders in the main render path where any one
// of them could cost a frame.
//
// Passes are built LAZILY and cached per (name x size): compiling all fourteen up front would cost fourteen
// programs nobody asked for, and rebuilding per call would recompile on every frame of an animation.
const _swiftPasses = new Map();
window.swiftShader = {
    /** The shaders available, by name. */
    list() { return swiftShaderNames(); },
    /** The knobs one shader takes, with the defaults it starts from. */
    knobs(name) { return SWIFT_KNOBS[name] ? { knobs: Object.keys(SWIFT_KNOBS[name]), defaults: { ...SWIFT_DEFAULTS[name] } } : null; },
    /**
     * Run one shader over a source image and return the canvas it drew into.
     * @param {string} name @param {*} source canvas / ImageBitmap / ImageData-like / Uint8ClampedArray
     * @param {Record<string, number>} [knobs]
     */
    render(name, source, knobs = {}) {
        if (!SWIFT_KNOBS[name]) return { ok: false, error: "no shader named " + name, have: swiftShaderNames() };
        const w = (source && (source.width || source.videoWidth)) | 0;
        const h = (source && (source.height || source.videoHeight)) | 0;
        if (!w || !h) return { ok: false, error: "source has no width/height" };
        const key = name + ":" + w + "x" + h;
        let p = _swiftPasses.get(key);
        if (!p) {
            try { p = makeSwiftShaderPass(name, w, h); } catch (e) { return { ok: false, error: String(e && e.message || e) }; }
            if (!p) return { ok: false, error: "no WebGL2 context available for " + name };
            _swiftPasses.set(key, p);
        }
        try { return { ok: true, canvas: p.render(source, knobs), name, width: w, height: h }; }
        catch (e) { return { ok: false, error: String(e && e.message || e) }; }
    },
    /** Read the last render back as RGBA in IMAGE order (top row first). */
    pixels(name, w, h) { const p = _swiftPasses.get(name + ":" + w + "x" + h); return p ? p.readPixels() : null; },
    /**
     * Run the CPU REFERENCE instead of the GPU pass. Same shader, same knobs, same answer -- it is the file
     * every GLSL port here is graded against, so it is the honest fallback where WebGL2 is missing, and the
     * way to see what the shader SHOULD be doing when the GPU result looks wrong.
     *
     * It was an orphan until this round for a reason worth naming: a CPU model exists to be compared against
     * in a gate, so nothing in the running engine ever needed it, and "only a gate imports it" looked correct.
     * IT IS ALSO THE ONLY PATH THAT WORKS WITH NO GPU AT ALL, which no gate was ever going to notice.
     * Orders of magnitude slower than the GPU: for a thumbnail or a comparison, not for a frame loop.
     * @param {string} name @param {{width:number,height:number,data:Uint8ClampedArray}} img
     */
    cpu(name, img, knobs = {}) {
        const fn = SWIFT_CPU["bcs" + name[0].toUpperCase() + name.slice(1)];
        if (typeof fn !== "function") return { ok: false, error: "no CPU reference for " + name, have: swiftShaderNames() };
        if (!img || !img.data || !img.width || !img.height) return { ok: false, error: "cpu() needs {width,height,data} (an ImageData)" };
        try { return { ok: true, image: fn(img, { ...SWIFT_DEFAULTS[name], ...knobs }), name, cpu: true }; }
        catch (e) { return { ok: false, error: String(e && e.message || e) }; }
    },
    status() { return { shaders: swiftShaderNames().length, built: [..._swiftPasses.keys()], cpuReference: true }; },
    /** Drop every compiled pass -- each holds its own GL context, and contexts are a limited resource. */
    dispose() { for (const p of _swiftPasses.values()) { try { p.dispose(); } catch (e) {} } _swiftPasses.clear(); return { ok: true }; },
};
console.log("[swiftShader] " + swiftShaderNames().length + " ports ready \u2014 window.swiftShader.list(), .render(name, sourceCanvas, knobs)");

// *** v4169 -- THE RUNCAT-STYLE GAUGE, ON DEMAND. ***
//
// RunnerPanel polls a JSON endpoint and animates an ASCII runner whose stride tracks the reading -- the idea
// lifted from RunCatNeo, pointed at any endpoint here rather than at a fixed one. It was built at v4160 and
// nothing constructed it.
//
// IT IS NOT BUILT AT STARTUP, AND THAT IS DELIBERATE RATHER THAN LAZY. Its constructor begins polling AND
// starts a requestAnimationFrame loop immediately, so a panel created on load would poll an endpoint forever
// on every page, whether or not anybody wanted a gauge. Opt-in, one at a time, and the old one is destroyed
// before a new one replaces it -- two panels would mean two rAF loops and two pollers, which is how a "why is
// this page busy" bug starts.
let _runnerPanel = null;
window.runner = {
    /** @param {object} [o] url, path, min, max, curve, label, pollMs, mount */
    show(o = {}) {
        if (_runnerPanel) { try { _runnerPanel.destroy(); } catch (e) {} _runnerPanel = null; }
        try { _runnerPanel = new RunnerPanel(o); return { ok: true, url: _runnerPanel.url, path: _runnerPanel.path }; }
        catch (e) { return { ok: false, error: String(e && e.message || e) }; }
    },
    hide() { if (!_runnerPanel) return { ok: true, wasShowing: false }; try { _runnerPanel.destroy(); } catch (e) {} _runnerPanel = null; return { ok: true, wasShowing: true }; },
    status() { return _runnerPanel ? { showing: true, url: _runnerPanel.url, path: _runnerPanel.path, value: _runnerPanel.value } : { showing: false }; },
};
console.log("[runner] window.runner.show({ url, path, min, max }) \u2014 an ASCII gauge on any JSON endpoint here");

// *** v4172 -- THE GRASS FIELD, from boona13/threejs-grass-water-shaders (MIT). ***
//
// Wind-swept instanced blades: a two-octave hash-lattice sway, a bend that arcs the blade, a push field for
// footsteps, slope culling with a stochastic shoulder so the grass does not end on a contour line, and a
// grow-in from birthTime. The WATER half of that repo is deliberately not here -- SweK already has
// shaders/waterReflectRefract.frag.glsl, and a second one would be two declarations of one thing.
//
// The material is built ON DEMAND and takes THREE from the caller: grassField.js does not import three, so
// it stays loadable and gradeable in Node where the gate runs. window.grass.wind() is the CPU reference,
// which is the honest way to ask what the shader should be doing without a GPU to ask.
window.grass = {
    /** @param {*} THREE the three.js namespace @param {object} [uniforms] */
    material(THREE, uniforms = {}) {
        try { return { ok: true, material: makeGrassMaterial(THREE, uniforms) }; }
        catch (e) { return { ok: false, error: String(e && e.message || e) }; }
    },
    /** The CPU wind field -- same arithmetic as the shader, for probing or for a no-GPU fallback. */
    wind(x, z, t = 0) { return GRASS_CPU.windNoise(x, z, t); },
    /** Would a blade at this slope and position be drawn, and if not, which of the two rules removed it? */
    visible(slopeMag, x, z) { return GRASS_CPU.bladeVisibility(slopeMag, x, z); },
    /** The full per-vertex deformation, knobs and all. */
    deform(o) { return GRASS_CPU.bladeDeform(o); },
    defaults() { return { ...GRASS_UNIFORM_DEFAULTS, slopeCull: SLOPE_CULL, slopeShoulder: SLOPE_SHOULDER }; },
};
console.log("[grass] window.grass.material(THREE) \u2014 wind-swept blades; .wind()/.visible()/.deform() are the CPU reference");

// *** v4172 -- THE CURVE HALF OF BITCOIN, which this engine had none of. ***
//
// demos_code/bitcoin_miner.js does double-SHA-256 over block headers -- the HASHING half, and the one the VBA
// port is byte-identical to. How a private key becomes an ADDRESS was missing entirely: a grep for secp256k1,
// Jacobian, pointAdd or scalarMult over the whole tree returned nothing before this round.
//
// Technique read from tongriyaotxt/gpu-keyhunt (MIT). *** THE SEARCH IS DELIBERATELY NOT HERE. *** That
// repo's subject is scanning keys against a database of funded addresses and its own README puts the expected
// value at negative; this computes an address from a key YOU supply and has no notion of a key space.
//
// NOT CONSTANT TIME -- the ladder branches on scalar bits and BigInt is variable-time. Do not sign with it.
window.bitcoin = {
    /** k*G as an affine point. @param {bigint|number|string} k */
    publicKey(k) {
        try { return { ok: true, point: SECP.publicKey(BigInt(k)) }; }
        catch (e) { return { ok: false, error: String(e && e.message || e) }; }
    },
    /** SEC1 encoding. Compressed and uncompressed give DIFFERENT addresses from one key -- that is Bitcoin. */
    encode(k, compressed = true) {
        try { return { ok: true, hex: SECP.encodePoint(SECP.publicKey(BigInt(k)), compressed) }; }
        catch (e) { return { ok: false, error: String(e && e.message || e) }; }
    },
    /**
     * A P2PKH address. HASHES ARE INJECTED, and the reason is stated rather than worked around: this tree
     * ships a SHA-256 (the miner's own, byte-identical to OpenSSL -- checked) and NO RIPEMD-160 at all. So
     * this reports precisely what is missing instead of failing somewhere inside a hash.
     * @param {{sha256:Function, ripemd160:Function}} hashes
     */
    address(k, hashes, { compressed = true, version = 0x00 } = {}) {
        if (!hashes || typeof hashes.ripemd160 !== "function") {
            return { ok: false, error: "address() needs { sha256, ripemd160 }",
                     why: "this tree has a SHA-256 (demos_code/bitcoin_miner.js exports it) but NO RIPEMD-160. " +
                          "Supplying one is the caller's job rather than this engine growing a hash nobody gated." };
        }
        try { return { ok: true, address: BTCADDR.p2pkhAddress(SECP.encodePoint(SECP.publicKey(BigInt(k)), compressed), hashes, version) }; }
        catch (e) { return { ok: false, error: String(e && e.message || e) }; }
    },
    /** Montgomery batch inversion -- n inverses for one, exact. Exposed because it is generally useful. */
    batchInverse(values) {
        try { return { ok: true, inverses: SECP.batchInvMod(values.map((v) => BigInt(v))) }; }
        catch (e) { return { ok: false, error: String(e && e.message || e) }; }
    },
    curve() { return { p: SECP.P, n: SECP.N, gx: SECP.Gx, gy: SECP.Gy, constantTime: false }; },
};
console.log("[bitcoin] window.bitcoin.publicKey(k)/.encode(k)/.address(k, hashes) \u2014 the curve half; the miner is the hash half");
    try { const _ps = JSON.parse(localStorage.getItem("voxelengine.phosphor") || "{}"); if (_ps && Object.keys(_ps).length && window.phosphor) window.phosphor.config(_ps); } catch {}
}

export function picture2({ agreement, calibrateFps, camera, decodeFrameIndex, digest, driftProfile, EFFECT_PASSES, effectCensus, framePlan, loadSchematicIntoWorld, MC_NAME_FOR, parseLego, parseSchematic, renderer, VideoFrameSource, waterField, waterRenderer, world, writeSchem }) {
window.waterField = waterField;
console.log("[waterField] active — set waterField.setBaseLevel(Y) to your water surface, then waterField.splash(x,z,15)");
// v465 — THE flip the comment above describes, which was never actually
// applied: exclude water (10/11) from the greedy chunk mesh so (a) water
// isn't drawn twice (mesh cubes + WaterRenderer surface) and (b) solid faces
// that border water — the LAKEBED — are emitted instead of culled. Without
// this you swim into a blue void with no ground under the water. Clear the
// mesh cache so existing chunks rebuild without the baked-in water.
renderer.skipWater = true;
try { renderer.meshes.clear(); } catch {}
// Round 423 — water tuning console API. Screen-space refraction defaults
// OFF (bit-identical to prior water); turn it on to validate + tune on GPU.
window.water = {
    refraction: (on = true) => {
        waterRenderer.setRefraction(on === false ? 0 : (typeof on === "number" ? on : 1.0));
        console.log(`[water] refraction ${waterRenderer._refractStrength > 0 ? "ON @ " + waterRenderer._refractStrength : "off"} (distortion). depthFade ${waterRenderer._depthFade}`);
    },
    strength:  (v) => { waterRenderer.setRefraction(v); console.log("[water] refraction distortion", waterRenderer._refractStrength); },
    depthFade: (v) => { waterRenderer.setDepthFade(v); console.log("[water] depthFade", waterRenderer._depthFade, "(higher = goes opaque-blue sooner)"); },
    ssr:       (v) => { waterRenderer._ssrStrength = Math.max(0, +v || 0); console.log("[water] SSR strength", waterRenderer._ssrStrength); },
    sparkle:   (v) => { waterRenderer.setCaustics(v === false ? 0 : v); console.log("[water] surface caustic sparkle", waterRenderer._causticStrength); return waterRenderer._causticStrength; },
    tiles:     () => ({ tops: waterRenderer._tiles.tops, sides: waterRenderer._tiles.sides, walked: waterRenderer._tiles.walked }),   // 2026-12-27: what render/waterTiles.mjs keeps
    state:     () => ({ refraction: waterRenderer._refractStrength, depthFade: waterRenderer._depthFade, ssr: waterRenderer._ssrStrength, sparkle: waterRenderer._causticStrength }),
};

// v456 — Minecraft schematic loader. Drop a .schem/.schematic onto the window
// (or run schematic.pick()) to voxelize a Minecraft build into the world and
// teleport onto it to walk around — same parse → setVoxel → spawn pipeline as
// the WAD voxelizer. Multiplayer: every client loads the same file locally
// (setVoxel is local; per-voxel network sync would be far too chatty).
// v4260 -- *** A VIDEO FILE AS A REPRODUCIBLE INPUT TO THE EFFECT CHAIN. ***
// v4188 pointed the whole shader chain at a live camera, which no test can ever hold still. This steps a
// video file frame by frame with seek-and-wait, so frame 47 is frame 47 on every run and an effect can
// finally be GRADED. It presents the same surface CameraTexture does (.texture/.frames/.width/.height/
// .update()), so every pass that already accepts a camera accepts this with no change.
//
// Seek-and-wait cannot run at 60 fps and is not trying to: it is for grading and for rendering a
// deterministic clip. The live path stays exactly where it is.
//
// videoFrames.check() is the honest part -- see render/videoFrames.mjs. Frame ACCURACY depends on the file
// really having the frame rate you told it, and when it does not the error is a step, not noise. Point it at
// a clip whose frames carry an index (encodeFrameIndex) and it reports what actually came back.
window.videoFrames = {
    src: null,
    async open(url, fps = 30) {
        try {
            const gl = (window.renderer && window.renderer.gl) || window.gl || null;
            const s = new VideoFrameSource(gl, { fps });
            if (!(await s.load(url))) { console.warn("[videoFrames] load failed:", s.error); return { ok: false, error: s.error }; }
            if (this.src) this.src.stop();
            this.src = s;
            console.log(`[videoFrames] ${url}: ${s.width}x${s.height}, ${s.duration.toFixed(3)}s, ${s.frameCount} frames at the assumed ${fps} fps`);
            return { ok: true, width: s.width, height: s.height, duration: s.duration, frames: s.frameCount };
        } catch (e) { console.warn("[videoFrames] open failed:", e.message); return { ok: false, error: e.message }; }
    },
    /** Step a deterministic plan. onFrame(index, source) runs once per frame with the texture already uploaded. */
    async run(count, opts = {}) {
        const s = this.src;
        if (!s) { console.warn("[videoFrames] nothing open -- call videoFrames.open(url) first"); return null; }
        const plan = framePlan(count ?? s.frameCount, s.fps, opts);
        const got = await s.run(plan, opts.onFrame);
        const asked = plan.map((p) => p.index);
        const agree = agreement(asked, got), drift = driftProfile(asked, got);
        console.log(`[videoFrames] ${agree.exact}/${agree.n} frames landed where asked (${drift.kind})`,
                    s.dropped ? `-- ${s.dropped} dropped by the compositor` : "");
        return { asked, got, agreement: agree, drift, dropped: s.dropped };
    },
    /**
     * The verification the module is built around: run the plan and read each frame's index OUT OF ITS
     * PIXELS, which is the only authority that does not depend on a frame rate being what it says.
     * Needs a clip whose frames were drawn with encodeFrameIndex.
     */
    async check(count, opts = {}) {
        const s = this.src;
        if (!s || !s.video) { console.warn("[videoFrames] nothing open"); return null; }
        const cv = document.createElement("canvas"); cv.width = s.width; cv.height = s.height;
        const ctx = cv.getContext("2d", { willReadFrequently: true });
        const plan = framePlan(count ?? s.frameCount, s.fps, opts);
        const asked = [], pixels = [], digests = [];
        for (const p of plan) {
            await s.seekToFrame(p.index);
            ctx.drawImage(s.video, 0, 0, s.width, s.height);
            const d = ctx.getImageData(0, 0, s.width, s.height).data;
            asked.push(p.index); pixels.push(decodeFrameIndex(d, s.width, s.height)); digests.push(digest(d));
        }
        const agree = agreement(asked, pixels), drift = driftProfile(asked, pixels);
        const mean = calibrateFps(s.duration, s.frameCount);
        console.log(`[videoFrames] BY PIXELS: ${agree.exact}/${agree.n} exact, ${agree.offByOne} off by one, ` +
                    `${agree.worse} worse, ${agree.unreadable} unreadable -- drift "${drift.kind}"` +
                    (drift.kind === "rate" ? `, so the assumed ${s.fps} fps is wrong; the file's mean is ${mean.toFixed(3)}` : "") +
                    (drift.kind === "drop" ? `, one shift of ${drift.shift} at frame ${drift.at} -- no fps change repairs that` : ""));
        return { asked, pixels, digests, agreement: agree, drift, meanFps: mean };
    },
    close() { if (this.src) { this.src.stop(); this.src = null; } },
    /**
     * v4261 -- WHAT DOES EACH EFFECT DESTROY? Pushes known frames through the tree's own image models at a
     * sweep of strengths and reports the strength at which each stops being able to say which frame it was
     * given. Pure CPU: it needs no video, no GL and no camera, so it runs from the console anywhere.
     *
     * The cliff is not a score -- destroying the picture is what a heavy stylisation IS. It is the number
     * nobody could previously state: how far a pass can be pushed before the content is gone.
     */
    census(opts = {}) {
        const r = effectCensus(opts);
        console.log(`[effectLegibility] ${r.cells} cells, ${r.silentTotal} silent error(s)` +
            (r.silentTotal ? " *** the instrument is lying, not the effects ***" : ""));
        for (const [n, p] of Object.entries(r.passes))
            console.log(`  ${n.padEnd(11)}${p.kind.padEnd(9)} first failure at k=${p.first}` +
                `${p.monotone ? "" : "  (NOT monotone -- one number would be a lie here)"}` +
                `   [${p.curve.map((c) => c.correct + "/" + c.frames).join(" ")}]`);
        return r;
    },
    passes: EFFECT_PASSES,
};

window.schematic = {
    async load(arrayBuffer, opts = {}) {
        try {
            // v457 — auto-detect format: LDraw LEGO (.ldr/.mpd, plain text)
            // vs Minecraft schematic (gzip/NBT binary). Both yield the same
            // normalized { width,height,length,voxelAt } structure.
            const u8 = new Uint8Array(arrayBuffer);
            const isGzip = u8[0] === 0x1f && u8[1] === 0x8b;
            const isNBT  = u8[0] === 0x0a;                       // NBT root compound
            const head   = new TextDecoder().decode(u8.slice(0, 96)).replace(/^\uFEFF/, "");
            const looksLDraw = !isGzip && !isNBT && (/\.(ldr|mpd)$/i.test(opts.name || "") || /^\s*[01]\s/.test(head) || /\.dat/i.test(head));
            const parsed = looksLDraw
                ? parseLego(new TextDecoder().decode(arrayBuffer))
                : await parseSchematic(arrayBuffer);
            // Centre on a chosen point (default: the camera's XZ). floorY lets
            // the BUILD VIEWER drop it on its flat floor instead of terrain.
            const cx = Math.floor(opts.center ? opts.center.x : camera.position.x);
            const cz = Math.floor(opts.center ? opts.center.z : camera.position.z);
            let gy = opts.floorY;
            if (gy == null) { gy = 4; try { if (world._heightAt) gy = Math.max(1, world._heightAt(cx, cz) | 0); } catch {} }
            const origin = opts.origin || {
                x: cx - Math.floor(parsed.width / 2), y: gy, z: cz - Math.floor(parsed.length / 2),
            };
            const r = loadSchematicIntoWorld(world, parsed, { origin, maxVoxels: opts.maxVoxels });
            console.log(`[schematic] ${parsed.format} ${parsed.width}×${parsed.height}×${parsed.length} → ${r.voxels} voxels${r.clipped ? " (clipped at cap — raise maxVoxels)" : ""}. Walk in.`);
            if (!opts.noTeleport) {
                try {
                    if (window._safeMoveCamera) window._safeMoveCamera(camera, r.spawn.x, r.spawn.y, r.spawn.z, { warnOnAdjust: false, maxLift: parsed.height + 4 });
                    else { camera.position.x = r.spawn.x; camera.position.y = r.spawn.y; camera.position.z = r.spawn.z; }
                } catch {}
            }
            return r;
        } catch (e) { console.warn("[schematic] load failed:", e.message); return { ok: false, error: e.message }; }
    },
    // v4259 -- EXPORT. The loader has been able to bring a build in since v456
    // and nothing could ever hand one back, so a cathedral built here could not
    // leave. schematic.save() reads a box of voxels straight out of the world
    // with world.voxelAt (the same accessor CityGen and biomePainter use) and
    // writes a Sponge v2 .schem that WorldEdit will //paste.
    //
    // Materials: the writer names all fourteen voxel codes, but only nine of
    // them survive a re-import HERE -- rubble, flowing water, ice, screen and
    // memory have no branch in the loader's matcher and come back as something
    // else. That is measured in tools/ship/schematicWriter-selfcheck.mjs, not
    // assumed. A Minecraft client renders all fourteen correctly.
    async build(opts = {}) {
        const size = opts.size || {};
        const w = Math.max(1, size.width  ?? opts.radius ?? 32);
        const h = Math.max(1, size.height ?? 32);
        const l = Math.max(1, size.length ?? opts.radius ?? 32);
        const cx = Math.floor(opts.center ? opts.center.x : camera.position.x);
        const cz = Math.floor(opts.center ? opts.center.z : camera.position.z);
        const o = opts.origin || { x: cx - (w >> 1), y: opts.baseY ?? 0, z: cz - (l >> 1) };
        const ox = Math.floor(o.x), oy = Math.floor(o.y), oz = Math.floor(o.z);
        const read = world.voxelAt ? world.voxelAt.bind(world) : () => 0;
        let unknown = 0;
        const voxelAt = (x, y, z) => {
            const v = read(ox + x, oy + y, oz + z) | 0;
            if (MC_NAME_FOR[v] === undefined) { unknown++; return 0; }   // a code the writer has no name for exports as air
            return v;
        };
        const r = await writeSchem({ width: w, height: h, length: l, voxelAt });
        return { ...r, origin: { x: ox, y: oy, z: oz }, dims: { width: w, height: h, length: l }, unknown };
    },
    async save(opts = {}) {
        try {
            const r = await this.build(opts);
            const name = opts.name || `swek-${r.dims.width}x${r.dims.height}x${r.dims.length}-${Date.now()}.schem`;
            const a = document.createElement("a");
            a.href = URL.createObjectURL(new Blob([r.bytes], { type: "application/octet-stream" }));
            a.download = name; a.click();
            setTimeout(() => URL.revokeObjectURL(a.href), 10000);
            console.log(`[schematic] wrote ${name}: ${r.dims.width}x${r.dims.height}x${r.dims.length}, ` +
                        `${r.paletteSize} block${r.paletteSize === 1 ? "" : "s"} in the palette, ${r.bytes.length} bytes gzipped` +
                        (r.unknown ? ` (${r.unknown} voxels had no Minecraft name and exported as air)` : ""));
            return { ok: true, name, bytes: r.bytes.length, palette: r.palette, dims: r.dims, unknown: r.unknown };
        } catch (e) { console.warn("[schematic] save failed:", e.message); return { ok: false, error: e.message }; }
    },
    pick() {
        const inp = document.createElement("input");
        inp.type = "file";
        inp.accept = ".schem,.schematic,.litematic,.ldr,.mpd";
        inp.addEventListener("change", async () => {
            const f = inp.files && inp.files[0];
            if (!f) return;
            console.log(`[schematic] loading ${f.name} (${(f.size / 1024).toFixed(0)} KB)…`);
            await window.schematic.load(await f.arrayBuffer(), { name: f.name });
        });
        inp.click();
    },
};
window.addEventListener("dragover", (e) => { if (e.dataTransfer && e.dataTransfer.types && e.dataTransfer.types.includes("Files")) e.preventDefault(); });
window.addEventListener("drop", async (e) => {
    const f = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
    if (!f || !/\.(schem|schematic|litematic|ldr|mpd)$/i.test(f.name)) return;   // ignore non-schematic drops
    e.preventDefault();
    console.log(`[schematic] dropped ${f.name} (${(f.size / 1024).toFixed(0)} KB)…`);
    await window.schematic.load(await f.arrayBuffer(), { name: f.name });
});
console.log("[SCHEMATIC] drop a Minecraft .schem/.schematic/.litematic or LEGO .ldr/.mpd onto the window (or schematic.pick()) to load a build and walk it.");
renderer.meshes.clear();

// Seed a small lake near origin so the water shader is visible
// immediately, before rain has had time to generate persistent water.
function seedStarterLake() {
    const VOXEL_WATER = 10;
    for (let dx = 0; dx < 5; dx++) {
        for (let dz = 0; dz < 5; dz++) {
            // y=19 sits just above the typical noise terrain at this XZ
            world.setVoxel(6 + dx, 19, 6 + dz, VOXEL_WATER);
        }
    }
}
seedStarterLake();
// Clear the _modified flags now — the starter lake voxels are re-seeded
// on every page load, so persisting them is wasteful (and makes "Reset
// World" feel non-empty since the lake is back). User-initiated voxel:set
// commands happen *after* this point, so their _modified flags survive
// and are still persisted by the autosave path.
for (const c of world.chunks.values()) {
    c._modified = false;
}
}
