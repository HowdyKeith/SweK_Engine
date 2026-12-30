// WebGLEngine/tools/ship/wgslSpec-selfcheck.mjs -- v4207
//
// GATES render/wgslSpec.mjs -- a WGSL conformance check, and the first thing in this tree that reads the
// WGSL it ships.
//
// *** THE TREE WRITES WGSL IN TWENTY-ODD PLACES AND NOTHING CHECKED ANY OF IT. *** Ten .wgsl files plus
// inline shaders in fluid, mpm, blackhole, nebula, anime4k, blobulator, cell-tracking, gauges and the
// brain's transport kernels. The only check available was createShaderModule() on a live GPU, and the
// build box has none.
//
// *** SECTION 2 IS WHY THAT MATTERED: THREE SHIPPED SHADERS CANNOT RUN ON A DEFAULT DEVICE. ***
// scan.wgsl, mb-scan-blocks.wgsl and fused-single-workgroup.wgsl each declare @workgroup_size(1024), four
// times WebGPU's default maxComputeInvocationsPerWorkgroup of 256 -- and `requiredLimits` appears NOWHERE in
// this repository, so every one of its eight requestDevice() calls is bare and gets exactly the defaults.
//
// *** AND SECTION 3 IS THE PART I GOT WRONG TWICE BEFORE GETTING IT RIGHT. *** The barrier check first
// flagged any barrier inside any if/for/while, and fired on correct code in the first real shader it read.
//
// Run: node tools/ship/wgslSpec-selfcheck.mjs

import { mainText } from "./mainText.mjs";
import { DEFAULT_LIMITS, LIMITS_PROVENANCE, STAGES, ADDRESS_SPACES, LIMITS, stripComments,
         parseEntryPoints, parseBindings, parseWorkgroupVars, sizeOf, validateWgsl, parseWgsl,
         nonUniformNames, barriersInNonUniformControlFlow } from "../../render/wgslSpec.mjs";
import { probeSource } from "./wgslDeviceLimits.mjs";
import { codeOnly, noComments, prose } from "./sourceScan.mjs";
import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url";
import { SOURCE_EXT } from "./moduleRefs.mjs";   // v4798 -- one definition of a source file, not a regex spelled by hand

let pass = 0, fail = 0;
// *** v4476 -- THIS PRINTED ITS FAIL LINE TO STDERR, AND THAT BROKE AN INSTRUMENT TWO ROUNDS RUNNING. ***
// A verdict on stderr and nothing on stdout made v4424's serial runner count ZERO CHECKS and report this
// gate's RED as a CRASH -- a different thing entirely, and the reason v4424's claim that its undercount
// "cannot change a verdict" was true of its data and not a law. budgetExile records the case; slowCensus
// reads both streams because of it; and registerDrift asserts that every registered gate prints where the
// tree reads. The gate exits 1 either way; what changes is whether anything downstream can SAY WHY.
const ok = (c, m) => { if (c) pass++; else { fail++; console.log("  FAIL  " + m); } };
const note = (m) => console.log("  ....  " + m);
const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const read = (rel) => fs.readFileSync(path.join(ENG, rel), "utf8");

function* walk(dir) {
    let ents = []; try { ents = fs.readdirSync(dir, { withFileTypes: true }); } catch { return; }
    for (const e of ents) {
        if (e.name === "node_modules" || e.name === ".git") continue;
        const p = path.join(dir, e.name);
        if (e.isDirectory()) yield* walk(p); else yield p;
    }
}
// v4895: vendor/ is counted apart, as it is for requiredLimits below -- vendor/snowflow holds nine .wgsl files in Babylon.js's flavour (`#include<...>`, loose `uniform name: type;` blocks, FragmentInputs), which are not WGSL until
// render/*.mjs rewrites them and are held by tools/ship/snowflowVendor-selfcheck.mjs instead; the tree's own ports of them are the strings in render/, graded by their own gates
const WGSL_FILES = [...walk(ENG)].filter((f) => f.endsWith(".wgsl") && !path.relative(ENG, f).split(path.sep).includes("vendor")).sort();

