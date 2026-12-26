// WebGLEngine/ui/avatarSwitch.js — v3555
// ---------------------------------------------------------------------------------------------------------------
// THE AVATAR CORNER BUTTON — eight surfaces in one box, and only ever ONE of them alive.
//
// server.html shows the SVG robot beside the gauges. This adds a small button at the TOP RIGHT OF THE AVATAR
// PANEL that rotates it through eight, all framed in the same box so the layout never moves:
//
//     svg              -- ui/swekRobot.js, the procedural robot with the brain. Cheap, always available, turns red on errors.
//     rigged           -- avatarstage's rigged GLB, whichever avatar is starred (RobotExpressive by default),
//                          through avatarstage with camdock=1 so the panel owns the camera and the in-iframe
//                          selfie button is hidden. Framed identically to the avatar view.
//     stickwoman       -- v4033. RobotWoman.glb by name, not by favorite -- one click to this exact avatar.
//     robotexpressive2 -- v4033. RobotExpressive.glb by name, same reason. Named "2" because "rigged" already
//                          shows this GLB by default; the id says so is unambiguous rather than colliding on "robotexpressive".
//     blob             -- blob-avatar.html, the Blobulator kept as an avatar (Avataro / Avatarina).
//
// *** THIS IS DELIBERATELY NOT THE SANDBOX'S AVATAR ROTATION. *** The main render window already cycles avatars,
// and Keith asked specifically that it not be swapped in here. Two rotations that look alike and mean different
// things is worse than one -- so this carries its OWN list, and touching the sandbox's is out of
// scope by design rather than by omission.
//
// *** ONLY ONE SURFACE IS MOUNTED AT A TIME, AND THAT IS THE LOAD-BEARING PART. *** The two heavy modes are
// iframes running WebGL. Hiding one with display:none leaves it RENDERING -- a second GPU context burning frames
// behind a panel nobody is looking at, on a page whose entire job is showing you what the machine is doing. So
// switching TEARS DOWN the previous surface and builds the next. The SVG mode therefore costs nothing at all,
// which matters because it is the default.
//
// AND THE SVG IS THE FALLBACK, NOT AN EQUAL. If the rigged GLB is missing -- it was absent from the release
// entirely until v3554 -- the panel returns to the SVG robot AND SAYS SO, rather than showing an empty box that
// looks like a rendering bug.
// ---------------------------------------------------------------------------------------------------------------
"use strict";

import { describeWebGPU } from "./webgpuProbe.mjs";
import { cleanSignal } from "./aiFeeling.mjs";
import { cleanSee } from "./avatarSees.mjs";
import { ROBOT_MOVES, moveOf } from "./avatarFeelings.mjs";

