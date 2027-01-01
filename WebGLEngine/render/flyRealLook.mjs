// WebGLEngine/render/flyRealLook.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/flyRealRun-selfcheck.mjs
//
// THE REAL FLY'S PICTURE, with the vendored three.js on WebGL2 (registered first: docs/fly-real.md).
//
//   graphicsCard(canvas?)          { webgl2, renderer, software }: can this browser draw it, and is the "card" really a program
//   createLook({ canvas, parts, bodies, wingBodies })   the scene; parts is what render/flyRealWorker.mjs hands over; `mist: false` draws every wing at full size, for the gates
//     look.resize(w, h, scale)     the picture's size in device pixels; scale is how much finer the moving picture is drawn before it is brought down
//     look.live(view)              one picture of a moving fly: two lights with soft shadows, reflections, and the sky each point was found to see
//     look.settle(view)            one more light sample of a fly that stands still; the picture is the average so far, and look.samples says of how many
//     look.show(share)             puts the picture on the canvas: 0 the last live one, 1 the average
//   view = { rows, wingRows, beats, open, fan, eye, at, fov, turn, ground, spread, balls, middle }   rows are boneRows() of the pose; wingRows the wings' rows, once per beat of a blurred stroke
//
// HOW IT IS DRAWN. The whole solid fly is one draw call with one shader: what a point is made of (its colour, how clear it is, how it shines) comes with the vertex. A vertex belongs to one bone, whose place is read from a
// small texture. Light: a warm key and a cool rim, each as wide as a studio lamp, and an open sky. Standing still, every sample puts each lamp at another spot of its area and casts real shadows, and the average
// is what a camera would see. Moving, the same three lights are worked out in one go: soft edges from how far the blocker is, and the sky from the share each point sees (baked into fly.bin), so
// the two pictures are the same fly under the same light. THE LOOK IS CHOSEN BY EYE; nothing here is a measurement of a fly's skin.
import * as T from "../vendor/three/three.module.js";
import { NOISE } from "./flyRealMesh.mjs";
import { THIN, dotOf } from "./flyRealThin.mjs";
import { ROOM } from "./flyRealRoom.mjs";

const SOFTWARE = /swiftshader|llvmpipe|softpipe|software|basic render|warp/i;
/** What this browser draws with. A software renderer would take a tenth of a second and more for each picture, so the page asks first. */
export function graphicsCard(canvas = document.createElement("canvas")) {
    let gl = null; try { gl = canvas.getContext("webgl2", { failIfMajorPerformanceCaveat: false }); } catch { gl = null; }
    if (!gl) return { webgl2: false, renderer: "", software: false };
    const x = gl.getExtension("WEBGL_debug_renderer_info"), renderer = String(gl.getParameter(x ? x.UNMASKED_RENDERER_WEBGL : gl.RENDERER) || ""), lose = gl.getExtension("WEBGL_lose_context");
    if (lose) lose.loseContext();
    return { webgl2: true, renderer, software: SOFTWARE.test(renderer) };
}

const SKY = Object.freeze({ colour: "#aebfdc", power: 1.15 }), KEY = Object.freeze({ colour: "#fff0da", power: 3.4, dir: [0.42, 0.62, 0.95], wide: 17 }), RIM = Object.freeze({ colour: "#d3e2ff", power: 3.0, dir: [-0.86, -0.42, 0.52], wide: 13 });
const NIGHT = [0.0016, 0.0022, 0.0044], MAP = 2048, DEEP = 24;
const halton = (i, b) => { let f = 1, r = 0; while (i > 0) { f /= b; r += f * (i % b); i = Math.floor(i / b); } return r; };
/** A direction within `wide` degrees of `dir`, spread evenly over the lamp. */
const around = (dir, wide, u, v) => { const a = new T.Vector3(...dir).normalize(), t = new T.Vector3(0, 0, 1).cross(a).normalize(), b = a.clone().cross(t), r = Math.tan(wide * Math.PI / 180) * Math.sqrt(u), p = v * 6.283185307179586; return a.addScaledVector(t, r * Math.cos(p)).addScaledVector(b, r * Math.sin(p)).normalize(); };