// 1) *** PARSING, AGAINST THE TREE'S OWN SHADERS. ***
{
    ok(WGSL_FILES.length >= 10, `${WGSL_FILES.length} .wgsl files in the tree`);
    const scan = read("brain/transport/shaders/scan.wgsl");
    const p = parseWgsl(scan);
    ok(p.entryPoints.length === 1 && p.entryPoints[0].stage === "compute" && p.entryPoints[0].name === "main",
        "scan.wgsl: one @compute entry point called main");
    // v4208 fixed this shader, so the number moved. The SHAPE of the check is what matters: a bare X fills
    // Y and Z with 1, which is what the spec says and what the parser must do.
    ok(JSON.stringify(p.entryPoints[0].workgroupSize) === "[256,1,1]",
        "and its workgroup size reads as [256,1,1] -- a bare X fills Y and Z with 1, as the spec says");
    ok(p.entryPoints[0].workgroupSizeIsLiteral, "recognised as a literal, so it can be checked");
    ok(p.bindings.length === 2 && p.bindings.every((b) => b.addressSpace === "storage" && b.access === "read_write"),
        `both bindings parse as storage,read_write: ${p.bindings.map((b) => `${b.group}/${b.binding} ${b.name}`).join(" ")}`);
    ok(p.workgroupVars.length === 1 && p.workgroupVars[0].bytes === 4096,
        `and array<u32, 1024> of workgroup storage sizes to ${p.workgroupVars[0].bytes} bytes`);
    // *** A TEMPLATE HOLE IS NOT A VIOLATION. *** Much of this tree builds WGSL in template literals.
    const tpl = "@compute @workgroup_size(${WG})\nfn main() {}";
    const t = parseEntryPoints(tpl);
    ok(t.length === 1 && !t[0].workgroupSizeIsLiteral, "a ${...} workgroup size parses as non-literal, not as a bad shader");
    ok(validateWgsl(tpl).length === 0, "...and passes validation, because it cannot be judged until the string is assembled");
    ok(validateWgsl(tpl, { allowTemplates: false }).some((x) => /not a literal/.test(x)),
        "...unless the caller asks to be told, which is a different question");
    // sizeOf, including the one everybody gets wrong.
    ok(sizeOf("f32") === 4 && sizeOf("vec2<f32>") === 8 && sizeOf("vec4<f32>") === 16, "scalar and vector sizes");
    ok(sizeOf("vec3<f32>") === 16, "vec3<f32> is 16 bytes, not 12 -- WGSL aligns it like a vec4, and under-counting it clears a shader that overflows");
    ok(sizeOf("array<vec4<f32>, 64>") === 1024, "arrays multiply through");
    ok(sizeOf("MyStruct") === null && sizeOf("array<u32>") === null,
        "and a struct or a runtime-sized array returns null -- an UNKNOWN size, which is not zero");
    ok(stripComments("a\n// x\nb\n/* y\nz */\nc").split("\n").length === 6, "stripComments keeps the line count");
}