export const MODES = [
    { id: "svg", label: "\ud83e\udd16", title: "SweK robot (SVG) — cheap, always available, turns red on errors", kind: "svg" },
    // v3743 -- saver=0. This corner surface is an avatar FOCUS view; without it, avatarstage's idle screensaver
    // (v993) fires after ~75s and cycles focus->surf->boids->pendulum->gears->cradle->bird->wave->diorama. Half
    // those scenes carry NO avatar, so on the server console RobotExpressive would simply be "not in frame at
    // all" until you moved the pointer. saver=0 holds the focus scene; the avatar stays put.
    { id: "rigged", label: "\ud83e\uddcd", title: "RobotExpressive — the rigged GLB, framed as the avatar view", kind: "frame",
      src: "/avatarstage.html?voice=M1&glb=RobotExpressive&camdock=1&embed=1&pet=0&saver=0", frameFromBox: true, needs: "/GPU_Assets/RobotExpressive.glb" },
    // v4033 -- Keith: "RobotExpressive can be choice 4 on Server.html. and we can have StickWoman be choice 3."
    // Named slots, so each named avatar is one click away instead of routed through the "rigged" slot's
    // favorite-of-the-moment (which shows whatever GLB is starred, RobotExpressive by default -- unchanged above).
    { id: "stickwoman", label: "\ud83d\udc57", title: "StickWoman — RobotWoman.glb, framed as the avatar view", kind: "frame",
      src: "/avatarstage.html?voice=M1&glb=RobotWoman&camdock=1&embed=1&pet=0&saver=0", frameFromBox: true, needs: "/GPU_Assets/RobotWoman.glb",
      // 2026-12-23 -- RobotWoman.glb is a file a box has or has not; StickWoman.glb is in the repository. The box's own copy wins.
      otherwise: { needs: "/GPU_Assets/StickWoman.glb", src: "/avatarstage.html?voice=M1&glb=StickWoman&camdock=1&embed=1&pet=0&saver=0", title: "StickWoman \u2014 StickWoman.glb, framed as the avatar view" } },
    { id: "robotexpressive2", label: "\ud83e\udd16", title: "RobotExpressive — RobotExpressive.glb, framed as the avatar view", kind: "frame",
      src: "/avatarstage.html?voice=M1&glb=RobotExpressive&camdock=1&embed=1&pet=0&saver=0", frameFromBox: true, needs: "/GPU_Assets/RobotExpressive.glb" },
    // 2026-12-23 -- "We should also have a robot man / stick man. We may have made rigged person too?" The stick man is drawn by
    // tools/stickFigures.mjs. The person is kevintngo/emotes's character (MIT, vendor/emotes): 53 joints and 36 emotes, no face to move.
    { id: "stickman", label: "\ud83e\uddcd\u200d\u2642\ufe0f", title: "StickMan \u2014 a stick figure with a face; the mouth opens with the voice", kind: "frame",
      src: "/avatarstage.html?voice=M1&glb=StickMan&camdock=1&embed=1&pet=0&saver=0", frameFromBox: true, needs: "/GPU_Assets/StickMan.glb" },
    { id: "person", label: "\ud83e\uddd1", title: "Rigged person \u2014 kevintngo's emotes character (MIT), acting out feelings with its own emotes", kind: "frame",
      src: "/avatarstage.html?voice=M1&glb=/vendor/emotes/pack/Emotes.glb&idle=held&camdock=1&embed=1&pet=0&saver=0", frameFromBox: true, needs: "/vendor/emotes/pack/Emotes.glb" },
    { id: "blob", label: "\ud83e\udee7", title: "Blobulator avatar — Avataro / Avatarina, the reactive metaball avatar", kind: "frame",
      src: "/blob-avatar.html?embed=1" },
    // v4825 -- Keith: "Are we able to place murmur on server.html as the avatar choice after blob avatar?" ...
    // "Add it with a species dropdown, default still". The orb page draws any of murmur's eighteen species and
    // carries its own picker in embed mode; the choice persists in this browser. It reacts to the same
    // engine:wakeState / voiceTranscript / voiceReply events the voice layer already fires. WebGPU with a
    // WebGL2 fallback inside the page, so unlike blobgpu it needs no needsWebGPU gate.
    { id: "orb", label: "\ud83d\udd2e", title: "AI presence orb \u2014 murmur's eighteen orb species (picker in the panel, default still), reacting to voice state", kind: "frame",
      src: "/ai-presence-orb.html?embed=1" },
    // 2026-12-21 -- Keith: "what about having OpenUltron as a Server.html avatar choice to switch it to?" OpenUltron
    // (codewithnitish01/openultron, Apache-2.0) is a Windows voice assistant whose face is a red WebGL2 "neural
    // orb": ~96k grains of dust, a 230-neuron synapse web, ten states from idle to error. Its two orb files are
    // vendored in vendor/openultron with only their types erased; the page draws them, and ui/openUltronDrive.mjs
    // moves the orb from this file's own relay (swek:talking -> speaking, swek:move error -> error). Placed right
    // after the other orb, so the two orbs sit together. It needs WebGL2 float targets, which the page checks and
    // says so if they are missing -- the same in-page refusal krbn uses, so no `needs` here.
    { id: "ultron", label: "\ud83d\udd34", title: "OpenUltron neural orb \u2014 Ultron's red WebGL2 dust cloud and synapse web (Apache-2.0), speaking with the voice, wisps on an error", kind: "frame",
      src: "/openultron-orb.html?embed=1" },
    // 2026-12-23 -- Keith: "yes, add visi as a server.html avatar choice". joshkim456/visi (MIT) is a WebGL face for an
    // agent whose eleven feelings blend into one another. Upstream ships a React component; vendor/visi is the core
    // under it, types erased, so no React arrives with it. ui/visiDrive.mjs moves it from this file's own relay
    // (swek:talking -> speaking, swek:move error -> startled). Plain WebGL 1, and the page says so if that is missing.
    { id: "visi", label: "\ud83d\ude42", title: "Visi \u2014 a WebGL face with eleven blending feelings (MIT); speaks with the voice, startles on an error, eyes follow the pointer", kind: "frame",
      src: "/visi-avatar.html?embed=1" },
    // v3556 -- the two heavy ones, added last on purpose. Each carries a `heavy` note so the button can say what
    // it is about to cost BEFORE the click, rather than after the download starts.
    { id: "thead", label: "\ud83d\udde3", title: "Talking head — MediaPipe face tracking and speech (~12 MB on first use)", kind: "frame",
      src: "/thead.html?embed=1", heavy: "~12 MB MediaPipe bundle on first use" },
    // v4046 -- Keith: "so can we have a krbn avatar switch to on server.html?" The same rigged GLB the "rigged"
    // slot shows, drawn by Krbn as a PENCIL SKETCH instead of shaded WebGL -- graphite on paper, the one surface
    // in this rotation that is not a screen-lit render.
    //
    // *** IT IS `heavy` FOR A REASON THE OTHER TWO ARE NOT: THE COST IS PER FRAME, FOREVER, ON THE MAIN
    // THREAD. *** blobgpu's cost is a WebGPU context and thead's is a one-time ~12 MB download; this one is
    // ~0.5s of CPU EVERY time it redraws (krbn.html measured ~708 ms, krbn-compare ~520 ms). So the page draws
    // a still and advances the orbit on a timer rather than animating, and the button says so before the click.
    // A pencil renderer that pretended to run at 60fps would not be a pencil renderer -- which is exactly the
    // bug v4042 found on krbn-compare.html's own "krbn" pane, where the label was real and the drawing was not.
    //
    // PLACED SECOND-TO-LAST, NOT LAST: v4033 made gauges3000 the explicit final choice at Keith's request ("the
    // last avatar choice, can we swap out the gauges and avatar scene..."), and this file's own gate asserts it.
    // Appending here would have silently overruled a stated preference to save one edit -- and the gate caught
    // exactly that on the first attempt.
    //
    // `needs` names the GLB, same probe as the rigged slots, so a missing asset falls back to the SVG robot AND
    // SAYS SO. It deliberately does NOT declare a need on /vendor/krbn: the page reports that absence in its own
    // box with the route to fix it, and asserting the same fact here would put it in two places with two
    // different messages.
    { id: "krbn", label: "✏️", title: "Krbn pencil avatar — the rigged GLB drawn as a graphite sketch (redraws every ~2.6s; a pencil frame costs ~0.5s of CPU)", kind: "frame",
      src: "/krbn-avatar.html?glb=RobotExpressive&embed=1", heavy: "~0.5s of CPU per redraw, on the main thread",
      needs: "/GPU_Assets/RobotExpressive.glb" },
    // v4050 -- Keith, in the same breath as asking for the Krbn live-load button: "instead of Krbn, we could
    // also have the ascii version. ascii-object.html." A SIBLING slot, not a replacement -- both stay in the
    // rotation. Unlike krbn (above), asciify() is pure arithmetic over pixels already sitting in a WebGL
    // framebuffer, so this one runs at REAL FRAME RATE and is NOT `heavy`: there is no per-click cost worth a
    // warning, only the one-time GLB download the `needs` probe already covers for every rigged slot.
    { id: "ascii", label: "🔤", title: "ASCII avatar — the loaded GLB sampled into a character ramp, live (monochrome by default, color toggle in-panel)", kind: "frame",
      src: "/ascii-avatar.html?glb=RobotExpressive&embed=1", needs: "/GPU_Assets/RobotExpressive.glb" },
    // Keith: "can we do an avatar switch to render through Heerich, like we did for krbn and ascii?" A FOURTH
    // non-WebGL surface: the loaded GLB voxelized (ui/assetVoxelizer.js, the same surface-plus-fill voxelizer
    // asset2voxels.html uses) and drawn as a colored voxel-art SVG through vendor/heerich, a zero-dependency
    // voxel-grid CSG-to-SVG library. `heavy` for the same reason krbn is: a redraw REBUILDS the CSG structure
    // and re-renders to SVG, which is real CPU (MEASURED headless on RobotExpressive at this page's own
    // resolution: ~10ms voxelize, ~2ms Heerich build, ~40-70ms toSVG with occlusion) rather than krbn's
    // ~500ms-per-frame cost or ascii's near-zero arithmetic-over-a-framebuffer cost -- cheap enough to redraw
    // every 700ms (heerich-avatar.html's own default) rather than krbn's 2.6s, but not free, so the button says
    // so before the click. Placed after krbn/ascii and before gauges3000, which v4033's own gate requires stay
    // LAST -- appending here would silently overrule that stated preference to save one edit.
    { id: "heerich", label: "🧊", title: "Heerich voxel avatar — the loaded GLB voxelized and drawn as colored voxel-art SVG (rebuilds every ~0.7s)", kind: "frame",
      src: "/heerich-avatar.html?glb=RobotExpressive&embed=1", heavy: "rebuilds the voxel CSG and re-renders to SVG every ~0.7s",
      needs: "/GPU_Assets/RobotExpressive.glb" },
    // 2026-12-23 -- Round Q (docs/fly-avatar.md): a fruit fly built from rules (render/flyBody.mjs) and painted by a software
    // ray-caster (render/flyPaint.mjs), so it needs no GPU, no mesh and no download, and costs a few milliseconds a frame
    // while it moves and next to nothing at rest. What moves it is ui/flyAvatarDrive.mjs, from this file's own relay
    // (swek:move error -> a takeoff, swek:talking -> the courtship song). After a long idleness it acts out what four
    // hand-written flies did in the escape environment, and the page says "replay". Placed after heerich, among its own
    // kind (a non-WebGL surface) and before the stage, and so it carries no `heavy`, no `needs` and no `needsWebGPU`.
    { id: "fly", label: "\ud83e\udeb0", title: "Fly -- a fruit fly made of rules, painted in software: takes off on an error, sings while talking, grooms when idle, and replays what hand-written flies did in the escape environment", kind: "frame",
      src: "/fly-avatar.html?embed=1" },
    // 2026-12-24 -- docs/fly-real.md: the lifelike fly, right after today's painted one and doing the same things at the same moments (both read
    // ui/flyAvatarDrive.mjs). The body is the published flybody model in vendor/flybody (Apache-2.0), 2.5 MB, drawn on the graphics card while it moves
    // and not at all once it stands still. Where the model is missing the painted fly stands in here; where there is no WebGL2 or no graphics card the
    // page itself hands its frame to the painted fly. No `heavy`: nothing recurs while it rests, and the download is a fifth of the talking head's.
    { id: "flyreal", label: "\ud83d\udd2c", title: "Real fly -- the published fruit fly model with skin, bristles and clear wings: does what the painted fly does, and a click on it opens a larger view", kind: "frame",
      src: "/fly-real.html?embed=1", needs: "/vendor/flybody/fly.bin",
      otherwise: { needs: "/fly-avatar.html", src: "/fly-avatar.html?embed=1", title: "Fly -- the painted fly, standing in for the lifelike one: its model is not in vendor/flybody" } },
    // 2026-12-24 -- docs/fly-real-male.md: the male beside her, on the same page and from the same two files. render/flyRealMale.mjs makes him from her by rule (no
    // published body of a male was found): smaller, a shorter abdomen that ends round and dark, a comb on each front foot. The song for "talking" is his.
    { id: "flyrealmale", label: "\u2642", title: "Real fly, male -- the lifelike fly as a male: smaller, a short abdomen that ends round and dark, a comb on each front foot; does what the female does, and a click on him opens a larger view", kind: "frame",
      src: "/fly-real.html?embed=1&fly=male", needs: "/vendor/flybody/fly.bin",
      otherwise: { needs: "/fly-avatar.html", src: "/fly-avatar.html?embed=1", title: "Fly -- the painted fly, standing in for the lifelike male: the model he is made from is not in vendor/flybody" } },
    // 2026-12-23 -- two figures at once: the left one is the AI, the right one listens and joins in.
    { id: "duet", label: "\ud83d\udc65", title: "Two avatars \u2014 the AI and a listener who nods along, with a high five when the news is good", kind: "frame",
      src: "/avatar-duet.html?embed=1", needs: "/vendor/emotes/pack/Emotes.glb" },
    // v4033 -- Keith: "the last avatar choice, can we swap out the gauges and avatar scene, and swap in the
    // WebGPU gauges and avatar we already made? I think that is called Avatar3000." The page is gauges3000.html
    // ("Gauges 3000" in its own demo:title -- close enough a name that the swap is unambiguous): a WebGPU
    // fragment-shader energy core ringed by an LCARS gauge cluster, with a Canvas2D fallback when WebGPU is
    // unavailable so it never needs a `needsWebGPU` gate of its own the way blobgpu does. facemuscles (Google's
    // MediaPipe blendshape face, ~12 MB on first use) is REMOVED from this rotation rather than kept alongside --
    // "swap out ... swap in" was the request, not "add"; face-mirror.html itself is untouched and still reachable
    // elsewhere (the universal viewer, direct URL), only this switch's rotation drops it.
    // *** v4419 -- Keith: "before we switch into the webgpu avatar gauges scene which replaces the svg scene,
    // before that we can swap in the full avatar, llama, gauges 3d view that we already have." ***
    //
    // IT WAS ALREADY BUILT AND THE DOCK COULD NOT REACH IT. face/avatarStage.js's diorama scene is the one
    // where, in its own words, "the avatar + 3 gauges + llama all sit together as one group" -- three 3D gauge
    // actors, the rigged figure, and the wandering pet llama, in one room. Every rigged slot above asks for
    // scene=focus (one avatar, no gauges) and pet=0, so none of them has ever shown it.
    //
    // *** AND pet=0 IN THOSE URLs WAS REDUNDANT UNTIL THIS ROUND. *** avatarstage.html forced the pet off for
    // ANY ?embed=1 caller, so the flag did nothing; v4419 turned that veto back into a default because the
    // reason for it -- "a 143x210 box" -- was retired at v4414 when this dock became the full 676 px row.
    // See the block above _pet in avatarstage.html: the two existing embed callers both pass pet=0, so
    // loosening the veto moves nothing that already ships and makes their flag load-bearing again.
    { id: "stage3d", label: "\ud83e\udd99", title: "Full stage \u2014 the rigged avatar, three 3D gauges and the pet llama in one room", kind: "frame",
      src: "/avatarstage.html?voice=M1&glb=RobotExpressive&scene=diorama&camdock=1&embed=1&pet=1&saver=0",
      frameFromBox: true, needs: "/GPU_Assets/RobotExpressive.glb" },
    { id: "gauges3000", label: "\ud83c\udf00", title: "Gauges 3000 \u2014 WebGPU energy-core avatar ringed by an LCARS gauge cluster (Canvas2D fallback)", kind: "frame",
      // 2026-12-24 -- `full`: Keith: it has "both gauges and avatar orb in one full panel, which should swap for the separate left gauges / right avatar set ... back to separate
      // left right when switched." The host says so (data-full), the page's stylesheet folds the dials away while it does, and the readings are sent in (swek:panel).
      src: "/gauges3000.html?embed=1", full: true },
    // *** v4419 -- AND THE WEBGPU BLOB IS THE LAST CHOICE NOW, WHICH OVERRULES A STATED PREFERENCE ON PURPOSE.
    // *** v4033 asked for gauges3000 to be final and this file's gate asserted it for 385 versions. Keith,
    // this round: "then switching from that switches to the webgpu blob avatar scene we have fit that same
    // size." So the order is stage3d -> gauges3000 -> blobgpu, and the ASSERTION MOVED RATHER THAN BEING
    // DELETED -- ui/avatarSwitch-selfcheck.mjs now pins the whole three-mode tail, which is a stronger claim
    // than "one named mode is last" and encodes the sequence that was actually asked for.
    //
    // It keeps its `heavy` note: a WebGPU context is a real cost and the button still says so before the click.
    { id: "blobgpu", label: "\u26a1", title: "Blobulator GPU \u2014 WebGPU raymarched SDF (needs a WebGPU browser)", kind: "frame",
      src: "/blobulator-gpu.html?embed=1", heavy: "WebGPU", needsWebGPU: true },

];

