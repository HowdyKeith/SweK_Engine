// WebGLEngine/tools/ship/limbCut-selfcheck.mjs
//
// A LIMB THAT IS CUT OFF IS OFF: rig/limbCut.mjs, as both animators use it, and render/EntityMeshRenderer.js, which draws the pieces.
// Run: node tools/ship/limbCut-selfcheck.mjs   (~2 s, with a browser)
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { CAP_FLOATS, FLESH, LimbCut, rimsOf } from "../../rig/limbCut.mjs";
import { MeshRigBridge } from "../../rig/RigSystem.js";
import { SkeletalAnimator } from "../../gpu/SkeletalAnimator.js";
import { buildProceduralTestRig } from "../../gpu/proceduralTestRig.js";
import { resolvePlaywright, HEADLESS_SHELL, webglLaunchArgs } from "./playwrightResolve.mjs";
import { startBridge } from "./pageOpen.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", ".."), t0 = Date.now(), J = JSON.stringify;
let fails = 0;
const ok = (n, c, d) => { console.log((c ? "  PASS  " : "  FAIL  ") + n + (d ? "   " + d : "")); if (!c) fails++; };

console.log("1. The pieces");
{
    // a body 0 with an arm 1-2-3, a leg 4-5, and a bone 6 on the hand that no skin follows; joints in another order than the bones
    const parents = [-1, 0, 1, 2, 0, 4, 3], joints = [5, 0, 3, 2, 1, 4], mats = (n) => Float32Array.from({ length: n * 16 }, (_, i) => i % 16 === 15 ? 1 : (i / 16 | 0) * 100 + i % 16), real = mats(6), c = new LimbCut(parents, joints);
    const took = (m) => joints.map((_, j) => [Math.round(m[j * 16] / 100), m[j * 16 + 15]]), same = (a, b) => J(a) === J(b), body = () => { const o = new Float32Array(96); c.write(-1, real, o); return took(o); };
    ok("nothing cut: one piece, every joint its own", c.size === 0 && c.limbs(real).length === 0 && body().every(([f, s], j) => f === j && s === 1));
    c.mark(2); const arm = c.limbs(real).map(took);
    ok("!! the arm off at 2: the body has its own joints, and 2 and 3 go with 1 and are the other side; the limb has 2 and 3, and all else goes with 2 and is the other side", same(body(), [[0, 1], [1, 1], [4, -1], [4, -1], [4, 1], [5, 1]]) && same(arm, [[[3, -1], [3, -1], [2, 1], [3, 1], [3, -1], [3, -1]]]), J([body(), arm]));
    c.mark(4); c.mark(3); const all = c.limbs(real).map(took);
    ok("!! and a leg off too, and the hand off the arm that flies: four pieces, every joint in exactly one", all.length === 3 && joints.every((_, j) => [body(), ...all].filter((p) => p[j][1] === 1).length === 1) && same(all[0][2], [3, -1]) && same(all[1].filter((p) => p[1] === 1).map((p) => p[0]), [0, 5]), J(all));
    c.mark(6); ok("   a bone that no skin follows is no piece; the root cannot be cut, nor one that is not there", c.limbs(real).length === 3 && (c.mark(0), c.mark(-1), c.mark(7), c.size === 4));
    ok("   a limb that is gone whole is not drawn, and one that is half gone is", c.limbs(real, (j) => joints[j] === 2).length === 2 && c.limbs(real, (j) => joints[j] === 5).length === 3);
    c.clear(); ok("   and whole again", c.size === 0 && body().every(([f, s], j) => f === j && s === 1));
}
const fake = { b: null, UNSIGNED_BYTE: 1, createBuffer: () => ({}), bindBuffer(_, b) { this.b = b; }, bufferData(_, d) { this.b.d = d; } }, mesh = buildProceduralTestRig(fake);
const bridgeOf = (m = mesh) => new MeshRigBridge(m, { bones: [0, 1, 2].map((y) => ({ id: "b" + y, parent: y ? "b" + (y - 1) : null, position: [0, y, 0] })) }, null);
for (const [name, make] of [["a creature with its own bones", () => new SkeletalAnimator(mesh)], ["and with a rig from the library", () => bridgeOf()]]) {
    const a = make(), whole = make(), pose = (b) => { b.localT[0][0] += 1; b.localT[2][0] += 3; }; a.onPose = whole.onPose = pose; a.update(0.1); whole.update(0.1); const M = (m, j) => [...m.subarray(j * 16, j * 16 + 15)];
    const before = J([...a.jointMatrices]) === J([...whole.jointMatrices]) && a.limbDraws().length === 0 && a.computeLimbJointMatrices() === null;
    a.markDetached(2); const atOnce = J([...a.limbDraws()[0].subarray(32, 48)]) === J([...whole.jointMatrices.subarray(32, 48)]); a.update(0.1); whole.update(0.1); const W = whole.jointMatrices, B = a.jointMatrices, [L, more] = a.limbDraws();
    ok(`!! ${name}: whole it is as it was; cut, the body goes by its own bones and the limb by its own, in the frame of the cut too`, before && atOnce && !more && J(M(B, 0)) === J(M(W, 0)) && J(M(B, 1)) === J(M(W, 1)) && J(M(B, 2)) === J(M(W, 1)) && B[47] === -1 && B[31] === 1 && J(M(L, 2)) === J(M(W, 2)) && J(M(L, 0)) === J(M(W, 2)) && L[47] === 1 && L[15] === -1 && J([...a.computeLimbJointMatrices()]) === J([...W]));
    a.clearDetached(); a.update(0.1); whole.update(0.1); ok("   ...and whole again after", J([...a.jointMatrices]) === J([...whole.jointMatrices]) && a.limbDraws().length === 0);
}
{
    const a = bridgeOf(); a.onPose = (b) => { b.localT[2][0] += 3; b.localR[2].set([0, 0, Math.sin(0.4), Math.cos(0.4)]); }; a.limbLifetime = 1; a.limbFadeDuration = 0.5; a.update(0.1); a.markDetached(2);
    const far = () => { const m = a.limbDraws()[0], p = [0.5, 1.8, 0.2], q = [0, 1, 2].map((r) => m[32 + r] * p[0] + m[36 + r] * p[1] + m[40 + r] * p[2] + m[44 + r]); return Math.hypot(q[0] - a.curWorld[44], q[1] - a.curWorld[45], q[2] - a.curWorld[46]); };
    a.update(0.1); const full = far(); while (!a._fadingBones.size) a.update(0.05); a.update(0.25); const half = far(); a.update(0.25); ok("!! a limb that fades shrinks toward its own bone, where that is, and is then not drawn", Math.abs(half / full - 0.5) < 0.01 && a.limbDraws().length === 0, `${half.toFixed(3)} of ${full.toFixed(3)}`);
    const keep = bridgeOf(); keep.cleanStump = false; keep.markDetached(2); keep.update(0.1); ok("   with cleanStump off the limb's skin stays on the body too", keep.jointMatrices[47] === 1 && keep.limbDraws().length === 1);
}
{
    // The lids. The rig is a tube of eight sides, cut at 2 where its skin is half one bone's and half the next's: the ring at 1.5.
    const a = bridgeOf(); a.onPose = (b) => { b.localT[2][0] += 3; b.localR[2].set([0, 0, Math.SQRT1_2, Math.SQRT1_2]); }; a.update(0.1); a.markDetached(2); a.update(0.1); const [limb] = a.limbDraws(), ring = 0.3;
    const lid = (m) => { const o = a.cut.caps(mesh, m, []), T = []; for (let i = 0; i < o.length; i += CAP_FLOATS * 3) { const c = [0, 1, 2].map((k) => o.slice(i + k * CAP_FLOATS, i + k * CAP_FLOATS + 9)), u = [0, 1, 2].map((k) => c[1][k] - c[0][k]), v = [0, 1, 2].map((k) => c[2][k] - c[0][k]); T.push({ area: Math.hypot(u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]) / 2, c }); }
        return { n: T.length, area: T.reduce((s, t) => s + t.area, 0), bone: T.filter((t) => J(t.c[0].slice(6)) === J(FLESH.core)).reduce((s, t) => s + t.area, 0), up: T[0]?.c[0].slice(3, 6).map((x) => Math.round(x * 100) / 100 || 0), all: T.flatMap((t) => t.c) }; };
    const B = lid(a.jointMatrices), L = lid(limb), full = 8 * 0.5 * ring * ring * Math.sin(Math.PI / 4), off = (c, p) => Math.hypot(c[0] - p[0], c[1] - p[1], c[2] - p[2]), by = a.curWorld.subarray(32, 48);
    ok("!! *** BOTH ENDS ARE CLOSED ***: the lid of each is the whole of the tube's inside, bone in the middle and flesh round it, and looks away from its own piece", [B, L].every((x) => x.n === 24 && Math.abs(x.area - full) < 1e-5 && Math.abs(x.bone / full - 0.09) < 1e-4) && J(B.up) === "[0,1,0]" && J(L.up) === "[1,0,0]", J([B, L].map(({ n, area, bone, up }) => [n, area, bone, up])));
    ok("   ...at the cut of each: the body's at 1.5, and the limb's half a unit below its own bone, where that is, lying as it lies", B.all.every((c) => Math.abs(c[1] - 1.5) < 1e-6 && off(c, [0, 1.5, 0]) < ring + 1e-6) && L.all.every((c) => Math.abs(c[0] - (by[12] + 0.5)) < 1e-5 && off(c, [by[12] + 0.5, by[13], by[14]]) < ring + 1e-5), J([...by.subarray(12, 15)]));
    const again = a.cut.rims(-1, mesh) === a.cut.rims(-1, mesh); a.cleanStump = false; a.update(0.1); const none = a.cut.caps(mesh, a.jointMatrices, []).length; a.cleanStump = true; a.markDetached(1); a.update(0.1); const lower = lid(a.jointMatrices), mid = a.limbDraws().map(lid);
    ok("   ...found once, and again after another cut: the piece between two cuts has two lids. A body that keeps the limb's skin has none", again && none === 0 && lower.all.every((c) => Math.abs(c[1] - 0.5) < 1e-6) && lower.n === 24 && J(mid.map((m) => m.n).sort()) === "[24,48]", J([again, none, lower.n, mid.map((m) => m.n)]));
    // other skins: cut across the edges and not along them, by weights; with the seam of a texture, where the corners are there twice; with a hole in it; and a sheet, which has no inside
    const tube = (sides, { seam = false, skip = -1, round = 2 * Math.PI } = {}) => { const n = sides + (seam || round < 6 ? 1 : 0), m = { positions: [], indices: [], jointsData: [], weightsData: [] }; for (const y of [0, 1]) for (let i = 0; i < n; i++) { const t = i / sides * round; m.positions.push(Math.cos(t), y, Math.sin(t)); m.jointsData.push(0, 1, 0, 0); m.weightsData.push(...(y ? [0.2, 0.8] : [0.7, 0.3]), 0, 0); }
        for (let i = 0; i < sides; i++) if (i !== skip) { const j = (i + 1) % n; m.indices.push(i, i + n, j + n, i, j + n, j); } return m; }, rim = (m) => rimsOf(m, [true, false]), seen = (L) => L.map((l) => l.length);
    const cut = 0.4 / (0.4 + 0.6), at = rim(tube(12))[0] || [];
    ok("!! a cut across the edges goes where the weights are even; a seam of the texture does not open it, nor a hole of one side; a sheet has no lid", J(seen(rim(tube(12)))) === "[24]" && at.every((p) => Math.abs(p.p[1] - cut) < 1e-5) && J(seen(rim(tube(12, { seam: true })))) === "[24]" && J(seen(rim(tube(12, { skip: 5 })))) === "[23]" && !rim(tube(12, { round: 2 })).length && !rim({}).length, J([seen(rim(tube(12))), at[0]?.p[1], seen(rim(tube(12, { seam: true }))), seen(rim(tube(12, { skip: 5 }))), seen(rim(tube(12, { round: 2 })))]));
}