// 2) *** THE FINDING: THREE SHIPPED SHADERS EXCEED THE DEFAULT DEVICE LIMITS. ***
//    v4472 -- and a fourth was WRONG in a way this validator could not see: scatter.wgsl declared `let target`, a
//    reserved word, and "validates clean" here while both real backends refused it (tools/ship/crossBackend-selfcheck.mjs,
//    the round the census learned to read .wgsl files). The rule is in validateWgsl now, with a control in section 4.
//    SABOTAGE (v4472): `let slot` reverted to `let target` in scatter.wgsl -> exit=1, "all N of N .wgsl files validate
//    clean" red naming the count; restored.
{
    const results = WGSL_FILES.map((f) => [path.relative(ENG, f).replace(/\\/g, "/"), validateWgsl(fs.readFileSync(f, "utf8"))]);
    // *** THIS ASSERTED 3 WHEN v4207 SHIPPED, AND v4208 FIXED THEM, SO IT ASSERTS 0 NOW. *** That is the
    // gate doing its job in both directions: it recorded a real finding, the finding was acted on, and the
    // number moved because the tree moved. scan.wgsl, mb-scan-blocks.wgsl and fused-single-workgroup.wgsl
    // were each restructured with strided loops and dropped from @workgroup_size(1024) to 256 --
    // tools/ship/scanLimits-selfcheck.mjs is where that fix is proven correct against a serial reference.
    const over = results.filter(([, p]) => p.some((x) => /invocations per workgroup, over the limit/.test(x)));
    ok(over.length === 0,
        `${over.length} shipped .wgsl files exceed the default invocations-per-workgroup limit ` +
        `(three did when this gate was written; v4208 fixed them)`);
    const clean = results.filter(([, p]) => p.length === 0);
    ok(clean.length === WGSL_FILES.length,
        `all ${clean.length} of ${WGSL_FILES.length} .wgsl files validate clean`);
    // And the checker must still be ABLE to see the fault, or a green corpus proves nothing.
    ok(validateWgsl("@compute @workgroup_size(1024)\nfn m() {}").some((x) => /over the limit/.test(x)),
        "and the check still fires on a 1024-wide workgroup, so the clean corpus is a fact about the tree and not about the checker");
    // *** requiredLimits APPEARS NOWHERE, SO THE DEFAULTS ARE NOT A CONSERVATIVE FLOOR -- THEY ARE THE FACT. ***
    // *** THE SCAN MUST EXCLUDE THE THREE FILES THIS ROUND ADDED, OR IT COUNTS ITS OWN DETECTOR. ***
    // First run reported "requiredLimits appears 3 times" and went red against a true claim: every one of
    // those three was in render/wgslSpec.mjs, this gate, or tools/ship/wgslDeviceLimits.mjs -- as a variable
    // name, a regex literal and a template-literal comment, none of which codeOnly() strips. A checker that
    // counts itself measures the checker.
    // *** v4534 -- THE CLAIM WAS TRUE AND THE COUNT WAS SOMEBODY ELSE'S CODE. *** This read 5 and went red.
    // ALL FIVE ARE IN vendor/three-webgpu/three.webgpu.js -- three.js's own WebGPU backend, which SUPPORTS
    // requiredLimits as an API (`requiredLimits: parameters.requiredLimits` at its one requestDevice call).
    // That is a library offering a feature, not a device in this tree asking for raised limits. THIS TREE'S
    // OWN CODE CONTAINS ZERO, so "every device in this tree runs at the defaults" was true the whole time.
    //
    // This gate's walk skips only node_modules and .git. EVERY OTHER SCANNER IN THE TREE SKIPS vendor TOO --
    // assertionShape, reportDoors, canvasFill, changedPaths, bezierEasing, absenceScope -- because vendor/ is
    // somebody else's commits, which is exactly why orreryFleet treats those directories as vendored BODIES.
    // The file's own comment six lines up says "A checker that counts itself measures the checker" and
    // excludes three SELF files for it; the same reasoning one level out excludes the dependency.
    //
    // *** AND THE WRONG NUMBER TRAVELLED. *** 5 is quoted as standing fact in redCensus, budgetExile (twice),
    // register-audit (twice), gateSweep and sweepCoverage -- seven records describing three.js while reading
    // as a fact about this tree. They are left as they are: each is a true record of what the gate SAID at
    // the version that wrote it, and rewriting them would be editing history rather than correcting it.
    const SELF = ["render/wgslSpec.mjs", "tools/ship/wgslSpec-selfcheck.mjs", "tools/ship/wgslDeviceLimits.mjs"];
    const isVendored = (rel) => /^vendor[\\/]/.test(rel);
    let requestDevice = 0, requiredLimits = 0, scanned = 0;
    let vendorRequiredLimits = 0, vendorFiles = 0;
    // *** THE DENOISER ARC, ROUND 12 -- THE FIRST requiredLimits IN THIS TREE'S OWN CODE, AND IT RAISES NO WORKGROUP
    // LIMIT. *** render/denoiseDevice.mjs's timingDevice asks for the storage-buffer limits a 1080p frame's 81-logit
    // head needs (672 MB, past the 128 MiB default binding) -- the rig's GTX 1080 measured 1024 x 1024 through it. This
    // row counted every requiredLimits as the claim's breach and went red on it (found by budgetExile's live re-run in
    // round 13). The CLAIM is about workgroups: no device here raises a compute-workgroup limit, so a 1024-wide
    // workgroup cannot be created. So each site's limits object is read: one naming a compute-workgroup limit, or not
    // spelled out as an object, breaches it; one raising storage limits only is counted apart and must be NAMED below,
    // so a new site is a decision someone wrote down and not a drift.
    // SABOTAGES: W1 the timing device also asking maxComputeInvocationsPerWorkgroup -> 1 red, this row ("1 site(s) that do
    // or may"); W2 the denoiser left out of STORAGE_LIMIT_SITES -> 1 red, this row ("UNNAMED: render/denoiseDevice.mjs").
    // Both restored, md5 verified. W3 (v4838): the build probe left out of STORAGE_LIMIT_SITES -> 1 red, this row ("UNNAMED:
    // tools/denoiseBuildProbe.mjs"). Restored, md5 verified.
    // v4838 -- and tools/denoiseBuildProbe.mjs (the denoiser arc, round 17): its devices hold a 32-channel layer at 1024 x
    // 1024, storage limits only. Its first form passed them through a helper, which this row read as "may" and went red on
    // at the arc's merge; the object is spelled out now, and the site named.
    // v4909 -- and render/learnedUpscaleTemporalGPU.mjs (the FSR4 arc, round 71): temporalDevice holds U_T's 32-channel
    // layers at 1920 x 1080 (265 MB, past the 128 MiB default binding), storage limits only. Found by this row at the ship.
    // W4: it left out of STORAGE_LIMIT_SITES -> 1 red, this row ("UNNAMED: render/learnedUpscaleTemporalGPU.mjs"), the
    // verdict's own reading before the name was added. Restored.
    // v4945 -- and tools/ship/headToHead119Cmd.mjs (H119, the wide NeDO kernel): its device asks for the adapter's own
    // maxStorageBufferBindingSize and maxBufferSize, storage limits only, no workgroup limit. Found by this row at the
    // merge of the chat branches (UNNAMED: tools/ship/headToHead119Cmd.mjs, the red this very row printed before the name was
    // added -- W5, which is therefore the sabotage as well as the finding). Named and re-run green.
    // v4949 -- and the H125/H131/H132 resident-step devices (headToHead125-selfcheck, headToHead125Cmd, headToHead131-selfcheck,
    // headToHead131Cmd, headToHead132Cmd): each asks for maxStorageBuffersPerShaderStage 8 (H125's command also the adapter's own
    // maxStorageBufferBindingSize and maxBufferSize), storage limits only, no workgroup limit. Read off each file's requiredLimits; found
    // UNNAMED by this row at the v4949 verdict, named and re-run green.
    const STORAGE_LIMIT_SITES = ["fluid-webgpu-3d.html", "render/denoiseDevice.mjs", "tools/denoiseBuildProbe.mjs", "render/learnedUpscaleTemporalGPU.mjs", "tools/ship/headToHead119Cmd.mjs",
        "tools/ship/headToHead125-selfcheck.mjs", "tools/ship/headToHead125Cmd.mjs", "tools/ship/headToHead131-selfcheck.mjs", "tools/ship/headToHead131Cmd.mjs", "tools/ship/headToHead132Cmd.mjs",
        // 2026-12-16: the lab-resident gate asks for 8 storage buffers per stage to bind the resident NeDO step; storage only, no workgroup limit
        "physics/learned/nedoLabResident-selfcheck.mjs",
        // 2026-12-16: H133 (lab timing) and H135 (self-contact in the resident step) bind the same step, 8 storage buffers per stage, no
        // workgroup limit; found UNNAMED by this row (the H133 pair was left out when it was built), named and re-run green
        "tools/ship/headToHead133-selfcheck.mjs", "tools/ship/headToHead133Cmd.mjs", "tools/ship/headToHead135-selfcheck.mjs", "tools/ship/headToHead135Cmd.mjs",
        // 2026-12-17: H136, H138 and H139 bind the same resident step (H136 and H138 found UNNAMED by this row after their builds), 8
        // storage buffers per stage, no workgroup limit
        "tools/ship/headToHead136-selfcheck.mjs", "tools/ship/headToHead136Cmd.mjs", "tools/ship/headToHead138-selfcheck.mjs", "tools/ship/headToHead138Cmd.mjs",
        "tools/ship/headToHead139-selfcheck.mjs", "tools/ship/headToHead139Cmd.mjs",
        "tools/ship/headToHead140-selfcheck.mjs", "tools/ship/headToHead140Cmd.mjs",
        // v4950 -- the fly-brain line (merged): the live page and the H141, H142 and H143 commands and takeLifScale ask for the adapter's own maxStorageBufferBindingSize and
        // maxBufferSize, to hold the whole-brain network in storage buffers; storage only, no workgroup limit. Read off each file's requiredLimits; found UNNAMED by this row
        // at the v4950 verdict (UNNAMED: fly-brain.html, tools/ship/headToHead141Cmd.mjs, tools/ship/headToHead142Cmd.mjs, tools/ship/headToHead143Cmd.mjs, tools/ship/takeLifScale.mjs), named and re-run green.
        "fly-brain.html", "tools/ship/headToHead141Cmd.mjs", "tools/ship/headToHead142Cmd.mjs", "tools/ship/headToHead143Cmd.mjs", "tools/ship/takeLifScale.mjs",
        // 2026-12-24 -- the lab page's experiments moved to a file of their own (the town's lab yard runs them too), and the resident NeDO step's 8 storage buffers per stage went with them.
        // UNNAMED by this row after the move, named and re-run green.
        "physics/labBench.mjs"]   /* v4880: fluid-webgpu-3d.html asks for 12 storage buffers per stage (its kernels bind up to 12; the default is 8) */;
    const WORKGROUP_LIMIT = /maxComputeInvocationsPerWorkgroup|maxComputeWorkgroupSize[XYZ]|maxComputeWorkgroupStorageSize|maxComputeWorkgroupsPerDimension/;
    let workgroupRaises = 0; const storageSites = [];
    for (const f of walk(ENG)) {
        if (!SOURCE_EXT.test(f)) continue;
        // v4681: posix, or SELF never matches on Windows and the gate counts its own three files -- exactly the 3
        // requiredLimits the rig reported.
        const rel = path.relative(ENG, f).split(path.sep).join("/");
        if (SELF.includes(rel)) continue;
        const src = codeOnly(fs.readFileSync(f, "utf8"));
        const hits = (src.match(/requiredLimits/g) || []).length;
        // *** BOTH POPULATIONS ARE COUNTED, so the discrimination is visible rather than implied by an
        // exclusion nobody can see the effect of. A vendor count of zero would be fine; what must not happen
        // is the two being added together. ***
        if (isVendored(rel)) { if (hits) { vendorRequiredLimits += hits; vendorFiles++; } continue; }
        scanned++;
        requestDevice += (src.match(/requestDevice\s*\(/g) || []).length;
        requiredLimits += hits;
        if (hits) {
            const objects = [...src.matchAll(/requiredLimits\s*:\s*\{([^}]*)\}/g)].map((m) => m[1]);
            if (objects.length < hits || objects.some((o) => WORKGROUP_LIMIT.test(o))) workgroupRaises += hits;
            else storageSites.push(rel);
        }
    }
    ok(requestDevice >= 8, `${requestDevice} requestDevice() call sites in the tree`);
    ok(workgroupRaises === 0 && storageSites.every((f) => STORAGE_LIMIT_SITES.includes(f)),
        `and across ${scanned} of THIS TREE'S files no device raises a compute-workgroup limit (${workgroupRaises} site(s) that do or ` +
        `may) -- every workgroup in this tree runs at the defaults, so a 1024-wide workgroup is not merely unportable, it ` +
        `cannot be created here. requiredLimits appears ${requiredLimits} time(s), raising storage-buffer limits only, at ` +
        `${storageSites.join(", ") || "no site"}` + (storageSites.every((f) => STORAGE_LIMIT_SITES.includes(f)) ? "" :
        ` -- UNNAMED: ${storageSites.filter((f) => !STORAGE_LIMIT_SITES.includes(f)).join(", ")}`));
    // *** THE EXCLUSION IS ONLY MEANINGFUL IF IT EXCLUDES SOMETHING, so the vendored count is asserted
    // NON-ZERO. *** An exclusion that removes nothing is indistinguishable from no exclusion at all, and this
    // one would then be a line nobody could tell had stopped working -- which is how the count reached 5
    // unnoticed in the first place.
    ok(vendorRequiredLimits > 0 && vendorFiles > 0,
        `THE VENDORED COPY IS NOT COUNTED SEPARATELY: ${vendorRequiredLimits} occurrence(s) in ${vendorFiles} ` +
        `vendored file(s). Expected three.js's WebGPU backend to offer requiredLimits as an API; if it no ` +
        `longer does, this exclusion has stopped excluding and the row above is passing for a new reason.`);
    console.log(`  ----  vendored: ${vendorRequiredLimits} occurrence(s) of requiredLimits in ${vendorFiles} ` +
        `file(s) under vendor/, counted apart. Reading them as this tree's put the number 5 into seven of ` +
        `its records as a fact about this tree.`);
    note(`over-limit: ${over.map(([f]) => path.basename(f)).join(", ")}`);
}