// v3557 -- THE ROTATION IS NOW BASE MODES PLUS PROMOTED FAVOURITES, and the favourites come from the SANDBOX'S
// store rather than a second list of our own. The switch chooses WHICH KIND of surface; the star chooses WHICH
// GLB the rigged surface shows. Two axes, kept separate, which is why the star is its own button.
let _extra = [];
export const setExtraModes = (list) => { _extra = Array.isArray(list) ? list : []; return allModes(); };
export const allModes = () => MODES.concat(_extra);

export const nextMode = (id) => {
    const all = allModes();
    const i = all.findIndex((m) => m.id === id);
    return all[(i < 0 ? 0 : i + 1) % all.length].id;
};
export const modeById = (id) => allModes().find((m) => m.id === id) || MODES[0];

const STORE_KEY = "swek.serverAvatarMode";

/**
 * Mount the switch. `host` is the element that currently holds the robot (#dialsRobot); `makeSvg` builds the
 * procedural robot, injected rather than imported so this file has no opinion about how the SVG is made.
 *
 * `probe` answers "is this mode's asset actually there" and defaults to a HEAD request. It is injectable so the
 * gate can drive the missing-asset path without a network.
 */
export function mountAvatarSwitch({ host, makeSvg, width = 143, height = 210, probe = null, store = null,
                                    sizeFromHost = false, minSize = 96, maxSize = 0, onResize = null } = {}) {
    if (!host) return null;

    // *** v4413 -- THE SIZE CAN COME FROM THE BOX INSTEAD OF FROM A TYPED NUMBER. ***
    //
    // v3657's comment says the aspect is "MEASURED from the box this switch is about to create, so changing
    // width/height above cannot leave a stale constant behind" -- and that is true of the box it CREATES and
    // says nothing about the box it SITS IN. MEASURED at v4412 on server.html: the caller asked for 223x210,
    // the host rendered at 178x184, and the SVG surface came out 178x168. A SCENE BUILT AT ONE SIZE AND
    // DISPLAYED AT ANOTHER, which is #83 ("the compact scene does not span its own canvas") at its real site.
    //
    // sizeFromHost makes the host the authority. minSize is a floor and not a default: a host measured at
    // zero is a host that has not been laid out yet, and building a 0x0 surface would be believing it.
    //
    // *** v4451 -- maxSize IS THE CEILING v4413 DID NOT GIVE IT, AND THE ROOM IT CAPS IS MEASURED DEAD. ***
    // Keith: "cap the avatar width." v4413 handed this mount a floor and nothing above, so the surface tracked
    // the host up without limit -- MEASURED on a live server.html at four window widths: 341 px at 900,
    // 621 at 1600, 749 at 1920, 1005 at 2560. THE FIGURE INSIDE DID NOT GROW BY ONE PIXEL ACROSS THAT RANGE.
    // The robot's viewBox is 60x88, a portrait aspect, and preserveAspectRatio letterboxes it, so its drawn
    // width is min(boxW, boxH * 60/88) -- and boxH is pinned at 147 by the row, giving 100 px at EVERY one of
    // those four widths. A box that grew from 341 to 1005 held the same 100 px robot and 905 px of nothing.
    //
    // The ceiling is symmetric with the floor rather than a new concept, and it is NOT optional for a measured
    // box: `maxSize = 0` means "not stated", which avatarSwitch-embed-selfcheck refuses -- the same argument
    // that file already makes about minSize ("a caller that says sizeFromHost:true and no minSize inherits
    // minSize = 96, a second declaration of a floor"). A default ceiling would be a number nobody re-derives,
    // which is the defect this whole family keeps being.
    let whole = false;   // a mode that takes the place of the gauges too is not held to the avatar's ceiling
    const cap = (n) => (maxSize > 0 && !whole ? Math.min(maxSize, n) : n);
    const measure = () => {
        if (!sizeFromHost) return { w: width, h: height };
        if (whole && host.clientWidth && host.clientHeight) return { w: Math.max(minSize, host.clientWidth), h: Math.max(minSize, host.clientHeight) };   // in the page's own pixels: server.html zooms its body, and the box on screen is smaller than the frame that fills it
        const b = host.getBoundingClientRect();
        return { w: cap(Math.max(minSize, Math.round(b.width))), h: cap(Math.max(minSize, Math.round(b.height))) };
    };
    let box = measure();
    width = box.w; height = box.h;
    const mem = store || (() => { try { return window.localStorage; } catch { return null; } })();
    const readMode = () => { try { return (mem && mem.getItem(STORE_KEY)) || "svg"; } catch { return "svg"; } };
    const writeMode = (id) => { try { mem && mem.setItem(STORE_KEY, id); } catch {} };

    host.style.position = host.style.position || "relative";

    const btn = document.createElement("button");
    btn.id = "avatarModeBtn";
    btn.style.cssText = "position:absolute;top:2px;right:2px;z-index:5;width:22px;height:22px;padding:0;" +
        "border:1px solid var(--line);border-radius:6px;background:#0c1410cc;color:#cfe3ff;font-size:12px;" +
        "line-height:1;cursor:pointer;display:flex;align-items:center;justify-content:center;";
    const note = document.createElement("div");
    note.style.cssText = "position:absolute;left:0;right:0;bottom:0;z-index:4;font:10px ui-monospace,monospace;" +
        "color:#ff9a9a;background:#0c1410dd;padding:2px 4px;border-radius:4px;display:none;text-align:center;";

    let current = null, surface = null, svgBot = null;   // svgBot: the SVG robot while it is the one mounted

    /** Tear down whatever is mounted. An iframe left in the DOM keeps rendering, so it is REMOVED, not hidden. */
    function teardown() {
        if (!surface) return;
        if (surface.tagName === "IFRAME") { try { surface.src = "about:blank"; } catch {} }
        surface.remove();
        surface = null; svgBot = null;
    }

    let shown = null;   // the mode as built, its stand-in included
    async function present(mode) { return mode.otherwise && probe && !(await probe(mode.needs)) ? { ...mode, ...mode.otherwise } : mode; }
    function build(mode) {
        shown = mode;
        teardown();
        if (!!mode.full !== whole) { whole = !!mode.full; try { if (whole) host.dataset.full = mode.id; else delete host.dataset.full; } catch {} const b = measure(); width = b.w; height = b.h; }
        if (mode.kind === "svg") {
            const bot = makeSvg ? makeSvg({ width, height }) : null;
            surface = (bot && bot.el) || document.createElement("span");
            host.appendChild(surface);
            window._swekRobot = svgBot = bot || null;
            return;
        }
        const f = document.createElement("iframe");
        // *** v3657 -- THE PANEL TELLS THE STAGE ITS OWN SHAPE, RATHER THAN THE STAGE GUESSING OR ME TYPING A
        // NUMBER. avatarstage frames for a landscape window; this box is 143x210, TALLER THAN IT IS WIDE, so a
        // full-body framing puts the figure off both edges -- which is what Keith saw. ?frame= is the knob v1017
        // built for exactly this ("tune diorama framing to match the phone"), and the aspect is MEASURED from the
        // box this switch is about to create, so changing width/height above cannot leave a stale constant behind.
        // Only modes that declare frameFromBox get it: sending a flag a page does not read is the defect
        // ui/avatarSwitch-embed-selfcheck.mjs exists to catch, and it would catch this one too. ***
        let src = mode.src;
        if (mode.frameFromBox && height > 0) {
            const a = Math.max(0.31, Math.min(2.99, width / height));   // the stage clamps to (0.3, 3); clamp here too
            src += (src.indexOf("?") >= 0 ? "&" : "?") + "frame=" + a.toFixed(3);
        }
        f.src = src;
        f.width = width; f.height = height;
        f.setAttribute("frameborder", "0");
        f.style.cssText = "border:0;border-radius:8px;background:#05070d;display:block;";
        f.title = mode.title;
        surface = f;
        host.appendChild(f);
    }

    // *** v3999 -- THE HOST'S MOVES, RELAYED INTO THE FRAME. ***
    //
    // ui/swekRobot.js has dispatched `swek:move` on window since v1690, and ui/pipboyWireframe.js has mirrored
    // it onto a stick figure ever since -- but that works because the pip-boy runs in the SAME window. Inside an
    // iframe `window` is the FRAME'S window, so a framed surface never hears the host's events at all.
    //
    // THE RELAY IS ONE-WAY AND CARRIES ONLY A MOVE NAME FROM A CLOSED SET. It is deliberately not "forward every
    // event to the child": a postMessage bridge that passed arbitrary payloads into a frame would be a channel
    // somebody could put anything in, and this needs to carry six words. targetOrigin is the page's own origin
    // rather than "*", because the frames are same-origin pages out of this tree and there is no reason to
    // broadcast to any other.
    const MOVE_NAMES = ["idle", "nod", "wave", "cheer", "spin", "dance", "error"];
    function relay(msg) {
        try {
            if (!surface || surface.tagName !== "IFRAME" || !surface.contentWindow) return;
            surface.contentWindow.postMessage(msg, location.origin);
        } catch (e) {}
    }
    try {
        window.addEventListener("swek:move", (e) => {
            const mv = (e && e.detail && e.detail.move) || "";
            if (MOVE_NAMES.includes(mv)) relay({ type: "swek:move", move: mv });
            // the SVG robot SENDS these, so it only answers the AI's own error: answering its own would never end
            if (svgBot && mv === "error" && e.detail.from === "ai" && svgBot.flashError) svgBot.flashError();
        });
        // the spoken ticker drives the jaw the same way it drives the SVG robot's setTalking()
        window.addEventListener("swek:talking", (e) => relay({ type: "swek:talking", on: !!(e && e.detail && e.detail.on) }));
        // and how far open the mouth is (ui/mouthLevel.mjs): one number, held to 0..1. The SVG robot's mouth is open or shut.
        window.addEventListener("swek:mouth", (e) => { const v = e && e.detail && e.detail.level; if (!Number.isFinite(v)) return; const level = Math.max(0, Math.min(1, v)); relay({ type: "swek:mouth", level });
            if (svgBot && svgBot.mouthPulse && level > 0.3) svgBot.mouthPulse(70); });
        // 2026-12-24 -- and where the person in front of the webcam is (ui/avatarSees.mjs): two numbers and whether anyone is there, never a picture.
        window.addEventListener("swek:see", (e) => { const s = cleanSee(e && e.detail); if (!s) return; relay({ type: "swek:see", ...s }); if (svgBot && svgBot.lookAt) svgBot.lookAt(s.here ? s.x : 0, s.here ? s.y : 0); });
        // 2026-12-24 -- the readings and the ticker's line, only to a surface that stands in for the gauges: numbers, and one line of text it draws and never runs.
        window.addEventListener("swek:panel", (e) => { if (!whole || !e || !e.detail) return; const gauges = {}; for (const [k, v] of Object.entries(e.detail.gauges || {})) if (Number.isFinite(v)) gauges[k] = v;
            relay({ type: "swek:panel", gauges, line: String(e.detail.line || "").slice(0, 200) }); });
        // 2026-12-23 -- what the AI is doing and the feeling it named for its reply (ui/aiFeeling.mjs). The same rule as the
        // moves: words from two closed lists, never the reply's text. A surface that does not know the type ignores it.
        window.addEventListener("swek:ai", (e) => { const s = cleanSignal(e && e.detail); if (s) relay({ type: "swek:ai", activity: s.activity, feeling: s.feeling, move: s.move });
            const mv = s && (moveOf(s.move, "robot") || (s.feeling && ROBOT_MOVES[s.feeling])); if (mv && svgBot && svgBot.play) svgBot.play(mv); });
    } catch (e) {}

    async function set(id, { announce = true } = {}) {
        let mode = modeById(id); if (mode.otherwise) mode = await present(mode);   // awaited only when there is a choice: the first surface is built at once
        // *** WEBGPU ABSENCE IS TREATED EXACTLY LIKE A MISSING FILE. *** A browser without WebGPU renders the
        // GPU blobulator as a blank canvas with a console error nobody on this page will read, which is
        // indistinguishable from a broken panel. Checked BEFORE mounting, and named when it fails.
        // v3666 -- THE VERDICT WAS RIGHT AND THE MESSAGE BLAMED THE WRONG THING. navigator.gpu really was
        // undefined; the CAUSE was that server.html is served from a LAN IP over http, and WebGPU is gated on a
        // SECURE ORIGIN. Same browser, same machine, WebGPU on webgpu.com and none here. ui/webgpuProbe.mjs now
        // owns the distinction and names the fix; this file no longer spells the test itself.
        if (mode.needsWebGPU && typeof navigator !== "undefined" && !navigator.gpu) {
            const why = describeWebGPU({ navigator,
                isSecureContext: (typeof isSecureContext !== "undefined" ? isSecureContext : undefined),
                location: (typeof location !== "undefined" ? location : {}) });
            // v3779 -- THE SHORT LINE INLINE, THE FULL ROUTES ON HOVER. The note sits beside a 223px avatar;
            // three numbered routes there dominate the panel and read as a new failure. The detail is not
            // dropped, it is moved to where somebody can ask for it.
            note.textContent = why.short || why.message;
            note.title = why.message;
            note.style.display = "block";
            current = "svg"; writeMode("svg"); build(modeById("svg"));
            btn.textContent = modeById("svg").label; btn.title = modeById("svg").title;
            return "svg";
        }
        if (mode.needs && probe) {
            const there = await probe(mode.needs);
            if (!there) {
                // FALL BACK AND SAY SO. An empty box looks like a rendering bug; a named absence does not.
                note.textContent = mode.needs.split("/").pop() + " not found \u2014 showing the SVG robot";
                note.style.display = "block";
                current = "svg"; writeMode("svg"); build(modeById("svg"));
                btn.textContent = modeById("svg").label; btn.title = modeById("svg").title;
                return "svg";
            }
        }
        note.style.display = "none";
        current = mode.id;
        if (announce) writeMode(mode.id);
        build(mode);
        btn.textContent = mode.label;
        btn.title = mode.title + "  \u2014  click to switch";
        return mode.id;
    }

    // *** v4899 -- THE BUTTON SKIPS A MODE WHOSE ASSET IS MISSING, INSTEAD OF BOUNCING TO THE SVG ROBOT AND STARTING OVER. ***
    // set() answers a missing file by falling back to the SVG robot and RECORDING svg as the current mode -- right for a mode chosen by name or restored from storage, WRONG for the corner button: from the SVG
    // robot the button went rigged -> stickwoman, stickwoman's RobotWoman.glb was not on the box, the panel fell back to svg, and the next press began again at rigged. THE ROTATION NEVER GOT PAST THE MISSING
    // MODE, so the orb (murmur), the blob, the talking head, krbn, ascii, heerich, the full stage, gauges3000 and the GPU blob were all still in the list and none of them could be reached. (RobotWoman.glb is
    // not in the repository -- it is a file a box has or has not -- so this is every box without it.) Pressing the button now walks forward to the next mode that CAN be shown, names what it skipped, and
    // comes back round to the SVG robot after the last one.
    async function advance() {
        const all = allModes(), skipped = [];
        let id = current;
        for (let n = 0; n < all.length; n++) {
            id = nextMode(id);
            let m = modeById(id); if (m.otherwise) m = await present(m);
            if (m.needsWebGPU && typeof navigator !== "undefined" && !navigator.gpu) { skipped.push(m.id + " (no WebGPU)"); continue; }
            if (m.needs && probe && !(await probe(m.needs))) { const f = m.needs.split("/").pop(); if (!skipped.includes(f + " not found")) skipped.push(f + " not found"); continue; }
            const landed = await set(id);
            if (skipped.length && landed === id) { note.textContent = "skipped: " + skipped.join(", "); note.style.display = "block"; }
            return landed;
        }
        return set("svg");
    }
    btn.addEventListener("click", () => { advance(); });
    host.appendChild(btn);
    host.appendChild(note);
    set(readMode(), { announce: false });

    /* ---- v4413 -- AND THE BOX MOVES, SO THE SCENE HAS TO FOLLOW IT ------------------------------------
     * Measuring once at mount is only half the repair: a panel that opens, a window that resizes or a
     * sibling that is hidden all change the host, and a scene sized at mount is then wrong for the rest of
     * the session -- which is the SAME defect as a typed constant, arriving later.
     *
     * *** AN IFRAME IS RESIZED IN PLACE AND RELOADED ONLY WHEN ITS ASPECT MOVES. *** f.width/f.height cost
     * nothing; the ?frame= aspect is baked into the URL, so changing it means a reload, and reloading a
     * live avatar on every pixel of a drag would be a worse defect than the one being fixed. The threshold
     * is on the ASPECT because that is what the URL carries -- resizing at constant aspect needs no reload
     * at all. The SVG surface is rebuilt outright: it is procedural and cheap.
     */
    const ASPECT_EPS = 0.04;                 // ~4% of aspect, well under what the stage's own clamp resolves
    let ro = null;
    if (sizeFromHost && typeof ResizeObserver !== "undefined") {
        let pending = 0;
        ro = new ResizeObserver(() => {
            if (pending) return;
            pending = requestAnimationFrame(() => {
                pending = 0;
                const b = measure();
                if (b.w === width && b.h === height) return;
                const oldAspect = width / height;
                width = b.w; height = b.h;
                if (!surface) return;
                if (surface.tagName === "IFRAME") {
                    surface.width = width; surface.height = height;
                    const mode = shown;
                    if (mode && mode.frameFromBox && Math.abs(width / height - oldAspect) > ASPECT_EPS) build(mode);
                } else {
                    const mode = shown;
                    if (mode) build(mode);
                }
                if (onResize) { try { onResize({ width, height }); } catch {} }
            });
        });
        try { ro.observe(host); } catch { ro = null; }
    }
    const stopObserving = () => { if (ro) { try { ro.disconnect(); } catch {} ro = null; } };

    return { el: btn, set, get current() { return current; }, next: () => advance(),
             teardown: () => { stopObserving(); teardown(); }, MODES,
             get size() { return { width, height }; }, remeasure: () => { const b = measure(); width = b.w; height = b.h; return { width, height }; } };
}