console.log("\n2. Drawn, by the engine's own renderer");
const run = async () => {
    const pw = resolvePlaywright(createRequire(import.meta.url)); if (!pw.chromium) return { why: "no playwright" };
    const site = await startBridge(ENG), browser = await pw.chromium.launch({ executablePath: HEADLESS_SHELL, args: webglLaunchArgs().args });
    try {
        const page = await browser.newPage(), errors = []; page.on("pageerror", (e) => errors.push(e.message)); page.on("console", (m) => { if (m.type() === "error" && /EntityMesh/.test(m.text())) errors.push(m.text()); });
        await page.route("**/limb-blank.html", (r) => r.fulfill({ contentType: "text/html", body: "<!doctype html><title>limbs</title>" })); await page.goto(`${site.base}/limb-blank.html`);
        const out = await page.evaluate(async () => {
            const { EntityMeshRenderer } = await import("/render/EntityMeshRenderer.js"), { buildProceduralTestRig } = await import("/gpu/proceduralTestRig.js"), { MeshRigBridge } = await import("/rig/RigSystem.js");
            const N = 200, gl = Object.assign(document.createElement("canvas"), { width: N, height: N }).getContext("webgl2"), mesh = buildProceduralTestRig(gl), R = new EntityMeshRenderer(gl, { gl, cache: new Map([["rig", mesh]]), loadAsset() {} });
            // ten units to the picture, straight on, and the same for the light
            const vp = new Float32Array([0.2, 0, 0, 0, 0, 0.2, 0, 0, 0, 0, -0.02, 0, 0, -0.6, 0, 1]), cam = { position: { x: 0, y: 3, z: 20 }, yaw: 0, pitch: 0, getViewProjMatrix: () => vp }, E = (id, x) => ({ id, kind: "prop", assetId: "rig", x, y: 0, z: 0, scale: 1 }), px = new Uint8Array(N * N * 4);
            const depth = gl.createFramebuffer(), T = [0, 1].map(() => gl.createTexture()); gl.bindFramebuffer(gl.FRAMEBUFFER, depth);
            [[gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, gl.COLOR_ATTACHMENT0], [gl.DEPTH_COMPONENT24, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, gl.DEPTH_ATTACHMENT]].forEach(([a, b, c, d], i) => { gl.bindTexture(gl.TEXTURE_2D, T[i]); gl.texImage2D(gl.TEXTURE_2D, 0, a, N, N, 0, b, c, null); for (const f of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, f, gl.NEAREST); if (i) gl.framebufferTexture2D(gl.FRAMEBUFFER, d, gl.TEXTURE_2D, T[i], 0); }); gl.drawBuffers([gl.NONE]);
            const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return o; }, P = gl.createProgram(); gl.attachShader(P, sh(gl.VERTEX_SHADER, "#version 300 es\nvoid main(){gl_Position=vec4(vec2(gl_VertexID&1,gl_VertexID>>1)*4.-1.,0,1);}")); gl.attachShader(P, sh(gl.FRAGMENT_SHADER, "#version 300 es\nprecision highp float;uniform sampler2D d;out vec4 o;void main(){o=vec4(texelFetch(d,ivec2(gl_FragCoord.xy),0).r<1.?1.:0.,0,0,1);}")); gl.linkProgram(P); const none = gl.createVertexArray();
            const draw = (ents, shadow) => { gl.viewport(0, 0, N, N); gl.bindVertexArray(null); gl.bindFramebuffer(gl.FRAMEBUFFER, shadow ? depth : null); gl.clearColor(0, 0, 0, 0); gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
                if (shadow) { R.renderDepth(ents, vp); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.disable(gl.DEPTH_TEST); gl.useProgram(P); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, T[1]); gl.bindVertexArray(none); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.bindVertexArray(null); gl.bindTexture(gl.TEXTURE_2D, null); } else R.render(ents, cam);
                gl.readPixels(0, 0, N, N, gl.RGBA, gl.UNSIGNED_BYTE, px); return px.slice(); };
            // blobs of drawn pixels: how many, and the box round each in units of the world
            const blobs = (b) => { const seen = new Uint8Array(N * N), on = (i) => b[i * 4] + b[i * 4 + 1] + b[i * 4 + 2] > 0, L = []; for (let s = 0; s < N * N; s++) { if (seen[s] || !on(s)) continue; let x0 = N, x1 = 0, y0 = N, y1 = 0, n = 0; const q = [s]; seen[s] = 1; while (q.length) { const i = q.pop(), x = i % N, y = i / N | 0; n++; x0 = Math.min(x0, x); x1 = Math.max(x1, x + 1); y0 = Math.min(y0, y); y1 = Math.max(y1, y + 1); for (const [k, c] of [[i - 1, x > 0], [i + 1, x < N - 1], [i - N, y > 0], [i + N, y < N - 1]]) if (c && !seen[k] && on(k)) { seen[k] = 1; q.push(k); } } if (n > 5) L.push([x0, x1, y0, y1].map((v, i) => +(v / 20 - (i < 2 ? 5 : 2)).toFixed(2))); } return L.sort((a, c) => a[2] - c[2] || a[0] - c[0]); };
            const O = { boxes: {} }, pose = (x) => (b) => { b.localT[0][0] = -1; b.localT[1][0] = b.localT[0][1] = b.localT[0][2] = b.localT[1][2] = b.localT[2][2] = 0; b.localT[1][1] = 1; b.localT[2][0] = x; b.localT[2][1] = 2; for (const r of b.localR) r.set([0, 0, 0, 1]); }, lib = new MeshRigBridge(mesh, { bones: [0, 1, 2].map((y) => ({ id: "b" + y, parent: y ? "b" + (y - 1) : null, position: [0, y, 0] })) }, null);
            R._animators.set("lib", lib); draw([E("own", 0), E("lib", 0)]); const own = R._animators.get("own"); R.program0 = R.program;
            own.onPose = null; own.timeScale = 0; const other = () => { own.onPose = pose(0); return draw([E("own", 2)]); }, alone = other();
            for (const [id, a] of [["own", own], ["lib", lib]]) { a.onPose = pose(2); const joined = blobs(draw([E(id, 0)])).length; a.markDetached(2); draw([E(id, 0)]); O.boxes[id] = { joined, color: blobs(draw([E(id, 0)])), shadow: blobs(draw([E(id, 0)], 1)) }; a.onPose = pose(-1); draw([E(id, 0)]); O.boxes[id].later = blobs(draw([E(id, 0)])); }
            // one whole creature beside one that is cut: drawn to the bit as when it was alone, by the program without a discard
            own.clearDetached(); own.onPose = pose(0); lib.onPose = pose(-1); const both = draw([E("lib", -2), E("own", 2)]); let differ = 0; for (let i = 0; i < N * N; i++) if (i % N >= N / 2) for (let c = 0; c < 4; c++) if (both[i * 4 + c] !== alone[i * 4 + c]) differ++; O.differ = differ; O.left = blobs(both).length;
            // looked at from its end, a tube without a lid is its own thin edge, and throws a ring for a shadow: both pieces lie on their backs, the cut toward us or away
            for (const [id, a] of [["own", own], ["lib", lib]]) { a.onPose = pose(2); a.markDetached(2); const E2 = () => ({ ...E(id, 0), tiltX: Math.PI / 2, y: 2.5 }); draw([E2()]); const red = (b) => { let n = 0, bone = 0; for (let i = 0; i < N * N * 4; i += 4) { if (b[i] > 20 && b[i] > 2 * b[i + 1]) n++; else if (b[i] > 60 && b[i + 2] < 0.85 * b[i]) bone++; } return [n, bone]; };
                const c = draw([E2()]), s = draw([E2()], 1); O.lids = { ...O.lids, [id]: { color: blobs(c), red: red(c), shadow: blobs(s), filled: s.filter((v, i) => i % 4 === 0 && v > 0).length } }; const m = { ...E2(), kind: "ogre_hp_tech" }; draw([m]); O.lids[id].machine = red(draw([m])); a.clearDetached(); }
            O.back = R.program === R.program0; O.discards = [R.program, R.depthProgram, R._cutSet.program, R._cutSet.depthProgram].map((p) => gl.getAttachedShaders(p).some((s) => /#define CUT/.test(gl.getShaderSource(s)))); O.error = gl.getError(); return O;
        });
        return { out, errors };
    } finally { await Promise.race([browser.close(), new Promise((r) => setTimeout(r, 5000))]); await site.stop(); }
};
const r = await run().catch((e) => ({ why: e.message.slice(0, 400) }));
ok("the browser drew (no browser here: NOT A PASS)", !!r.out && !r.errors.length && r.out.error === 0, r.why || J(r.errors));
if (r.out) {
    const near = (a, b) => a.length === b.length && a.every((v, i) => Math.abs(v - b[i]) < 0.11), { boxes, differ, left, back, discards } = r.out;
    for (const [id, name] of [["own", "with its own bones"], ["lib", "with a rig from the library"]]) { const B = boxes[id];
        // rings of skin at 0, 0.5, 1, 1.5 and 2, feet on the ground plus half a unit; the third and fourth follow bone 1 wholly or by half, so the cut runs at 1.5
        ok(`!! *** THE LIMB IS OFF ***, ${name}: one thing before; after, two and no more, the body up to the cut with straight sides where its bones are, and the limb from the cut up where it flew`, B.joined === 1 && B.color.length === 2 && near(B.color[0].slice(0, 2), [-1.3, -0.7]) && near(B.color[0].slice(2), [0.5, 2]) && Math.abs(B.color[1][0] - 0.7) < 0.11 && Math.abs(B.color[1][1] - 1.3) < 0.11 && Math.abs(B.color[1][3] - 3.5) < 0.11, J(B));
        ok("   ...its shadow the same", J(B.shadow) === J(B.color)); ok("   ...and it flies on: the limb has moved and the body has not", B.later.length === 2 && J(B.later[0]) === J(B.color[0]) && near(B.later[1].slice(0, 2), [-2.3, -1.7]), J(B.later)); }
    for (const [id, name] of [["own", "with its own bones"], ["lib", "with a rig from the library"]]) { const { red, shadow, filled, machine } = r.out.lids[id], disc = 2 * 8 * 0.5 * 0.09 * Math.sin(Math.PI / 4) * 400;
        ok(`!! ${name}, looked at from its end: both pieces are closed where the creature stands, flesh round bone, and so are their shadows; a machine has no flesh in it`, shadow.length === 2 && shadow.every((b) => near(b.slice(2), [2.7, 3.3])) && Math.abs(filled / disc - 1) < 0.1 && red[0] > 0.3 * disc && red[1] > 0 && machine[0] === 0, J([red, shadow, filled, Math.round(disc), machine])); }
    ok("!! a whole creature beside it is drawn to the bit as before, by the shaders that never throw a pixel away, and the renderer has those back", differ === 0 && left === 3 && back && J(discards) === "[false,false,true,true]", J([differ, left, back, discards]));
}
console.log(`\n${fails ? `FAIL -- ${fails} check(s)` : "PASS"} (${Date.now() - t0} ms)`); process.exit(fails ? 1 : 0);