// 3) *** THE BARRIER CHECK, AND THE TWO FALSE POSITIVES IT USED TO PRODUCE. ***
{
    const scan = stripComments(read("brain/transport/shaders/scan.wgsl"));
    const nu = nonUniformNames(scan);
    // v4208 dropped gid from this shader: with one workgroup the global index IS the element index, so the
    // strided loop uses `i` directly and there is nothing for global_invocation_id to do.
    ok(nu.has("lid"), `invocation builtins found: ${[...nu].filter((x) => ["lid", "gid"].includes(x)).join(", ") || "none"}`);
    ok(nonUniformNames("fn m(@builtin(global_invocation_id) g: vec3<u32>) { let a = g.x; }").has("g"),
        "and global_invocation_id is still recognised where it appears");
    ok(nu.has("thid"), "and one hop of propagation: `let thid = lid.x;` makes thid non-uniform too");
    // *** THE REGRESSION. *** scan.wgsl's barriers are CORRECT: one is the first statement of a for loop
    // whose trip count is the same for every invocation, and the other sits at plain function scope. The
    // first version of this check flagged both -- "any barrier inside any if/for/while" -- and a validator
    // that fires on correct code teaches people to ignore it.
    ok(barriersInNonUniformControlFlow(scan).length === 0,
        "scan.wgsl's barriers are NOT flagged: a uniform for-loop is uniform control flow, and one at function scope is not in a conditional at all");
    ok(validateWgsl(read("brain/transport/shaders/scan.wgsl")).every((x) => !/Barrier/.test(x)),
        "...so no barrier problem survives into its problem list");
    // And the true positive it must still catch.
    const bad = ["@group(0) @binding(0) var<storage, read_write> d: array<u32>;",
                 "var<workgroup> s: array<u32,64>;",
                 "@compute @workgroup_size(64)",
                 "fn main(@builtin(local_invocation_id) lid: vec3<u32>) {",
                 "  let t = lid.x;",
                 "  if (t < 32u) {", "    workgroupBarrier();", "    s[t] = d[t];", "  }", "}"].join("\n");
    const hits = barriersInNonUniformControlFlow(stripComments(bad));
    ok(hits.length === 1 && hits[0].fn === "workgroupBarrier", "a barrier inside `if (t < 32u)` where t comes from local_invocation_id IS flagged");
    ok(hits[0].on === "t < 32u", `and the report names the predicate that makes it non-uniform: "${hits[0].on}"`);
    // A barrier under a uniform condition is left alone.
    const uniformIf = bad.replace("if (t < 32u)", "if (arrayLength(&d) > 4u)");
    ok(barriersInNonUniformControlFlow(stripComments(uniformIf)).length === 0,
        "a barrier under a condition with no invocation id in it is left alone");
    // *** THE GREEDY-REGEX BUG, REPLAYED. *** The condition capture was [\s\S]* and matched from an `if (`
    // far above, through a whole block, to a later `)` -- reporting predicates like
    // "gid.x < n) { shared_data[thid] = ...; } el" and flagging correct code on that basis.
    const twoBlocks = ["fn f(@builtin(local_invocation_id) lid: vec3<u32>) {",
                       "  if (lid.x < 4u) { let a = 1u; }",
                       "  workgroupBarrier();", "}"].join("\n");
    ok(barriersInNonUniformControlFlow(stripComments(twoBlocks)).length === 0,
        "a barrier AFTER a closed non-uniform block is not attributed to it -- a condition cannot span a brace");
}