// ---- shader pieces ----
const VERTEX_HEAD = `
attribute vec4 paint, shine, meta, round;
uniform highp sampler2D bones;
varying vec4 vPaint, vShine; varying vec3 vMeta, vHere, vRound, vWorld;
vec4 row0, row1, row2;
void readBone() {
  int b = int(meta.x + 0.5);
  #ifdef WINGS
  b = BODY_COUNT + gl_InstanceID * 2 + (b == WING_RIGHT ? 1 : 0);
  #endif
  row0 = texelFetch(bones, ivec2(0, b), 0); row1 = texelFetch(bones, ivec2(1, b), 0); row2 = texelFetch(bones, ivec2(2, b), 0);
}
vec3 turned(vec3 v) { return vec3(dot(row0.xyz, v), dot(row1.xyz, v), dot(row2.xyz, v)); }
vec3 placed(vec3 v) { return vec3(dot(row0, vec4(v, 1.0)), dot(row1, vec4(v, 1.0)), dot(row2, vec4(v, 1.0))); }`;
const FRAGMENT_HEAD = `
varying vec4 vPaint, vShine; varying vec3 vMeta, vHere, vRound, vWorld;
uniform highp sampler3D noiseBlock;
uniform float uLive; uniform vec3 uSky; uniform vec4 uSoft; uniform mat3 uLamp[3]; uniform vec2 uDeep; uniform vec2 uGlance; uniform vec3 uBeats; uniform float uFlat; uniform vec4 uBalls[6];
vec4 noiseAt(vec3 p) { vec4 t = texture(noiseBlock, p * ${(1 / NOISE.cells).toFixed(6)}) * 2.007874 - 1.007874; return vec4(t.xyz * ${NOISE.slope.toFixed(2)}, t.w * ${NOISE.height.toFixed(2)}); }
// what an open sky with a cosine fall-off gives a surface whose normal is at cosine c from straight up: 2/3 facing up, 0.212 upright, 0 facing down
float skyOn(float c) { c = clamp(c, -1.0, 1.0); float a = acos(c); return 0.2122066 * (sqrt(1.0 - c * c) + (PI - a) * c); }
float grain(vec2 p) { return fract(52.9829189 * fract(dot(p, vec2(0.06711056, 0.00583715)))); }
vec2 disk(int i, float n, float turn) { float a = float(i) * 2.399963229728653 + turn; return vec2(cos(a), sin(a)) * sqrt((float(i) + 0.5) / n); }
vec2 crowd(int i, float n, float turn) { float a = float(i) * 2.399963229728653 + turn, r = (float(i) + 0.5) / n; return vec2(cos(a), sin(a)) * r * sqrt(r); }   // more of them near the middle
// a lamp's shadow. soft < 0: this lamp is off. soft = 0: one sample of a lamp that is moved between samples, so a plain edge. soft > 0: the edge a lamp of that width would give, from how far the blocker is.
float lampShadow(sampler2D map, vec2 size, float bias, float soft, vec4 coord, vec3 n) {
  if (soft < 0.0) return 1.0;
  vec3 p = coord.xyz / coord.w; if (p.x <= 0.0 || p.x >= 1.0 || p.y <= 0.0 || p.y >= 1.0 || p.z >= 1.0) return 1.0;
  float z = p.z + bias;
  if (soft == 0.0) {
    vec2 q = p.xy * size - 0.5, f = fract(q), b = (floor(q) + 0.5) / size, e = vec2(1.0 / size.x, 0.0);
    vec4 s = vec4(step(z, textureLod(map, b, 0.0).r), step(z, textureLod(map, b + e.xy, 0.0).r), step(z, textureLod(map, b + e.yx, 0.0).r), step(z, textureLod(map, b + e.xx, 0.0).r));
    return mix(mix(s.x, s.y, f.x), mix(s.z, s.w, f.x), f.y);
  }
  // the surface leans: how much its depth changes across the filter
  vec2 lean = uDeep.x * n.xy / max(abs(n.z), 0.25) * sign(n.z); float turn = grain(gl_FragCoord.xy) * PI2, reach = soft * uDeep.y, sum = 0.0, hits = 0.0;
  for (int i = 0; i < 18; i++) { vec2 o = crowd(i, 18.0, turn) * reach; float d = textureLod(map, p.xy + o, 0.0).r, r = z + dot(lean, o) - 0.0008; if (d < r) { sum += d; hits += 1.0; } }
  if (hits < 0.5) return 1.0;
  float w = clamp(soft * (z - sum / hits), 1.2 / size.x, reach), lit = 0.0;
  for (int i = 0; i < 24; i++) { vec2 o = disk(i, 24.0, turn) * w; lit += step(z + dot(lean, o) - 0.0006 - 0.10 * w, textureLod(map, p.xy + o, 0.0).r); }
  return lit / 24.0;
}`;
const LAMPS = T.ShaderChunk.lights_fragment_begin.replace(/getShadow\( directionalShadowMap\[ i \], directionalLightShadow\.shadowMapSize, directionalLightShadow\.shadowIntensity, directionalLightShadow\.shadowBias, directionalLightShadow\.shadowRadius, vDirectionalShadowCoord\[ i \] \)/,
    "lampShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowBias, uSoft[ i ], vDirectionalShadowCoord[ i ], uLamp[ i ] * flyUp )");
if (!LAMPS.includes("lampShadow(")) throw new Error("flyRealLook: three.js no longer spells its directional shadow the way this file replaces it");
// light through a thin limb: warm, strongest with the lamp behind it. The sky's share of it, when moving, is the average of the same formula over the sky
const THROUGH = `
{ vec3 tint = pow(max(diffuseColor.rgb, vec3(1e-4)), vec3(0.72)) * vec3(1.0, 0.62, 0.34); DirectionalLight lamp;
  #pragma unroll_loop_start
  for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) { lamp = directionalLights[ i ]; { float back = saturate(-dot(normal, lamp.direction)) * 0.85 + 0.15, ahead = pow(saturate(dot(geometryViewDir, -lamp.direction)), 3.0); reflectedLight.directDiffuse += lamp.color * tint * vPaint.a * (0.13 * back + 0.34 * ahead * back); } }
  #pragma unroll_loop_end
  float under = 0.15 + 0.85 * skyOn(-flyUp.z);
  reflectedLight.directDiffuse += uLive * uSky * tint * vPaint.a * (0.13 * under + 0.34 * uGlance.x * under);
}`;