// SABOTAGE LOG, 2027-01-02: 21 faults in copies, an unchanged control green, ALL RED. In rig/limbCut.mjs: joints that stay with their own piece, sides not told apart, every cut one limb, an old table after a second cut, a limb held by its first joint
// and not by its cut, a gone limb drawn, limbs sharing one array. In render/EntityMeshRenderer.js: the color not trimmed, the shadow not, the limb not drawn, throwing no shadow, whole creatures trimmed too, the programs not given back, the cut ones drawn
// by the plain programs. In rig/RigSystem.js: the body keeping the limb, cleanStump ignored, a fade toward the wrong place, never whole again. In gpu/SkeletalAnimator.js: no place in the frame of the cut, the cut never written, never whole again.

// SABOTAGE LOG, 2027-01-02, the lids: 16 faults in copies, an unchanged control green, ALL RED. In render/EntityMeshRenderer.js: no lids, none in the shadow, none for the limb, a machine that bleeds, lids at another creature's place, skinned a second time.
// In rig/limbCut.mjs: old rims after a second cut, a lid for a body not trimmed, the cut halfway along each edge, a rim opened by a seam or by a hole, a sheet given a lid, a lid that looks into its piece, no bone, a lid posed by one corner and not two,
// the limb's lid on the body's rims. The one at another creature's place was green first: the check of the shadows' boxes asked only for two of them, and asks now where they are.