// 4) *** THE OTHER RULES, EACH WITH A SHADER THAT BREAKS EXACTLY ONE. ***
{
    const has = (src, re) => validateWgsl(src).some((x) => re.test(x));
    ok(validateWgsl("").length === 1, "an empty source is refused");
    // v4472 -- the rule scatter.wgsl needed for 265 rounds: a reserved word declared as a name. The control is
    // the same line with the twin's name, which every compiler accepts and this must too.
    ok(validateWgsl("@compute @workgroup_size(64)\nfn m() { let target = 1u; }").some((x) => /reserved word/.test(x)),
        "`let target` is refused: 'target' is a reserved word in WGSL (scatter.wgsl shipped it, v4472)");
    ok(validateWgsl("@compute @workgroup_size(64)\nfn m() { let slot = 1u; }").every((x) => !/reserved word/.test(x)),
        "CONTROL: `let slot`, the twin's name, passes");
    ok(validateWgsl("@compute @workgroup_size(64)\nfn filter_pass() { var<workgroup> set : u32; }").filter((x) => /reserved word/.test(x)).length === 1,
        "a `var<workgroup>` declaration is a declaration site too, and a fn whose name merely CONTAINS one is not");
    ok(has("fn helper() -> u32 { return 1u; }", /no entry point/), "a module with no entry point is refused");
    ok(has("@compute\nfn main() {}", /no @workgroup_size/), "@compute without @workgroup_size is refused -- the spec requires it");
    ok(has("@fragment @workgroup_size(8)\nfn main() {}", /only valid on @compute/), "@workgroup_size on a fragment stage is refused");
    ok(!has("@fragment\nfn main() -> @location(0) vec4<f32> { return vec4<f32>(1.0); }", /workgroup/),
        "...while a plain fragment entry point is fine");
    ok(has("@group(0) @binding(0) var<storage> a: array<u32>;\n@group(0) @binding(0) var<storage> b: array<u32>;\n@compute @workgroup_size(1)\nfn m() {}", /declared twice/),
        "two resources on one (group, binding) is refused -- the shader compiler will not catch that");
    ok(has("@group(9) @binding(0) var<storage> a: array<u32>;\n@compute @workgroup_size(1)\nfn m() {}", /beyond maxBindGroups/),
        "a group index past maxBindGroups is refused");
    ok(has("@group(0) @binding(0) var<uniform, read_write> a: vec4<f32>;\n@compute @workgroup_size(1)\nfn m() {}", /read_write is only valid in the storage/),
        "read_write outside the storage address space is refused");
    ok(has("@group(0) @binding(0) var<nowhere> a: vec4<f32>;\n@compute @workgroup_size(1)\nfn m() {}", /unknown address space/),
        "an unknown address space is refused");
    ok(has("var<workgroup> big: array<vec4<f32>, 2048>;\n@compute @workgroup_size(64)\nfn m() {}", /workgroup storage is \d+ bytes, over/),
        `32768 bytes of workgroup storage is refused against a ${DEFAULT_LIMITS.maxComputeWorkgroupStorageSize} budget`);
    // *** THE LIMITS ARE A PARAMETER, WHICH IS THE WHOLE POINT OF NOT TRUSTING THE RECORDED NUMBERS. ***
    const big = "@compute @workgroup_size(1024)\nfn m() {}";
    ok(validateWgsl(big).length > 0, "1024 is refused against the recorded defaults");
    ok(validateWgsl(big, { limits: { ...DEFAULT_LIMITS, maxComputeWorkgroupSizeX: 1024, maxComputeInvocationsPerWorkgroup: 1024 } }).length === 0,
        "and accepted against a device that reports it can do 1024 -- the limits are an argument, not a constant");
    ok(STAGES.length === 3 && ADDRESS_SPACES.length === 6, `${STAGES.length} stages, ${ADDRESS_SPACES.length} address spaces`);
}