function patch(material, uniforms, { wings = false, bodies = 0, wingRight = 0 } = {}) {
    material.defines = { ...(material.defines || {}), ...(wings ? { WINGS: 1, BODY_COUNT: bodies, WING_RIGHT: wingRight } : {}) };
    material.onBeforeCompile = (s) => {
        Object.assign(s.uniforms, uniforms);
        s.vertexShader = s.vertexShader.replace("#include <common>", `#include <common>\n${VERTEX_HEAD}`)
            .replace("#include <beginnormal_vertex>", "readBone();\nvec3 objectNormal = turned(vec3(normal));")
            .replace("#include <begin_vertex>", "vec3 transformed = placed(position);\nvPaint = paint; vShine = shine; vMeta = meta.yzw / 255.0; vHere = position + vec3(mod(meta.x, 7.0) * 0.37, mod(meta.x, 5.0) * 0.53, 0.0); vRound = mat3(modelMatrix) * turned(round.xyz); vWorld = (modelMatrix * vec4(transformed, 1.0)).xyz;" + (wings ? "\nvRound = round.xyz;" : ""));
        let f = s.fragmentShader.replace("#include <shadowmap_pars_fragment>", `#include <shadowmap_pars_fragment>\n${FRAGMENT_HEAD}`)
            .replace("#include <color_fragment>", `diffuseColor.rgb = vPaint.rgb * (1.0 + 0.30 * noiseAt(vHere * 9.0).w + 0.16 * noiseAt(vHere * 42.0).w);
${wings ? "" : "if (vMeta.z > 0.5) { float spot = dot(normalize(vRound), normalize(cameraPosition - vWorld)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.030, 0.004, 0.004), 0.60 * smoothstep(0.91, 0.99, spot)); }"}`)
            .replace("#include <roughnessmap_fragment>", `float roughnessFactor = ${wings ? "vMeta.z > 0.5 ? mix(vShine.x, 0.58, uBeats.z) : vShine.x" : "vShine.x"};`)
            .replace("#include <normal_fragment_maps>", `{ vec3 g = ${wings ? "vMeta.z > 0.5 ? noiseAt(vHere * 2.2).xyz * 0.10 + noiseAt(vHere * 9.0).xyz * 0.045 : 0.055 * noiseAt(vHere * 170.0).xyz" : "0.055 * vMeta.y * (noiseAt(vHere * 170.0).xyz + 0.8 * noiseAt(vHere * 420.0).xyz)"}; g = (viewMatrix * vec4(g, 0.0)).xyz; normal = normalize(normal - (g - dot(g, normal) * normal)); }
vec3 flyUp = inverseTransformDirection(normal, viewMatrix);`)
            .replace("#include <lights_fragment_begin>", LAMPS)
            .replace("#include <lights_fragment_maps>", "#include <lights_fragment_maps>\niblIrradiance = vec3(0.0);\nirradiance += uLive * uSky * skyOn(flyUp.z) * vMeta.x;");
        if (wings) {
            f = f.replace("#include <lights_physical_fragment>", "#include <lights_physical_fragment>\nmaterial.iridescence = vMeta.z > 0.5 ? 1.0 : 0.0; material.iridescenceThickness = 150.0 + 330.0 * (1.0 - vRound.y) + 90.0 * noiseAt(vHere * 1.9).w + 60.0 * sin(vRound.x * 9.0);\nif (vMeta.z <= 0.5) material.specularColor = vec3(0.04);")
                .replace("#include <opaque_fragment>", "{ float a = vMeta.z > 0.5 ? mix(0.11, 0.34, uBeats.z) / uBeats.x : uBeats.y; vec3 d = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse, sp = reflectedLight.directSpecular + reflectedLight.indirectSpecular; sp = sp / (1.0 + 0.55 * max(sp.r, max(sp.g, sp.b))); gl_FragColor = vec4(d * a * (1.0 + 0.9 * uBeats.z) + 0.62 * sp * (vMeta.z > 0.5 ? 1.0 / uBeats.x : uBeats.y), a); }");
        } else {
            f = f.replace("#include <lights_physical_fragment>", "#include <lights_physical_fragment>\nmaterial.clearcoat = vShine.y; material.clearcoatRoughness = max(vShine.z, 0.0525) + geometryRoughness * 0.5; material.sheenColor *= vShine.w;")
                .replace("#include <lights_fragment_end>", `#include <lights_fragment_end>\n${THROUGH}
// the sky's own gleam, which the still picture gets from its many sky samples
{ vec3 r = inverseTransformDirection(reflect(-geometryViewDir, normal), viewMatrix); float g = smoothstep(-0.35, 1.0, r.z) * max(r.z + 0.2, 0.0); reflectedLight.indirectSpecular += uLive * uSky * 0.27 * g * vMeta.x * EnvironmentBRDF(normal, geometryViewDir, material.specularColor, material.specularF90, material.roughness); }`);
        }
        s.fragmentShader = f.replace("#include <dithering_fragment>", "#include <dithering_fragment>\nif (uFlat > 0.5) gl_FragColor = vec4(1.0);");
    };
    material.customProgramCacheKey = () => `flyreal-${wings ? "wings" : "skin"}`;
    return material;
}

const NOISE_2D = "vec4 groundNoise(vec3 p) { return texture(noiseBlock, p * " + (1 / NOISE.cells).toFixed(6) + ") * 2.007874 - 1.007874; }";

const blank = () => ({ position: new Float32Array(12), normal: new Int8Array(16), paint: new Uint8Array(16), shine: new Uint8Array(16), meta: new Uint8Array(16), round: new Int8Array(16), index: new Uint16Array(6), split: 1 });   // a fly of two triangles without a size