/**
 * Default probe: HEAD first, so a missing asset is detected without downloading it.
 *
 * *** v3808 -- AND A ONE-BYTE RANGED GET WHEN HEAD DOES NOT ANSWER, BECAUSE A PROBE THAT KNOWS ONLY ONE WAY TO
 * ASK REPORTS A PRESENT FILE AS ABSENT. Keith's server.html shows the RobotExpressive avatar falling back to
 * "not found" WHILE GPU_Assets/RobotExpressive.glb IS ON DISK -- 463,988 bytes of it. NOT ALL STATIC SERVERS
 * IMPLEMENT HEAD: copyparty and several simple file servers answer GET and 405 or 501 a HEAD, and this probe
 * read that refusal as ABSENCE.
 * *** THE FAILURE IS SILENT AND CONFIDENT: the switch does exactly what it should on a missing asset, prints a
 * clear note, and falls back to the SVG robot -- SO THE SYMPTOM LOOKS LIKE A DELIBERATE, WORKING CODE PATH.
 * That is what kept it from being read as a bug for as long as it was. ***
 * The Range header keeps the fallback cheap: one byte, not 464 KB.
 */
export const headProbe = async (url) => {
    try { const r = await fetch(url, { method: "HEAD" }); if (r.ok) return true; } catch { /* fall through */ }
    try {
        const r = await fetch(url, { headers: { Range: "bytes=0-0" } });
        return r.ok;            // 200 (Range ignored) and 206 (honoured) both mean THE FILE IS THERE
    } catch { return false; }
};