// 5) *** THE PROVENANCE OF THE NUMBERS, WHICH IS v4203'S LESSON APPLIED BEFORE THE MISTAKE. ***
{
    ok(LIMITS_PROVENANCE.verifiedAgainstSpec === false && LIMITS_PROVENANCE.verifiedAgainstDevice === false,
        "DEFAULT_LIMITS records that it was verified against NEITHER the spec nor a device");
    ok(/blocked|egress|no navigator\.gpu/i.test(LIMITS_PROVENANCE.why), `and says why: ${LIMITS_PROVENANCE.why.slice(0, 80)}...`);
    ok(LIMITS_PROVENANCE.checkWith === "tools/ship/wgslDeviceLimits.mjs" && fs.existsSync(path.join(ENG, LIMITS_PROVENANCE.checkWith)),
        "and names a tool that exists, so the check is a path and not an intention");
    ok(typeof probeSource() === "string" && /requestAdapter|requestDevice/.test(probeSource()),
        "the probe is exportable source a person can paste into any browser console");
    ok(/requiredLimits appears nowhere|BARE requestDevice/.test(probeSource()),
        "and it takes a BARE device deliberately, matching how this tree asks for one");
    // Every limit is a positive integer, or the comparisons above are meaningless.
    for (const [k, v] of Object.entries(DEFAULT_LIMITS)) ok(Number.isInteger(v) && v > 0, `${k} = ${v}`);
}