/** parts: what the worker made (loadParts), or nothing yet: then `rehearse` can make the card ready meanwhile, and `fill` hands the parts over when they are there. room: loadRoom's promise (render/flyRealRoom.mjs), which `rehearse` waits for; nothing, or a promise of nothing: the room is drawn here. */
export function createLook({ canvas, parts = null, room: given = null, bodies, wingBodies, mist: misty = true }) {
    const rd = new T.WebGLRenderer({ canvas, antialias: false, alpha: false, powerPreference: "default", preserveDrawingBuffer: false });
    rd.toneMapping = T.NoToneMapping; rd.outputColorSpace = T.LinearSRGBColorSpace; rd.shadowMap.enabled = true; rd.shadowMap.type = T.BasicShadowMap; rd.setPixelRatio(1); rd.autoClear = true; rd.setClearColor(0x000000, 1);
    const scene = new T.Scene(), fly = new T.Group(), camera = new T.PerspectiveCamera(12, 1, 1, 80), BEATS = 32, MIST_FROM = 0.9e6; scene.add(fly); scene.background = new T.Color(...NIGHT); camera.up.set(0, 0, 1);

    // ---- the bones: three texels a body, then two rows (left, right) for every beat of a blurred wing stroke
    const boneTex = new T.DataTexture(new Float32Array((bodies + BEATS * 2) * 12), 3, bodies + BEATS * 2, T.RGBAFormat, T.FloatType); boneTex.magFilter = boneTex.minFilter = T.NearestFilter; boneTex.generateMipmaps = false;
    const blockOf = (data, n) => { const b = new T.Data3DTexture(data, n, n, n); b.format = T.RGBAFormat; b.type = T.UnsignedByteType; b.wrapS = b.wrapT = b.wrapR = T.RepeatWrapping; b.magFilter = T.LinearFilter; b.minFilter = T.LinearMipmapLinearFilter; b.generateMipmaps = true; b.needsUpdate = true; return b; };
    const sky = new T.Color(SKY.colour).multiplyScalar(SKY.power);
    const U = { bones: { value: boneTex }, noiseBlock: { value: blockOf(new Uint8Array(4), 1) }, uLive: { value: 1 }, uSky: { value: new T.Vector3(sky.r, sky.g, sky.b) }, uSoft: { value: new T.Vector4(0, 0, -1, 0) }, uLamp: { value: [new T.Matrix3(), new T.Matrix3(), new T.Matrix3()] }, uDeep: { value: new T.Vector2() }, uGlance: { value: new T.Vector2() }, uBeats: { value: new T.Vector3(1, 1, 0) }, uFlat: { value: 0 }, uBalls: { value: Array.from({ length: 6 }, () => new T.Vector4()) }, uSlide: { value: new T.Vector2() } };

    const drop = function () { this.array = null; }, attr = (a, n, unit = false) => new T.BufferAttribute(a, n, unit).onUpload(drop);   // once the card has them the page keeps no copy
    const geometryOf = (p, instanced = false) => { const g = instanced ? new T.InstancedBufferGeometry() : new T.BufferGeometry(); g.setAttribute("position", attr(p.position, 3)); g.setAttribute("normal", attr(p.normal, 4, true)); g.setAttribute("paint", attr(p.paint, 4, true)); g.setAttribute("shine", attr(p.shine, 4, true)); g.setAttribute("meta", attr(p.meta, 4)); g.setAttribute("round", attr(p.round, 4, true)); g.setIndex(attr(p.index, 1)); g.boundingSphere = new T.Sphere(new T.Vector3(), 10); return g; };
    const skinM = patch(new T.MeshPhysicalMaterial({ clearcoat: 1, sheen: 0.55, sheenRoughness: 0.38, sheenColor: new T.Color("#d8b57c") }), U);
    const wingM = patch(new T.MeshPhysicalMaterial({ iridescence: 1, iridescenceIOR: 1.56, iridescenceThicknessRange: [150, 520], specularIntensity: 0, side: T.DoubleSide, transparent: true, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor }), U, { wings: true, bodies, wingRight: wingBodies.right });
    // the lamps see only depth: the same bones, nothing else
    const depthOf = (wings) => { const m = new T.MeshDepthMaterial({ side: wings ? T.DoubleSide : T.FrontSide }); m.defines = wings ? { WINGS: 1, BODY_COUNT: bodies, WING_RIGHT: wingBodies.right } : {}; m.onBeforeCompile = (s) => { Object.assign(s.uniforms, { bones: U.bones }); s.vertexShader = s.vertexShader.replace("#include <common>", `#include <common>\n${VERTEX_HEAD}`).replace("#include <begin_vertex>", `readBone();\nvec3 transformed = placed(position);`); }; m.customProgramCacheKey = () => `flyreal-depth-${wings ? "wings" : "skin"}`; return m; };
    const add = (g, m, d, order = 0) => { const o = new T.Mesh(g, m); o.customDepthMaterial = d; o.castShadow = true; o.receiveShadow = true; o.frustumCulled = false; o.renderOrder = order; fly.add(o); return o; };
    const depthM = depthOf(false), skin = add(geometryOf(blank()), skinM, depthM), hair = add(geometryOf(blank()), skinM, depthM), clear = add(geometryOf(blank(), true), wingM, depthOf(true), 5), veins = add(geometryOf(blank(), true), wingM, depthOf(true), 6); clear.castShadow = false;
    let lists = null, hairs = true, small = true, thin = false;   // the thin lists of triangles (render/flyRealThin.mjs), where the parts bring them
    function fill(p) {
        for (const [o, q, many] of [[skin, p.skin], [hair, p.hair], [clear, p.wings, true], [veins, p.wings, true]]) { if (!q) continue; const was = o.geometry; o.geometry = geometryOf(q, many); was.dispose(); }
        const s = p.wings.split * 3; clear.geometry.setDrawRange(0, s); veins.geometry.setDrawRange(s, Infinity); clear.geometry.instanceCount = veins.geometry.instanceCount = 1; const b = U.noiseBlock.value; U.noiseBlock.value = blockOf(p.noise, NOISE.size); b.dispose();
        lists = p.skin.lists ? { skin: p.skin.lists, hair: p.hair ? p.hair.lists : null } : null; hairs = !!p.hair; hair.visible = hairs && small; choose(false); count = 0;
    }
    /** A moving fly whose picture's dots are wide enough is drawn from the thin lists; everything else from the full ones. */
    function choose(on) { thin = !!lists && on; if (!lists) return; skin.geometry.setDrawRange(...lists.skin[thin ? "near" : "full"]); if (lists.hair) hair.geometry.setDrawRange(...lists.hair[thin ? "half" : "full"]); }
    skin.onBeforeShadow = () => { if (thin) skin.geometry.setDrawRange(...lists.skin.shade); }; skin.onAfterShadow = () => { if (thin) skin.geometry.setDrawRange(...lists.skin.near); };

    // ---- the patch of ground: rough, faintly lit, gone in the dark a few millimetres away; it slides under a walking fly
    const groundM = new T.MeshStandardMaterial({ color: new T.Color("#39424d"), roughness: 0.72 });
    groundM.onBeforeCompile = (s) => {
        Object.assign(s.uniforms, U);
        s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vWorld;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvWorld = (modelMatrix * vec4(position, 1.0)).xyz;");
        s.fragmentShader = s.fragmentShader.replace("#include <shadowmap_pars_fragment>", `#include <shadowmap_pars_fragment>\n${FRAGMENT_HEAD.replace("varying vec4 vPaint, vShine; varying vec3 vMeta, vHere, vRound, vWorld;", "varying vec3 vWorld;")}\n${NOISE_2D}\nuniform vec2 uSlide;`)
            .replace("#include <color_fragment>", "vec2 at = vWorld.xy + uSlide; diffuseColor.rgb *= 1.0 + 0.35 * groundNoise(vec3(at * 3.0, 1.0)).w + 0.25 * groundNoise(vec3(at * 24.0, 4.0)).w;")
            .replace("#include <normal_fragment_maps>", "vec3 flyUp = vec3(0.0, 0.0, 1.0);").replace("#include <lights_fragment_begin>", LAMPS)
            // the body above it hides part of the sky: six balls stand for head, thorax and abdomen
            .replace("#include <lights_fragment_maps>", "#include <lights_fragment_maps>\niblIrradiance = vec3(0.0);\n{ float open = 1.0; for (int i = 0; i < 6; i++) { vec3 v = uBalls[i].xyz - vWorld; float d2 = dot(v, v), r2 = uBalls[i].w * uBalls[i].w; open *= 1.0 - clamp(max(v.z, 0.0) / sqrt(d2) * r2 / max(d2, r2) * 1.25 * max(v.z, 0.0) / sqrt(d2), 0.0, 0.92); } irradiance += uLive * uSky * 0.6667 * open; }")
            .replace("#include <opaque_fragment>", `float near = smoothstep(10.0, 1.5, length(vWorld.xy - vec2(-0.5, 0.0))); outgoingLight = mix(vec3(${NIGHT.join(", ")}), outgoingLight, near);\n#include <opaque_fragment>`);
    };
    groundM.customProgramCacheKey = () => "flyreal-ground";
    const ground = new T.Mesh(new T.CircleGeometry(14, 72), groundM); ground.receiveShadow = true; scene.add(ground);

    // ---- what shines back: two soft boxes and a strip in a dark room
    function shine() {
        const room = new T.Scene(); room.background = new T.Color(0.012, 0.015, 0.022); const box = (x, y, z, w, h, c, k) => { const b = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(k), side: T.DoubleSide })); b.position.set(x, y, z); b.up.set(0, 0, 1); b.lookAt(0, 0, 0); room.add(b); };
        box(3.2, 4.2, 6.0, 5.0, 3.6, "#fff2dc", 9); box(-6.5, -3.0, 3.8, 4.6, 3.4, "#cfe0ff", 8); box(5.5, -5.0, 1.8, 1.2, 4.2, "#ffffff", 4);
        const pm = new T.PMREMGenerator(rd), made = pm.fromScene(room, 0.02, 0.1, 50); scene.environment = made.texture; scene.environmentIntensity = 0.55; pm.dispose(); return made;
    }
    /** The same from the file (render/flyRealRoom.mjs). */
    function shineFrom(numbers) { const t = new T.DataTexture(numbers, ROOM.width, ROOM.height, T.RGBAFormat, T.HalfFloatType, T.CubeUVReflectionMapping, T.ClampToEdgeWrapping, T.ClampToEdgeWrapping, T.LinearFilter, T.LinearFilter); t.needsUpdate = true; t.onUpdate = () => { t.image.data = null; }; scene.environment = t; scene.environmentIntensity = 0.55; }

    // ---- the three lamps
    const lamp = (c) => { const l = new T.DirectionalLight(c, 1); l.castShadow = true; l.shadow.mapSize.set(MAP, MAP); l.shadow.camera.near = 1; l.shadow.camera.far = 1 + DEEP; l.shadow.autoUpdate = false; scene.add(l, l.target); return l; };
    const lamps = [lamp(KEY.colour), lamp(RIM.colour), lamp(SKY.colour)];
    const aim = (l, dir, power, at, wide, k) => {
        const c = l.shadow.camera; if (c.right !== wide) { c.left = c.bottom = -wide; c.right = c.top = wide; c.updateProjectionMatrix(); }
        l.target.position.copy(at); l.position.copy(at).addScaledVector(dir, 1 + DEEP / 2); l.intensity = power; l.updateMatrixWorld(); l.target.updateMatrixWorld(); l.shadow.needsUpdate = power > 0;
        l.shadow.updateMatrices(l); const m = c.matrixWorldInverse.elements; U.uLamp.value[k].set(m[0], m[4], m[8], m[1], m[5], m[9], m[2], m[6], m[10]);
    };

    // ---- the pictures: a finer one for a moving fly, and a running average for a still one
    const target = (w, h, type, samples = 0) => new T.WebGLRenderTarget(w, h, { type, minFilter: samples ? T.LinearFilter : T.NearestFilter, magFilter: samples ? T.LinearFilter : T.NearestFilter, depthBuffer: true, samples });
    let W = 2, H = 2, fine = null, laid = null, mist = null, layered = false, one = null, sum = null, spare = null, count = 0, drawn = 0; const canFloat = !!rd.extensions.get("EXT_color_buffer_float");
    const flat = new T.Scene(), flatCam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), sheet = new T.Mesh(new T.PlaneGeometry(2, 2)); sheet.frustumCulled = false; flat.add(sheet);
    const FLAT = "varying vec2 v; void main() { v = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }";
    const addM = new T.ShaderMaterial({ uniforms: { p: { value: null }, c: { value: null }, k: { value: 1 } }, vertexShader: FLAT, depthTest: false, depthWrite: false, fragmentShader: "uniform sampler2D p, c; uniform float k; varying vec2 v; void main() { gl_FragColor = vec4(mix(texture2D(p, v).rgb, min(texture2D(c, v).rgb, vec3(24.0)), k), 1.0); }" });
    const outM = new T.ShaderMaterial({
        uniforms: { a: { value: null }, b: { value: null }, share: { value: 0 }, px: { value: new T.Vector2() }, glow: { value: 1 }, fade: { value: 1 } }, vertexShader: FLAT, depthTest: false, depthWrite: false,
        fragmentShader: `uniform sampler2D a, b; uniform vec2 px; uniform float share, glow, fade; varying vec2 v;
vec3 film(vec3 x) { const mat3 m = mat3(0.59719, 0.07600, 0.02840, 0.35458, 0.90834, 0.13383, 0.04823, 0.01566, 0.83777), n = mat3(1.60475, -0.10208, -0.00327, -0.53108, 1.10813, -0.07276, -0.07367, -0.00605, 1.07602); x = m * x; x = (x * (x + 0.0245786) - 0.000090537) / (x * (0.983729 * x + 0.4329510) + 0.238081); return clamp(n * x, 0.0, 1.0); }
vec3 soft(sampler2D t) { vec3 g = vec3(0.0); float w = 0.0; for (int i = -2; i <= 2; i++) for (int j = -2; j <= 2; j++) { float k = exp(-float(i * i + j * j) / 3.0); g += k * max(min(texture2D(t, v + vec2(i, j) * px * glow).rgb, vec3(24.0)) - 1.2, 0.0); w += k; } return 0.10 * g / w; }
vec3 framed(vec3 c) { vec2 q = v - 0.5; return film(c * (1.0 - 0.45 * dot(q, q))); }
void main() {
  vec3 c = vec3(0.0);
  if (share < 1.0) { vec3 g = soft(a), s = vec3(0.0); for (int i = 0; i < 4; i++) s += framed(texture2D(a, v + (vec2(i & 1, i >> 1) - 0.5) * 0.5 * px).rgb + g); c += (1.0 - share) * 0.25 * s; }
  if (share > 0.0) c += share * framed(texture2D(b, v).rgb + soft(b));
  c *= fade; c = mix(c * 12.92, 1.055 * pow(max(c, vec3(1e-6)), vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c));
  gl_FragColor = vec4(max(c, vec3(5.0, 7.0, 13.0) / 255.0), 1.0);
}` });
    // ---- the haze of wings in full beat, in a large picture: thirty-two see-through copies over a third of it are most of what a flying fly costs, and there is nothing sharp in them. So they are drawn at half the size
    // (docs/fly-real-flight.md, part A): first the fly's own depth, one dot of each four, in turn the nearest and the furthest; then the copies against it; then the layer over the sharp picture, where every dot takes
    // the haze from those of its four neighbours that lie as deep as it does, so that none of it spills over the fly's edge.
    const DEPTHS = `uniform vec2 uNear; float deep(float d) { return uNear.x * uNear.y / (uNear.y - (uNear.y - uNear.x) * d); }`;
    const downM = new T.ShaderMaterial({ uniforms: { z: { value: null } }, vertexShader: FLAT, depthFunc: T.AlwaysDepth, depthTest: true, depthWrite: true, fragmentShader: `uniform highp sampler2D z; void main() {
  ivec2 p = ivec2(gl_FragCoord.xy), q = p * 2, top = textureSize(z, 0) - 1; float a = texelFetch(z, min(q, top), 0).r, b = texelFetch(z, min(q + ivec2(1, 0), top), 0).r, c = texelFetch(z, min(q + ivec2(0, 1), top), 0).r, d = texelFetch(z, min(q + ivec2(1, 1), top), 0).r;
  gl_FragDepth = ((p.x + p.y) & 1) == 0 ? min(min(a, b), min(c, d)) : max(max(a, b), max(c, d)); gl_FragColor = vec4(0.0);
}` });
    const overM = new T.ShaderMaterial({ uniforms: { a: { value: null }, z: { value: null }, m: { value: null }, mz: { value: null }, uNear: { value: new T.Vector2(1, 80) } }, vertexShader: FLAT, depthTest: false, depthWrite: false, fragmentShader: `uniform sampler2D a, m; uniform highp sampler2D z, mz; ${DEPTHS}
float depthAt(ivec2 p) { return deep(texelFetch(z, clamp(p, ivec2(0), textureSize(z, 0) - 1), 0).r); }
vec4 hazeAt(float here) {
  ivec2 top = textureSize(m, 0) - 1; vec2 at = gl_FragCoord.xy * 0.5 - 0.5, f = fract(at); ivec2 q = ivec2(floor(at)); vec4 h = vec4(0.0); float all = 0.0;
  for (int i = 0; i < 4; i++) { ivec2 o = ivec2(i & 1, i >> 1), t = clamp(q + o, ivec2(0), top); vec2 w2 = mix(1.0 - f, f, vec2(o)); float off = (deep(texelFetch(mz, t, 0).r) - here) / 0.06, w = (w2.x * w2.y + 1e-3) / (1.0 + off * off * off * off); h += w * texelFetch(m, t, 0); all += w; }
  return h / all;
}
void main() {
  ivec2 p = ivec2(gl_FragCoord.xy); float here = depthAt(p), l = depthAt(p - ivec2(1, 0)), r = depthAt(p + ivec2(1, 0)), d = depthAt(p - ivec2(0, 1)), u = depthAt(p + ivec2(0, 1)); vec4 h = hazeAt(here);
  // a dot on the rim is part fly and part what is behind it, and its depth is that of one of its four samples: there it takes half of its haze from its neighbours
  if (max(max(abs(l - here), abs(r - here)), max(abs(d - here), abs(u - here))) > 0.3) h = 0.5 * h + 0.125 * (hazeAt(l) + hazeAt(r) + hazeAt(d) + hazeAt(u));
  gl_FragColor = vec4(texelFetch(a, p, 0).rgb * (1.0 - h.a) + h.rgb, 1.0);
}` });
    const pass = (m, to) => { sheet.material = m; rd.setRenderTarget(to); rd.render(flat, flatCam); };

    function resize(w, h, scale = 1) {
        w = Math.max(2, Math.round(w)); h = Math.max(2, Math.round(h)); const fw = Math.round(w * scale), fh = Math.round(h * scale);
        if (w !== W || h !== H || !one) { W = w; H = h; rd.setSize(W, H, false); for (const t of [one, sum, spare]) if (t) t.dispose(); one = target(W, H, T.HalfFloatType); sum = target(W, H, canFloat ? T.FloatType : T.HalfFloatType); spare = target(W, H, canFloat ? T.FloatType : T.HalfFloatType); outM.uniforms.px.value.set(1 / W, 1 / H); outM.uniforms.glow.value = Math.max(1, H / 260); count = 0; }
        if (!fine || fine.width !== fw || fine.height !== fh) { for (const t of [fine, laid, mist]) if (t) t.dispose(); fine = target(fw, fh, T.HalfFloatType, 4); laid = mist = null; layered = false;
            if (misty && fw * fh >= MIST_FROM) { const deep = (w, h) => { const d = new T.DepthTexture(w, h, T.UnsignedIntType); d.minFilter = d.magFilter = T.NearestFilter; return d; }, hw = Math.ceil(fw / 2), hh = Math.ceil(fh / 2); fine.depthTexture = deep(fw, fh); laid = new T.WebGLRenderTarget(fw, fh, { type: T.HalfFloatType, minFilter: T.LinearFilter, magFilter: T.LinearFilter, depthBuffer: false }); mist = target(hw, hh, T.HalfFloatType); mist.depthTexture = deep(hw, hh); } }
    }

    // ---- one view: the pose, the camera, where the lamps look
    const eye = new T.Vector3(), at = new T.Vector3(), centre = new T.Vector3(), away = new T.Vector3();
    function pose(view) {
        const d = boneTex.image.data; d.set(view.rows, 0); d.set(view.wingRows, bodies * 12); boneTex.needsUpdate = true; clear.geometry.instanceCount = veins.geometry.instanceCount = view.beats; { const k = view.beats, open = k > 1 ? view.open : 0, fan = k > 1 ? view.fan : 0; U.uBeats.value.set(k, (1 + (1 / k - 1) * open) * (1 - fan), fan); veins.visible = fan < 1; }
        fly.rotation.z = view.turn || 0; fly.updateMatrixWorld(true); eye.set(...view.eye); at.set(...view.at); camera.fov = view.fov; camera.aspect = W / H; camera.position.copy(eye); camera.lookAt(at); camera.clearViewOffset(); camera.updateProjectionMatrix();
        const c = Math.cos(view.turn || 0), s = Math.sin(view.turn || 0); view.balls.forEach((b, i) => U.uBalls.value[i].set(b[0] * c - b[1] * s, b[0] * s + b[1] * c, b[2], b[3])); U.uSlide.value.set(view.ground[0], view.ground[1]);
        centre.set(view.middle[0] * c - view.middle[1] * s, view.middle[0] * s + view.middle[1] * c, view.middle[2]);
        // how much of the sky lies behind the fly as the camera sees it: what a clear limb glows with
        away.copy(eye).sub(at).normalize(); let g = 0; for (let i = 0; i < 64; i++) { const z = Math.sqrt((i + 0.5) / 64), r = Math.sqrt(1 - z * z), a = i * 2.399963229728653; g += Math.max(0, -(away.x * r * Math.cos(a) + away.y * r * Math.sin(a) + away.z * z)) ** 3 / 64; } U.uGlance.value.set(g, 0);
    }
    const beatShadow = (view) => { veins.castShadow = view.beats === 1; };

    function live(view, { full = false } = {}) {
        pose(view); choose(!full && dotOf(view, H) >= THIN.dot); beatShadow(view); const wide = view.spread; U.uLive.value = 1; U.uDeep.value.set(2 * wide / DEEP, 1.6 / DEEP);
        const k = DEEP / (2 * wide); U.uSoft.value.set(Math.tan(KEY.wide * Math.PI / 180) * k, Math.tan(RIM.wide * Math.PI / 180) * k, -1, 0);
        aim(lamps[0], new T.Vector3(...KEY.dir).normalize(), KEY.power, centre, wide, 0); aim(lamps[1], new T.Vector3(...RIM.dir).normalize(), RIM.power, centre, wide, 1); aim(lamps[2], new T.Vector3(0, 0.02, 1).normalize(), 0, centre, wide, 2);
        for (const l of lamps) l.shadow.bias = -0.0002; for (const l of lamps) l.shadow.normalBias = 0.004;
        hair.castShadow = false; layered = !!mist && !full && view.beats > 1 && view.fan === 1; if (layered) clear.visible = false; rd.setRenderTarget(fine); rd.render(scene, camera); if (layered) haze(); drawn++; count = 0;
    }
    /** The wings alone, at half the size and against the depth of the picture just drawn, and then that over it. */
    function haze() {
        const back = scene.background, solid = [skin, hair, ground], was = solid.map((o) => o.visible); downM.uniforms.z.value = fine.depthTexture; pass(downM, mist);
        scene.background = null; for (const o of solid) o.visible = false; clear.visible = true; rd.autoClear = false; rd.setRenderTarget(mist); rd.render(scene, camera); rd.autoClear = true; scene.background = back; solid.forEach((o, i) => { o.visible = was[i]; });
        Object.assign(overM.uniforms, { a: { value: fine.texture }, z: { value: fine.depthTexture }, m: { value: mist.texture }, mz: { value: mist.depthTexture } }); overM.uniforms.uNear.value.set(camera.near, camera.far); pass(overM, laid);
    }
    function settle(view, { lens = 0, fine: dense = true } = {}) {
        if (count === 0) { pose(view); choose(false); beatShadow(view); } const i = ++count, h = (b) => halton(i, b), wide = view.spread; U.uLive.value = 0; U.uSoft.value.set(0, 0, 0, 0);
        aim(lamps[0], around(KEY.dir, KEY.wide, h(2), h(3)), KEY.power, centre, wide, 0); aim(lamps[1], around(RIM.dir, RIM.wide, h(3), h(5)), RIM.power, centre, wide, 1);
        { const z = Math.sqrt(h(5)) * 0.98 + 0.02, r = Math.sqrt(1 - z * z), p = 6.283185307179586 * h(7); aim(lamps[2], new T.Vector3(r * Math.cos(p), r * Math.sin(p), z), SKY.power, centre, wide, 2); }
        for (const l of lamps) l.shadow.bias = -0.0006; for (const l of lamps) l.shadow.normalBias = 0.006;
        hair.castShadow = dense;
        // the lens: a wide opening is many small ones side by side, all aimed at the same spot
        const out = away.copy(eye).sub(at), far = out.length(); out.normalize(); const right = new T.Vector3(0, 0, 1).cross(out).normalize(), up = out.clone().cross(right), r = lens * Math.sqrt(h(11)), p = 6.283185307179586 * h(13);
        camera.position.copy(eye).addScaledVector(right, r * Math.cos(p)).addScaledVector(up, r * Math.sin(p)); camera.lookAt(eye.clone().addScaledVector(out, -(far - (view.sharp || 0)))); camera.setViewOffset(W, H, h(17) - 0.5, h(19) - 0.5, W, H);
        rd.setRenderTarget(one); rd.render(scene, camera); addM.uniforms.p.value = sum.texture; addM.uniforms.c.value = one.texture; addM.uniforms.k.value = 1 / i; pass(addM, spare); [sum, spare] = [spare, sum]; drawn++;
        return count;
    }
    function show(share = 0, fade = 1) { outM.uniforms.a.value = layered ? laid.texture : fine.texture; outM.uniforms.b.value = sum.texture; outM.uniforms.share.value = count ? share : 0; outM.uniforms.fade.value = fade; pass(outM, null); }
    /** Where the fly is in this view: one byte a pixel, bottom row first, 255 where its solid body (or, with `wings`, any of it) covers the pixel's middle. For the gates; `thin`: from the thin lists. */
    function cover(view, { wings: all = false, thin: few = false } = {}) {
        pose(view); choose(few); const back = scene.background, was = [ground.visible, clear.visible, veins.visible]; scene.background = new T.Color(0, 0, 0); ground.visible = false; clear.visible = all; veins.visible = all && view.fan < 1; U.uFlat.value = 1;
        rd.setRenderTarget(one); rd.render(scene, camera); const px = new Uint16Array(W * H * 4), out = new Uint8Array(W * H); rd.readRenderTargetPixels(one, 0, 0, W, H, px); for (let i = 0; i < out.length; i++) out[i] = px[i * 4] > 0x3000 ? 255 : 0;
        scene.background = back; [ground.visible, clear.visible, veins.visible] = was; U.uFlat.value = 0; count = 0; return out;
    }
    /** Compiles the shaders without holding the page up, where the browser can. */
    async function ready(view) { pose(view); aim(lamps[0], new T.Vector3(...KEY.dir).normalize(), 1, centre, view.spread, 0); rd.setRenderTarget(fine); try { await rd.compileAsync(scene, camera); } catch { /* the first picture compiles them instead */ } rd.setRenderTarget(null); }
    /** A time mark for whoever asks where the start goes (tools/ship/flyRealSplit-selfcheck.mjs, section 4). */
    const mark = (what) => { try { performance.mark("fly:" + what); } catch { /* only a clock */ } };
    /** Makes the card ready before the fly is there: asks for the programs, draws the room that shines back while the driver works on them, and then draws one picture of nothing, in which the lamps' and the last pass's programs are made too. */
    async function rehearse(view) {
        const hold = new T.Texture({ width: ROOM.width, height: ROOM.height }); hold.mapping = T.CubeUVReflectionMapping; scene.environment = hold; const programs = ready(view); mark("asked"); const numbers = await given; if (numbers) shineFrom(numbers); else shine(); roomFrom = numbers ? "file" : "card"; mark("room"); await programs; mark("programs"); live(view); show(0, 0); if (mist) { live({ ...view, beats: BEATS, open: 1, fan: 1, wingRows: new Float32Array(BEATS * 24) }); show(0, 0); } mark("rehearsed");
    }
    let roomFrom = "card"; if (parts) { fill(parts); shine(); }
    /** The room drawn here and read back, for the file's maker and its gate. */
    const roomHere = () => { const m = shine(), a = new Uint16Array(ROOM.width * ROOM.height * 4); if (m.width !== ROOM.width || m.height !== ROOM.height) throw new Error(`the room is ${m.width} x ${m.height}`); rd.readRenderTargetPixels(m, 0, 0, m.width, m.height, a); return a; };

    return {
        renderer: rd, scene, camera, resize, live, settle, show, cover, ready, rehearse, fill, roomHere, get roomFrom() { return roomFrom; }, get thin() { return thin; }, get layered() { return layered; }, get lit() { return !!scene.environment; }, restart() { count = 0; }, get samples() { return count; }, get drawn() { return drawn; }, get size() { return [W, H, fine ? fine.width : 0, fine ? fine.height : 0]; },
        bristles(on) { small = on; hair.visible = hairs && on; }, get info() { return { calls: rd.info.render.calls, triangles: rd.info.render.triangles, programs: rd.info.programs ? rd.info.programs.length : 0 }; },
        dispose() { for (const t of [fine, laid, mist, one, sum, spare]) if (t) t.dispose(); boneTex.dispose(); U.noiseBlock.value.dispose(); rd.dispose(); rd.forceContextLoss(); },   // a page that changes flies would otherwise keep a context for each
    };
}