// 6) *** THE STATED LIMITS ARE REAL. *** v4204 caught me claiming a limitation the module did not have.
{
    ok(LIMITS.length === 5, `${LIMITS.length} limits written down`);
    ok(LIMITS.every((l) => typeof l === "string" && l.length > 30), "each is a sentence");
    ok(validateWgsl("@compute @workgroup_size(64)\nfn m() { let x = notDeclaredAnywhere; }").length === 0,
        "LIMIT: conformance is not compilation -- an undefined identifier passes here and fails at createShaderModule");
    ok(sizeOf("MyStruct") === null,
        "LIMIT: a struct is unsized to this scanner, so a workgroup total can be an under-count");
    const helper = ["fn helper() { workgroupBarrier(); }",
                    "@compute @workgroup_size(64)",
                    "fn main(@builtin(local_invocation_id) lid: vec3<u32>) { if (lid.x < 8u) { helper(); } }"].join("\n");
    ok(validateWgsl(helper).every((x) => !/Barrier/.test(x)),
        "LIMIT: a barrier reached through a helper function is a false negative -- stated, and demonstrated");
    ok(validateWgsl("@compute @workgroup_size(${WG})\nfn m() {}").length === 0,
        "LIMIT: a template hole cannot be checked until the string is assembled");
}

// 7) *** PURITY AND WIRING. ***
{
    const src = codeOnly(read("render/wgslSpec.mjs"));
    ok(!/\bdocument\b|\bwindow\b|navigator\.|readFileSync|fetch\(/.test(src),
        "wgslSpec.mjs touches no DOM, no GPU and no disk -- it is handed a string");
    ok(!/Math\.random|Date\.now/.test(src), "and has no clock and no randomness");
    const tool = noComments(read("tools/ship/wgslDeviceLimits.mjs"));
    ok(/fileURLToPath\(import\.meta\.url\) === process\.argv\[1\]/.test(tool),
        "the device tool only launches a browser when run directly -- v4204 shipped that bug once and it is not repeated");
    ok(/dantiicu\/dawn-switch/.test(prose(read("render/wgslSpec.mjs"))), "and the module records where the idea was reached from");
    ok(/transitionSpec/.test(prose(read("render/wgslSpec.mjs"))), "and which of this tree's shapes it follows");
    const mainQ = noComments(mainText()), mainC = codeOnly(mainText());
    ok(/import \{[^}]*validateWgsl[^}]*\} from ["']\.\/render\/wgslSpec\.mjs["']/.test(mainQ), "main.js imports the validator");
    ok(/window\.wgsl\s*=/.test(mainC), "and exposes window.wgsl");
    ok(/DEFAULT_LIMITS|limits/.test(mainC), "with the limits reachable, since they are the thing most likely to be wrong");
    for (const f of WGSL_FILES) note(`${path.relative(ENG, f).replace(/\\/g, "/")}: ${validateWgsl(fs.readFileSync(f, "utf8")).length} problem(s)`);
}

console.log(`wgslSpec-selfcheck: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
