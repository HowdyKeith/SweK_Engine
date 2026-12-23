// WebGLEngine/tools/ship/bomberPage-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
// SABOTAGED 2026-12-23 (the page opens with the trained gunners): A1 still opening on the rule -> 6 red; A2 opening with the GPU Brain's gunners -> 5; A3 the trained gunners on the regular sight -> 5; A8 the opening worked out
//   and not used -> 5; A4 a link that names a sight losing the rule, A5 no fallback when the network's file is missing, A6 a link's own sight ignored -> 1 red each (the opening row); A7 the card saying the hand rule whoever
//   fires -> 1 red (the cards row). Six real links, one with the file missing, were also opened in Chromium by hand: each opened as the row says.
// SABOTAGED 2026-12-23 (three GPU Brain trainers against a hand trained for this bomber): U1 the number not reading the hand, U2 picking the hand not moving the number, U3 the hand moving every trainer pilot's number,
//   U4 the jets' too, U6 three against the battleship's hands -> 1 red each (its row); U5 the number set again between the two trained hands -> 2 red (and the green sight row). U6 first went 0 red: the row never went
//   straight from a trained hand to a battleship one; it does now.
// SABOTAGED 2026-12-23 (a hand trained for this bomber brings the green sight): Q1 the hand not moving the sight, Q2 leaving the trained hands keeping green, Q3 every change of hand setting the sight, Q4 green set again
//   between the two trained hands, Q5 the GPU Brain's trained hand left out, Q6 the battleship's hands counted too -> 1 red each (its row).
// SABOTAGED 2026-12-22 (two trainers for the GPU Brain): L1 left at three, L2 the pilot list not moving the number, L3 leaving that pilot keeping two, L4 every pilot change setting the number, L5 back from the jet with that
//   pilot setting three, L6 two for every GPU Brain pilot -> 1 red each (its row). L6 first went 0 red: the row never went straight from that pilot to another GPU Brain one; it does now.
// SABOTAGED 2026-12-22 (the jet opens on mixed): K1 left on head-on, K2 the class list not moving the attack, K3 the trainer moved to mixed too -> 1 red each (the class-switch row).
// SABOTAGED 2026-12-22 (jets start at two): V1 jets left at three -> 1 red (the class-switch row); V2 trainers not set back to three -> 1 red (the same); V3 the class's number forced on every fight -> 2 red (that row and the
//   fighter-class row).
// SABOTAGED 2026-12-22 (the GPU Brain's beam starters without the trim): Z1 the fix left out -> 2 red (its row, the different-pilot row); Z2 every GPU Brain trainer without the trim -> 4 red; Z3 every pilot's beam
//   starters without it -> 12 red. Each is also 1 red in tools/ship/bomberGpuBeam-selfcheck (its page row).
// SABOTAGED 2026-12-22 (trainers kept apart): X1 the page not keeping them apart -> 14 red (every trainer fight where two come near); X2 the brain window without the turn -> 1 red (its row); X3 jets kept apart too -> 0 red
//   here and 1 in tools/ship/bomberKeepApart-selfcheck (its page row): this gate's jets never come within 30 m of each other.
// SABOTAGED 2026-12-22 (the trainers' trim): W1 no trim -> 18 red (every trainer fight); W2 the trim on the first trainer only -> 15 red; W3 jets given the trainers' guide -> 1 red (the fighter-class row); W4 the hold box
//   ignored, run again because its rows moved to the fruit fly's beam seed 12 -> 3 red (HOLD FIRE IS WIRED, EVERY CONTROL, A CHANGE TO ANY CONTROL).
// SABOTAGED 2026-12-22 (the trainers' 240 s): T1 trainers left at 90 s, T2 trainers given the jets' 300 s, T3 jets given 240 s -> 1 red each (the fighter-class row, which reads each fight's length).
// SABOTAGED 2026-12-22 (middle gunners): M2 the box without the middle option -> 1 red (the middle row); M4 the page starting on middle gunners -> red (the page's own fight, the middle row and those that read the start).
//   M3 the HTML's `selected` moved to middle -> 0 red, and rightly: the page sets the box from BF.DEFAULT_GUNNERS as it starts, so the mark changes nothing a person sees. M4 is the change that would.
// SABOTAGED 2026-12-22 (the jet opens head-on): J6 the class list no longer moving the attack -> 1 red (the opens-head-on row).
// SABOTAGED 2026-12-22 (the jets' 300 s): J5 the jet fight left at 90 s -> first 0 red (seed 3's jet fight ends inside 90 s, so the length never showed); the page now reports each fight's length and the row checks it -> 1 red (the fighter-class row).
// SABOTAGED 2026-12-22 (the jets' line-up): J4 the page leaving the jets unwrapped -> 1 red (the fighter-class row).
// SABOTAGED 2026-12-22 (the jet mesh): J3 the jet fight drawn with the trainer mesh -> 1 red (the fighter-class row).
// SABOTAGED 2026-12-22 (the fighter-class choice): J1 the page building every fight as the trainer -> 1 red (the fighter-class row); J2 the pilot list left live for the jet -> 1 red (the fighter-class row).
// SABOTAGED 2026-12-08 (the hold-fire rows moved to beam seed 9 when the parts trigger became the default), on a backup copy of bomber.html and restored: H1 the page ignoring the hold box -> 3 red (HOLD FIRE IS WIRED, EVERY CONTROL, A CHANGE TO ANY CONTROL).
//
// Run: node tools/ship/bomberPage-selfcheck.mjs      (~33 s, the median of 33.5/31.4/33.4 alone on 2026-12-23: a real browser, software rendering, full fights of up to 300 s)
//
// THE PAGE-WIRING GATE for bomber.html. Everything the page WIRES TOGETHER -- brain/bomberFight.mjs (the scenario, the gunners, the tally: pinned on its own), brain/dogfightArena.mjs (the bomber, its seats, its hull, its engines, the friendly-fire rule: held on
// its own), physics/mechanics/bomber.mjs, render/flightViews.mjs (the cameras, nextWindow, seatRows), the two flight networks and their shipped files -- is gated on its own; this file proves the WIRING in a real browser: the page boots with no error and
// flies the fight it says, ONE WINDOW PER CRAFT stacked down the right (the bomber's first), a CLICK on the bomber's window goes plane -> pilot -> seat 1 ... seat 5 -> brain -> plane (a fighter's goes plane -> pilot -> gunner -> brain) without
// touching the others, the views are really different pictures (the WebGL pixels under each window are read back), a gun seat's window draws the sight for the target that gunner chose (the pipper and the lead pip, on a tick it is firing), the brain window has a
// row of bars per seat, the turrets the scene draws point where the seats point, an engine shot to nothing goes dark and the card and the log say so, the hit spheres are shown on request, and the options -- the attack, the seed, how many fighters, the
// gunners' skill, both pilots, hold fire -- are the fight that runs: every one is checked against brain/bomberFight.fight() run here, to the bit in every count. The bomber FLOWN BY THE NETWORKS we trained on the trainer (through froudeScale.scalePilot) holds its
// speed and height in the page. The exact state is read through window.__bomber (a hook the page exposes, whose step(n) is the gate's clock: no waiting on frames).
//
// SABOTAGE LOG -- FORTY-SIX, each applied to bomber.html in a scratch worktree, the gate run, the worktree restored; every one red by name (the number is how many rows went red):
//   BP1 a click does nothing 3 | BP2 the bomber's window skips the seats 2 | BP3 a click switches every window 2 | BP4 a window for the bomber only 1 | BP5 the views are not kept across a new fight 1
//   BP6 the seat is not kept across a new fight 1 | BP7 the window label never names the seat 1 | BP8 a seat's view is the pilot's camera 3 | BP9 a seat's view is always seat 1's 2
//   BP10 the sight's target is the bomber's nearest foe, not the gunner's 1 | BP11 no pipper in the sight 1 | BP12 no lead pip in the sight 1 | BP13 no FIRE in a seat's sight 2
//   BP14 no bore cross in the sight 2 | BP15 the brain window has no seat rows 2 | BP16 the seat rows never see the gunner's command 1 | BP17 the bomber's pilot is shown in the bomber's own metres 1
//   BP18 the turrets do not turn 1 | BP19 the turrets' yaw and pitch swapped 1 | BP20 a dead engine is not drawn dark 1 | BP21 a dead engine's disc keeps turning 1 | BP22 the hit spheres are never shown 1
//   BP23 the hit spheres are always shown 2 | BP24 an engine going out is not logged 1 | BP25 a hit on the bomber does not name the part 1 | BP26 the card shows every engine running 1
//   BP27 the hold-fire box is ignored 2 | BP28 the gunners' skill is ignored 2 | BP29 the number of fighters is ignored 2 | BP30 the bomber's pilot is ignored 1 | BP31 the fighters' pilot is ignored 5
//   BP32 the attack kind is ignored 2 | BP33 the seed is ignored 2 | BP34 the fallback pilot's label does not say why 1 | BP35 a refused later load takes the held pilot away 1 | BP36 a failed fetch is not said 1
//   BP37 a pilot that is not loaded is still offered 1 | BP38 the window boxes paint their own background 1 | BP39 the page's tick steps the arena twice 3
//   BP40 the big picture follows the bomber, not the overview 1 | BP41 the pause button does nothing 1 | BP42 the window stack is on the left 1 | BP43 a fighter's gunner view is the pilot's camera 1
//   BP44 a fighter's trigger held back is not shown 1 | BP45 the default fighters are the PD autopilot 1 | BP46 hold fire off by default 1
// NINE WENT 0 RED THE FIRST TIME AND WERE FIXED IN THE GATE, NOT EXCUSED: BP27-BP30, BP32 and BP33 (the hold-fire box, the gunners' skill, the number of fighters, the bomber's pilot, the attack and the seed ignored) because the gate always handed newFight() every option, so the defaults that READ THE PAGE'S CONTROLS were never taken -- the gate now sets the real controls, presses New fight and compares with the module's fight (a combination chosen so that every one of those settings changes the fight it gives), and fires a change event at each control; BP10 (the seat's sight drawn for the bomber's nearest foe instead of the gunner's target) and BP43 (a fighter's sight drawn with the pilot's camera) because a pip drawn anywhere on the picture counted the same -- the page now says where it drew the sight (sight(i)) and the gate recomputes it from the same fight run here, at a tick when the seat's target is NOT the bomber's nearest foe, to half a pixel; and BP44 (the HOLD text) because nothing read the words -- the page records what each window says (texts(i)) and a fighter that is holding fire has to say so. THE GATE ALSO FOUND ONE REAL PAGE BUG: the stack of six windows ran 2 px off the bottom of the page (the border is outside the box's height) -- fixed in the page.
// THE GUNNERS' HAND BOX (2026-11-29), sabotaged the same way: H1 the page never passes the network 3 | H2 the chosen hand ignored 3 | H3 the trained files never loaded 3 | H4 the trained labels without
//   the warning 2 | H5 the box not wired 1 | H6 the log line dropped 1 | H7 the boot default the fruit fly's hand weights 1. None went 0 red.
// THE HANDS TRAINED FOR THIS BOMBER (2026-11-30): H8 the bomber's files never loaded 3 | H9 a bomber label without where it was trained 1 | H10 the bomber's fruit fly on the battleship's file 1. None went 0 red.
// THE LEAD CARRIED ON AND 900 m AGAINST JETS (2026-12-23, Keith: "Turn on both"), on temporary copies of the page beside a control copy that stayed green: M1 the lead not carried on 11 | M2 against jets only 10 | M3 no longer
//   reach against jets 2 | M4 the longer reach against trainers too 21 | M5 800 m 2 | M6 the settings never reaching the fight 11 | M7 the seat's window without the lead 1 | M8 drawSight dropping it 1 | M9 every skill the
//   regular one 11 | M10 a name nobody knows quietly made regular 1. M10 went 0 RED THE FIRST TIME: no row asked the page for a skill that does not exist. The new row now does, and it must be refused by name.
"use strict";
import { runInEngineOrigin, webgpuSkipReason } from "./webgpuHarness.mjs";
import { createRequire } from "node:module";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as PB from "../../brain/peerBrain.mjs";
import * as PF from "../../brain/pilotFlightPolicy.mjs";
import * as MF from "../../brain/pilotFlightMlp.mjs";
import { GUIDE } from "../../brain/dogfightTask.mjs";
import * as KA from "../../brain/bomberKeepApart.mjs";
import * as TG from "./bomberTrainedGunners.mjs";
import * as HG from "./bomberJetHeadonGuns.mjs";
import * as BF from "../../brain/bomberFight.mjs";
import * as JL from "../../brain/bomberJetLineup.mjs";
import * as BM from "../../physics/mechanics/bomber.mjs";
import * as GS from "../../physics/mechanics/gunSeats.mjs";
import * as SC from "../../physics/mechanics/froudeScale.mjs";
import * as A from "../../brain/dogfightArena.mjs";
import * as V from "../../render/flightViews.mjs";
import * as G from "../../physics/mechanics/flightGuns.mjs";
import { weightsHash } from "../../brain/drivePolicy.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
/** The module's fight at the page's length for trainers (2026-12-22, Keith: "Make them 240 s"; the module's own default stays 90 s). */
const TRIM = Object.freeze({ ...GUIDE, alphaTrim: true });   // 2026-12-22 (Keith: "Put trim on the page"): the page's trainers fly their guide with the trim
let GPU = null;   // the GPU Brain trained to fight, set where the weights are read
const SIGHT = (g = "regular", jet = false) => ({ ...BF.GUNNERS[g], fullLead: true, ...(jet ? { maxRange: 900 } : {}) });   // 2026-12-23 (Keith: "Turn on both"): the page's gunners carry the lead on, and see jets out to 900 m
const pageBuild = (seed, kind, o = {}) => { const b = BF.build(seed, kind, { seconds: 240, ...o, gunners: SIGHT(o.gunners) }); b.arena.crafts.slice(1).forEach((c, i) => { c.guide = o.pilot === GPU && b.scenario.fighters[i].kind === "beam" ? GUIDE : TRIM; }); KA.wrapTrainers(b.arena); return b; };   // 2026-12-22 (Keith: "Put it on the page"): and turn away from a near team-mate; ("Put it on for GPU"): the GPU Brain's beam starters fly without the trim
const pageFight = (seed, kind, o = {}) => BF.tally(A.runArena(pageBuild(seed, kind, o).arena));
let fails = 0;
function ok(name, cond, detail) { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); if (!cond) fails++; }
function report(name, detail) { console.log(`  ----  ${name}   ${detail}`); }

console.log("bomberPage-selfcheck -- bomber.html really wires the gated modules together\n");

const skip = webgpuSkipReason(createRequire(import.meta.url));
if (skip) { console.log(`  SKIP  ${skip}`); report("*** NOT A PASS. ***", ""); fails++; }
else {
    const run = await runInEngineOrigin({
        engineRoot: ENG, timeoutMs: 400000,
        script: `async () => {
            globalThis.__swekStep = "booting bomber.html in an iframe";
            const f = document.createElement("iframe");
            f.style.width = "1100px"; f.style.height = "760px";
            f.src = "/bomber.html";
            document.body.appendChild(f);
            await new Promise((res) => { f.onload = res; });
            const win = f.contentWindow, doc = win.document, wait = (ms) => new Promise((res) => setTimeout(res, ms));
            const t0 = performance.now();
            while (performance.now() - t0 < 40000 && !win.__bomber) { globalThis.__swekStep = "waiting for window.__bomber"; await wait(200); }
            if (!win.__bomber) return { booted: false, reason: "window.__bomber never appeared" };
            const B = win.__bomber; await B.ready; B.hold(true);
            const out = { booted: true }, views = () => B.windows().map((w) => (w.view === "gunner" ? "gunner" + w.seat : w.view)), cards = () => [...doc.querySelectorAll(".card")].map((c) => c.textContent);
            const sel = (id) => doc.getElementById(id);
            const set = (id, v) => { const e = sel(id); if (e.type === "checkbox") e.checked = v; else e.value = String(v); };
            const fightOf = (o) => { B.newFight(o); B.step(7200); return { tally: B.tally(), state: B.state() }; };

            // ---- the page's OWN default fight, before anything touches it ----
            out.boot = { gunnerChoices: [...sel("gunners").options].map((q) => q.value), windows: B.windows(), choices: B.roster.choices, labels: B.roster.labels, state: B.state(), cards: cards(), stat: sel("stat").textContent, note: sel("note").textContent,
                selects: ["kind", "seed", "nfight", "gunners", "pilotF", "pilotB"].map((id) => sel(id).value), hold: sel("hold").checked, spheres: sel("spheres").checked, spheresShown: B.spheresShown() };
            B.step(60); out.s60 = B.state(); out.feat60 = [B.brainRows(0)[0].values, B.brainRows(1)[0].values, B.brainRows(1)[2].values];
            B.step(652); out.turnTick = B.state().tick; out.featTurn = B.brainRows(1)[0].values;
            B.step(7200); out.end = B.state(); out.endTally = B.tally(); out.endStat = sel("stat").textContent; out.endLog = out.end.log; out.endCards = cards();
            B.step(5); out.afterDone = B.state().tick;
            // 2026-12-23: what a link opens on, then the rule by the box's own change: the rows after this one fly it unless they name a hand
            out.opening = Object.fromEntries([["", ""], ["rule", "hand=rule"], ["mlp", "hand=mlpbomber"], ["ship", "hand=fly"], ["ace", "gunners=ace"], ["both", "hand=flybomber&gunners=regular"], ["junk", "hand=nobody&gunners=none"]].map(([k, q]) => [k || "plain", Object.values(B.opening(q)).join(" ")])); out.opening.missing = Object.values(B.opening("", ["rule", "mlpbomber"])).join(" ");
            sel("hand").value = "rule"; sel("hand").dispatchEvent(new Event("change")); out.leave = [B.state().hand.id, sel("gunners").value, sel("nfight").value, /gunners \\(hand rule\\)/.test(cards()[0])].join(" ");

            // ---- the options are the fight that runs: each kind of attack, PD fighters, regular gunners, seed 2 ----
            out.kinds = {};
            for (const kind of ["stern", "beam", "head-on", "mixed"]) { globalThis.__swekStep = "full fight: " + kind; out.kinds[kind] = fightOf({ kind, seed: 2, fighters: 3, gunners: "regular", f: "pd", b: "pd", hold: true }).tally; }
            out.opts = {};
            globalThis.__swekStep = "full fights: the options";
            out.opts.five = (() => { const r = fightOf({ kind: "mixed", seed: 3, fighters: 5, gunners: "regular", f: "pd", b: "pd", hold: true }); return { tally: r.tally, windows: B.windows().length, cards: cards().length, rects: B.windows().map((w) => w.rect) }; })();
            out.opts.perfect = fightOf({ kind: "beam", seed: 3, fighters: 3, gunners: "perfect", f: "pd", b: "pd", hold: true });
            out.opts.green = fightOf({ kind: "beam", seed: 3, fighters: 3, gunners: "green", f: "pd", b: "pd", hold: true });
            out.opts.middle = fightOf({ kind: "stern", seed: 15, fighters: 3, gunners: "middle", f: "pd", b: "pd", hold: true });
            out.opts.jetSwitch = (() => { B.newFight({ kind: "beam", seed: 3, fighters: 3, gunners: "regular", f: "pd", b: "pd", hold: true, fc: "trainer" }); const f = sel("fclass"); f.value = "jet"; f.dispatchEvent(new Event("change")); const now = () => ({ kind: B.state().scenario.kind, fc: B.state().fighterClass, fighters: B.state().crafts.length - 1, box: sel("nfight").value }), onJet = now();
                B.step(9000); out.opts.jetTwo = B.tally(); const nf = sel("nfight"); nf.value = "4"; nf.dispatchEvent(new Event("change")); const four = now();
                const k = sel("kind"); k.value = "beam"; k.dispatchEvent(new Event("change")); const after = now(); f.value = "trainer"; f.dispatchEvent(new Event("change")); return { onJet, four, after, back: now() }; })();   // 2026-12-22: picking the jet opens on the mixed attack, with two jets
            out.opts.gpuSwitch = (() => { B.newFight({ kind: "beam", seed: 15, fighters: 3, gunners: "regular", f: "dogfight", b: "pd", hold: true, fc: "trainer" }); const pick = (id, v) => { const e = sel(id); e.value = v; e.dispatchEvent(new Event("change")); const s = B.state(); return [s.fighterClass === "jet" ? "-" : s.pilots.f.id, s.fighterClass, s.scenario.kind, s.crafts.length - 1, sel("nfight").value].join(" "); };
                const on = pick("pilotF", "gpuDogfight"); B.step(7200); out.opts.gpuTwo = B.tally(); return { on, four: pick("nfight", 4), kind: pick("kind", "stern"), fly: pick("pilotF", "dogfight"), five: pick("nfight", 5), pd: pick("pilotF", "pd"), flyGpu: pick("pilotF", "gpuFlight"), again: pick("pilotF", "gpuDogfight"), gpuFly: pick("pilotF", "gpuFlight"), third: pick("pilotF", "gpuDogfight"), jet: pick("fclass", "jet"), jets: pick("nfight", 5), back: pick("fclass", "trainer") }; })();   // 2026-12-22: the GPU Brain trained to fight starts with two trainers
            out.opts.handSwitch = (() => { B.newFight({ kind: "beam", seed: 15, fighters: 3, gunners: "regular", f: "dogfight", b: "pd", hold: true, fc: "trainer", hand: "rule" }); const pick = (id, v) => { const e = sel(id); e.value = v; e.dispatchEvent(new Event("change")); const s = B.state(); return [s.hand.id, sel("gunners").value, s.gunners.delay, s.scenario.kind, s.crafts.length - 1].join(" "); };
                const on = pick("hand", "flybomber"); B.step(7200); out.opts.handGreen = B.tally(); return { on, other: pick("hand", "mlpbomber"), ace: pick("gunners", "ace"), kind: pick("kind", "stern"), between: pick("hand", "flybomber"), off: pick("hand", "rule"), middle: pick("gunners", "middle"), weights: pick("hand", "mlphand"), ship: pick("hand", "fly"), again: pick("hand", "mlpbomber"), toShip: pick("hand", "mlp"), rule: pick("hand", "rule") }; })();   // 2026-12-23: a gunners' hand trained for this bomber brings the green sight; back to the rule, for the rows after
            out.opts.brainHand = (() => { B.newFight({ kind: "mixed", seed: 15, fighters: 3, gunners: "regular", f: "dogfight", b: "pd", hold: true, fc: "trainer", hand: "rule" }); const pick = (id, v) => { const e = sel(id); e.value = v; e.dispatchEvent(new Event("change")); const s = B.state(); return [s.fighterClass === "jet" ? "-" : s.pilots.f.id, s.hand.id, sel("gunners").value, s.crafts.length - 1, sel("nfight").value].join(" "); };
                const brain = pick("pilotF", "gpuDogfight"), hand = pick("hand", "flybomber"); B.step(7200); out.opts.brainThree = B.tally(); return { brain, hand, five: pick("nfight", 5), between: pick("hand", "mlpbomber"), rule: pick("hand", "rule"), ship: pick("hand", "fly"), again: pick("hand", "mlpbomber"), toShip: pick("hand", "mlp"), third: pick("hand", "mlpbomber"), fly: pick("pilotF", "dogfight"), four: pick("nfight", 4), flyRule: pick("hand", "rule"), flyHand: pick("hand", "flybomber"), back: pick("pilotF", "gpuDogfight"),
                    jet: pick("fclass", "jet"), jets: pick("nfight", 4), jetRule: pick("hand", "rule"), jetHand: pick("hand", "flybomber"), trainer: pick("fclass", "trainer"), end: pick("hand", "rule") }; })();   // 2026-12-23: three GPU Brain trainers against a hand trained for this bomber, two otherwise
            out.opts.jetGuns = (() => { B.newFight({ kind: "head-on", seed: 15, fighters: 2, gunners: "green", f: "pd", b: "pd", hold: true, fc: "jet", hand: "flybomber" }); const gunners = B.state().gunners; let seat = -1;   // at tick 433 a seat fires at a jet with the lead in its window; every step redraws the page, so it goes there in one
                const led = (i) => { B.setView(0, "gunner", i); const g = B.sight(0); return !!(g && g.lead && g.lead[0] >= 0 && g.lead[0] <= g.W && g.lead[1] >= 0 && g.lead[1] <= g.H); };
                B.step(428); for (let t = 0; t < 30 && seat < 0; t++) { B.step(1); seat = B.state().crafts[0].seats.findIndex((q, i) => q.last && q.last.fire && q.last.target != null && led(i)); }
                B.setView(0, "gunner", Math.max(0, seat)); const sight = B.sight(0), texts = B.texts(0), at = B.state().t, tick = B.state().tick; B.setView(0, "plane"); B.step(9000); const tally = B.tally(); let refused = null; try { B.newFight({ gunners: "nobody" }); } catch (e) { refused = e.message; } B.newFight({ kind: "beam", seed: 1, fighters: 3, gunners: "regular", f: "pd", b: "pd", hold: true, fc: "trainer", hand: "rule" }); return { gunners, seat, sight, texts, at, tick, tally, refused, trainer: B.state().gunners }; })();   // 2026-12-23: the lead carried on, and 900 m against jets
            out.opts.jet = (() => { B.newFight({ kind: "head-on", seed: 3, fighters: 3, gunners: "regular", f: "pd", b: "pd", hold: true, fc: "jet" }); B.step(9000); const r = { tally: B.tally(), state: B.state() }; return { tally: r.tally, fc: r.state.fighterClass, seconds: r.state.seconds, pilotF: r.state.pilots.f.label, disabled: sel("pilotF").disabled, jetMeshes: B.models.meshes().map((m) => !!m.userData.jet) }; })();   // 2026-12-22: the fighter-class choice
            // 2026-12-23: the same fight from the modules, in this browser (Chrome's and Node's last digits part in a jet fight, and this one, with the lead carried on, ends one tick apart: 5626 here, 5625 in Node)
            out.opts.jetRef = await (async () => { const [BF, JL, A] = await Promise.all(["/brain/bomberFight.mjs", "/brain/bomberJetLineup.mjs", "/brain/dogfightArena.mjs"].map((u) => import(u)));
                const b = BF.build(3, "head-on", { fighterClass: "jet", gunners: { ...BF.GUNNERS.regular, fullLead: true, maxRange: 900 }, seconds: 300 }); JL.wrapPage(b.arena, b.scenario.fighters.map((q) => q.kind)); A.runArena(b.arena); return BF.tally(b.arena); })();
            out.opts.jetBack = (() => { const r = fightOf({ kind: "head-on", seed: 3, fighters: 3, gunners: "regular", f: "pd", b: "pd", hold: true, fc: "trainer" }); return { tally: r.tally, fc: r.state.fighterClass, seconds: r.state.seconds, disabled: sel("pilotF").disabled, pilotF: sel("pilotF").value, jetMeshes: B.models.meshes().map((m) => !!m.userData.jet) }; })();
            out.opts.holdOn = fightOf({ kind: "stern", seed: 2, fighters: 3, gunners: "green", f: "gpuDogfight", b: "pd", hold: true }).tally;   // 2026-12-22: the GPU Brain, stern seed 2 (was its beam seed 2, before it lost the trim there; the fruit fly, seed 12; and before the trim the autopilot, seed 9) -- trainers that keep apart seldom put a team-mate in the line
            out.opts.holdOff = fightOf({ kind: "stern", seed: 2, fighters: 3, gunners: "green", f: "gpuDogfight", b: "pd", hold: false });
            out.opts.holdOffChecked = [sel("hold").checked, B.state().crafts.slice(1).map((c) => c.friendlyHits)];
            out.opts.gpuFighters = fightOf({ kind: "beam", seed: 1, fighters: 3, gunners: "regular", f: "gpuDogfight", b: "pd", hold: true }).tally;
            out.opts.gpuMixed = fightOf({ kind: "mixed", seed: 8, fighters: 3, gunners: "regular", f: "gpuDogfight", b: "pd", hold: true }).tally;
            out.opts.flyFighters = fightOf({ kind: "beam", seed: 1, fighters: 3, gunners: "regular", f: "dogfight", b: "pd", hold: true }).tally;
            // 2026-11-29 (backlog bomber-gunner-network): the gunners' hand -- the box, the rule, the hand weights, the battleship's trained weights, the change event, the log line
            globalThis.__swekStep = "the gunners' hand";
            const handFight = (hand) => { B.newFight({ kind: "beam", seed: 3, fighters: 3, gunners: "regular", f: "pd", b: "pd", hold: true, hand }); const log0 = B.state().log[0]; B.step(7200); return { tally: B.tally(), hand: B.state().hand, log0 }; };
            out.hands = { choices: B.hands.choices, rule: handFight("rule"), flyhand: handFight("flyhand"), mlphand: handFight("mlphand"), fly: handFight("fly"), mlp: handFight("mlp"), flybomber: handFight("flybomber"), mlpbomber: handFight("mlpbomber") };
            B.newFight({ kind: "beam", seed: 3, fighters: 3, gunners: "regular", f: "pd", b: "pd", hold: true, hand: "rule" });
            sel("hand").value = "mlp"; sel("hand").dispatchEvent(new Event("change")); out.hands.changed = B.state().hand;
            sel("hand").value = "rule"; sel("hand").dispatchEvent(new Event("change"));   // back to the rule: the rows after this one read the boxes as they stand

            // ---- the windows: the layout, the click, the other windows, the views kept across a new fight ----
            B.newFight({ kind: "beam", seed: 1, fighters: 3, gunners: "regular", f: "dogfight", b: "pd", hold: true });
            out.layout = B.windows().map((w) => w.rect); out.windowBg = B.windows().map((w) => w.bg);
            out.seq = [views()]; for (let k = 0; k < 9; k++) { B.clickWindow(0); out.seq.push(views()); }
            out.seqLabels = []; B.setView(0, "plane"); for (let k = 0; k < 8; k++) { out.seqLabels.push(B.windows()[0].label); B.clickWindow(0); }
            B.setView(0, "plane"); out.fighterSeq = [views()]; for (let k = 0; k < 5; k++) { B.clickWindow(1); out.fighterSeq.push(views()); }
            B.setView(1, "plane"); B.setView(0, "gunner", 3); B.setView(2, "brain"); B.newFight({ kind: "beam", seed: 4, fighters: 3, gunners: "regular", f: "dogfight", b: "pd", hold: true }); out.kept = [B.windows().map((w) => [w.view, w.seat])];
            B.newFight({ kind: "beam", seed: 4, fighters: 2, gunners: "regular", f: "dogfight", b: "pd", hold: true }); out.keptTwo = [B.windows().map((w) => [w.view, w.seat])];
            B.setView(0, "plane"); B.setView(1, "plane"); B.setView(2, "plane");

            // ---- the pictures: the pixels under each window, in each view, mid-fight in a beam attack ----
            B.newFight({ kind: "beam", seed: 1, fighters: 3, gunners: "regular", f: "dogfight", b: "pd", hold: true }); B.step(470);
            // a seat that is firing at a target right now: its window should draw the sight
            let firing = null; for (let t = 0; t < 320 && firing === null && !B.state().done; t++) { B.step(1); const c0 = B.state().crafts[0], s = c0.seats.findIndex((q) => q.last && q.last.fire && q.last.target != null && q.last.target !== c0.last.foe); if (s >= 0) firing = s; }   // a seat firing at a target that is NOT the bomber's nearest foe
            out.firingSeat = firing; out.firingTick = B.state().tick;
            out.pix = {};
            const take = (name, i, v, seat) => { B.setView(i, v, seat); out.pix[name] = { gl: B.pixels(i), ink: B.ink(i), bars: B.inkColor(i, [89, 209, 255]) + B.inkColor(i, [246, 166, 35]), pipper: B.inkColor(i, [90, 214, 255]), lead: B.inkColor(i, [246, 166, 35]), cross: B.inkColor(i, [127, 224, 160]), fire: B.inkColor(i, [255, 107, 107]), sight: B.sight(i), texts: B.texts(i), rect: B.windows()[i].rect }; };
            take("plane", 0, "plane"); take("pilot", 0, "pilot");
            if (firing !== null) take("seat", 0, "gunner", firing);
            take("seatOther", 0, "gunner", firing === 4 ? 0 : 4);
            take("brain", 0, "brain"); take("fightGunner", 1, "gunner"); take("fightBrain", 1, "brain");
            out.brainRowsBomber = B.brainRows(0); out.brainRowsFighter = B.brainRows(1);
            B.setView(0, "plane"); B.setView(1, "plane");
            // the turrets the scene draws: each barrel's quaternion, with the seats' state, now
            out.turrets = B.state().crafts[0].seats.map((s, k) => ({ yaw: s.yaw, pitch: s.pitch, q: B.turretAim(k) }));

            // ---- the CONTROLS: every knob set on the page and the New fight button pressed is the fight that runs ----
            B.newFight({ kind: "beam", seed: 1, fighters: 3, gunners: "regular", f: "dogfight", b: "pd", hold: true });
            set("kind", "stern"); set("seed", 3); set("nfight", 2); set("gunners", "green"); set("pilotF", "gpuDogfight"); set("pilotB", "flight"); set("hold", false); sel("newBtn").click(); B.step(7200);
            out.ui = { tally: B.tally(), state: B.state(), sel: ["kind", "seed", "nfight", "gunners", "pilotF", "pilotB"].map((id) => sel(id).value), hold: sel("hold").checked };
            B.newFight({ kind: "beam", seed: 1, fighters: 3, gunners: "regular", f: "dogfight", b: "pd", hold: true }); B.step(10);
            out.change = {}; for (const [id, v] of [["gunners", "green"], ["kind", "stern"], ["seed", 7], ["nfight", 2], ["hold", false], ["pilotF", "pd"], ["pilotB", "hand"]]) { set(id, v); sel(id).dispatchEvent(new win.Event("change", { bubbles: true })); const st2 = B.state(); out.change[id] = { tick: st2.tick, crafts: st2.crafts.length, kind: st2.scenario.kind, seed: st2.scenario.seed, gunners: st2.gunners, pf: st2.pilots.f.id, pb: st2.pilots.b.id, hold: st2.crafts[1].holdFire }; }

            // ---- a fighter holding fire says so in its sight ----
            B.newFight({ kind: "stern", seed: 2, fighters: 3, gunners: "green", f: "gpuDogfight", b: "pd", hold: true }); B.step(600);   // 2026-12-22: keeping apart, the GPU Brain's stern seed 2 first holds at tick 625
            let heldAt = null; for (let t = 0; t < 400 && heldAt === null; t++) { B.step(1); const k = B.state().crafts.findIndex((c, i) => i > 0 && c.last && c.last.held); if (k > 0) heldAt = k; }
            out.held = { craft: heldAt, tick: B.state().tick };
            if (heldAt !== null) { B.setView(heldAt, "gunner"); out.held.texts = B.texts(heldAt); B.newFight({ kind: "stern", seed: 2, fighters: 3, gunners: "green", f: "gpuDogfight", b: "pd", hold: true }); B.setView(heldAt, "gunner"); B.step(1); out.held.textsEarly = B.texts(heldAt); }

            // ---- the engines and the hit spheres: shoot an engine to nothing ----
            B.newFight({ kind: "beam", seed: 1, fighters: 3, gunners: "perfect", f: "pd", b: "pd", hold: true }); B.step(30);
            out.engBefore = { shown: B.engineShown(), running: B.state().crafts[0].enginesRunning, card: cards()[0] };
            B.shoot("engine 2 (inner left)", 12); B.step(8); const st = B.state();
            out.engAfter = { shown: B.engineShown(), running: st.crafts[0].enginesRunning, card: cards()[0], log: st.log, taken: st.crafts[0].taken };
            sel("spheres").checked = true; B.step(1); out.spheresOn = B.spheresShown(); sel("spheres").checked = false; B.step(1); out.spheresOff = B.spheresShown();

            // ---- the bomber flown by the networks we trained on the trainer ----
            out.flown = {};
            for (const id of ["pd", "flight", "gpuFlight", "hand"]) {
                globalThis.__swekStep = "the bomber flown by " + id;
                B.newFight({ kind: "stern", seed: 1, fighters: 1, gunners: "green", f: "pd", b: id, hold: true }); const s0 = B.state(); let minAlt = 1e9, maxAlt = -1e9, minV = 1e9, maxV = -1e9;
                for (let k = 0; k < 20; k++) { B.step(30); const c = B.state().crafts[0], v = Math.hypot(...c.vel); minAlt = Math.min(minAlt, c.pos[2]); maxAlt = Math.max(maxAlt, c.pos[2]); minV = Math.min(minV, v); maxV = Math.max(maxV, v); }
                out.flown[id] = { minAlt, maxAlt, minV, maxV, label: B.roster.labels[1], status: B.state().crafts[0].status, tick: B.state().tick };
            }

            // ---- a pilot file that will not load: said, and the pilot the page holds is kept ----
            out.fail = {};
            out.fail.missing = await B.roster.loadChoice("dogfight", "/brain/pilotDogfightWeightsNope.json"); out.fail.missingErr = B.roster.error("dogfight"); out.fail.stillLoaded = B.roster.loaded("dogfight");
            out.fail.wrong = await B.roster.loadChoice("dogfight", "/brain/pilotFlightMlpWeightsDefault.json"); out.fail.wrongErr = B.roster.error("dogfight"); out.fail.stillLoaded2 = B.roster.loaded("dogfight");
            out.fail.good = await B.roster.loadChoice("dogfight"); out.fail.goodErr = B.roster.error("dogfight");
            B.roster.forget("gpuDogfight"); out.fail.choices = B.roster.choices;
            B.newFight({ kind: "beam", seed: 1, fighters: 3, gunners: "regular", f: "gpuDogfight", b: "pd", hold: true }); out.fail.fallback = B.roster.labels[0]; out.fail.fallbackId = B.state().pilots.f.id;

            // ---- the big picture keeps every craft in frame ----
            B.newFight({ kind: "stern", seed: 2, fighters: 3, gunners: "regular", f: "pd", b: "pd", hold: true }); B.step(300); sel("camMode").value = "overview"; B.settleCamera(); out.mainNdc = B.mainView();
            B.step(300); B.settleCamera(); out.mainNdc2 = B.mainView();

            // ---- pause ----
            const pb = doc.getElementById("pauseBtn"); out.pause = [B.paused, pb.textContent]; pb.click(); out.pause.push(B.paused, pb.textContent); pb.click(); out.pause.push(B.paused, pb.textContent);
            return out;
        }`,
    });

    ok("the harness booted bomber.html and found window.__bomber", run.ok && run.result && run.result.booted, run.ok ? (run.result ? "" : "no result") : String(run.reason || JSON.stringify(run)).slice(0, 300));
    if (run.pageErrors && run.pageErrors.length) report("page console errors", run.pageErrors.slice(0, 5).join(" | ").slice(0, 400));
    // the run asks for one file that is not there ON PURPOSE (the pilot file's failure path): the browser logs that as one 404, and nothing else may be logged
    const errs404 = (run.pageErrors || []).filter((e) => /\b404\b/.test(e)), other = (run.pageErrors || []).filter((e) => !/\b404\b/.test(e));
    ok("!! no page errors were logged during the whole run -- except the ONE 404 the gate asks for on purpose (the pilot file that is not there); a second missing file would be a second 404", other.length === 0 && errs404.length <= 1, `${other.length} other, ${errs404.length} x 404 ${other.slice(0, 2).join(" | ").slice(0, 200)}`);

    if (run.ok && run.result && run.result.booted) {
        const r = run.result;
        const weightsOf = (f) => Float32Array.from(JSON.parse(fs.readFileSync(path.join(ENG, "brain", f), "utf8")).weights);
        const FLY = PF.pilotFor(weightsOf("pilotDogfightWeightsDefault.json")); GPU = MF.pilotFor(weightsOf("pilotDogfightMlpWeightsDefault.json"));
        const dogBlob = JSON.parse(fs.readFileSync(path.join(ENG, "brain", "pilotDogfightWeightsDefault.json"), "utf8")), dogImp = PB.importBrain(PB.describePolicy("pilotFlightPolicy", PF), dogBlob);
        // the page's tally against bomberFight.fight()'s, to the bit in every count it reports
        const same = (a, b) => ["winner", "over", "ticks", "killed", "grounded", "hitsOnBomber", "friendlyHits"].every((k) => Object.is(a[k], b[k])) && a.bomber.hpLeft === b.bomber.hpLeft && a.bomber.seatRounds === b.bomber.seatRounds && a.bomber.hitsDealt === b.bomber.hitsDealt && a.bomber.enginesRunning === b.bomber.enginesRunning && a.bomber.status === b.bomber.status
            && a.fighters.length === b.fighters.length && a.fighters.every((f, i) => f.status === b.fighters[i].status && f.hpLeft === b.fighters[i].hpLeft && f.fired === b.fighters[i].fired && f.hitsDealt === b.fighters[i].hitsDealt && f.friendlyHits === b.fighters[i].friendlyHits && f.held === b.fighters[i].held);
        // a jet fight of three minutes: Chrome's and Node's arithmetic part in the last digits by tick 100 and are centimetres apart by the end (measured 2026-12-22 on the module's own code in both, sixteen fights: at most one
        // tick apart, every end the same), so this one is held to the same end within two ticks, not to the bit
        const alike = (a, b) => ["winner", "over", "killed", "grounded", "hitsOnBomber"].every((k) => Object.is(a[k], b[k])) && Math.abs(a.ticks - b.ticks) <= 2 && a.bomber.status === b.bomber.status;
        const line = (t) => `${t.winner}, ${t.ticks} ticks, ${t.killed} shot down, ${t.hitsOnBomber} hits on the bomber`;

        // ---- 1 the boot ----
        const b = r.boot;
        // 2026-11-29 (backlog bomber-gunner-network): the gunners' hand is the fight that runs
        {
            const H = r.hands, SG = await import("../../brain/seatGunnerPolicy.mjs"), MG = await import("../../brain/seatGunnerMlp.mjs");
            const trained = (file, policy, mod) => PB.importBrain(PB.describePolicy(policy, mod), JSON.parse(fs.readFileSync(path.join(ENG, "brain", file), "utf8")));
            const flyW = trained("seatGunnerWeightsDefault.json", "seatGunnerPolicy", SG), mlpW = trained("seatGunnerMlpWeightsDefault.json", "seatGunnerMlp", MG), flyB = trained("bomberSeatGunnerWeights.json", "seatGunnerPolicy", SG), mlpB = trained("bomberSeatGunnerMlpWeights.json", "seatGunnerMlp", MG);
            const rule = pageFight(3, "beam"), flyT = pageFight(3, "beam", { network: { module: SG, weights: flyW.weights } }), mlpT = pageFight(3, "beam", { network: { module: MG, weights: mlpW.weights } });
            ok("!! THE GUNNERS' HAND BOX offers the rule, both networks on hand weights, both on the battleship's trained weights and both TRAINED FOR THIS BOMBER (2026-11-30) -- all seven loaded, the fruit fly's trained for this bomber by default (2026-12-23; the rule before) -- and says which were trained where",
                JSON.stringify(H.choices.map((c) => c.id)) === JSON.stringify(["rule", "flyhand", "mlphand", "fly", "mlp", "flybomber", "mlpbomber"]) && H.choices.filter((c) => /bomber$/.test(c.id)).every((c) => /trained for this bomber \(behind the green sight\)/.test(c.label)) && H.choices.every((c) => !c.disabled) && b.state.hand.id === "flybomber" && b.state.hand.net === true
                && H.choices.filter((c) => c.id === "fly" || c.id === "mlp").every((c) => /trained in the battleship \(not for this bomber\)/.test(c.label)), JSON.stringify(H.choices.map((c) => [c.id, c.disabled])));
            ok("!! THE HAND WEIGHTS ARE THE RULE ON THE PAGE TOO: the fruit fly's and the GPU Brain's hand weights fly the page's rule fight, which is the module's", same(H.rule.tally, rule) && same(H.flyhand.tally, rule) && same(H.mlphand.tally, rule) && H.flyhand.hand.net === true && H.rule.hand.net === false);
            ok("!! A TRAINED HAND IS THE FIGHT THAT RUNS: the page with the battleship's trained fruit fly, and with its trained GPU Brain, flies the module's fight with those weights (from the same files), not the rule's",
                flyW.ok && mlpW.ok && same(H.fly.tally, flyT) && same(H.mlp.tally, mlpT) && !same(mlpT, rule) && H.mlp.hand.id === "mlp", `rule ${rule.bomber.seatRounds} rounds, fly ${flyT.bomber.seatRounds}, mlp ${mlpT.bomber.seatRounds}`);
            const flyBT = pageFight(3, "beam", { network: { module: SG, weights: flyB.weights } }), mlpBT = pageFight(3, "beam", { network: { module: MG, weights: mlpB.weights } });
            ok("!! A HAND TRAINED FOR THIS BOMBER IS THE FIGHT THAT RUNS: the page with each of the bomber's own trained files flies the module's fight with those weights, not the rule's (2026-11-30)",
                flyB.ok && mlpB.ok && same(H.flybomber.tally, flyBT) && same(H.mlpbomber.tally, mlpBT) && !same(flyBT, rule) && H.flybomber.hand.id === "flybomber", `rule ${rule.bomber.seatRounds} rounds, fly ${flyBT.bomber.seatRounds}, mlp ${mlpBT.bomber.seatRounds}`);
            ok("the box is wired (a change starts a new fight with that hand), and the log's first line names the hand", H.changed.id === "mlp" && H.changed.net === true && /the gunners' hand: GPU brain, trained in the battleship/.test(H.mlp.log0) && /the gunners' hand: the hand gunner's rule/.test(H.rule.log0));
        }
        ok("!! THE PAGE'S OWN FIGHT (before the gate touches it) is a beam attack, seed 1, three fighters, green gunners (with the fruit fly's hand trained for this bomber: the row on the hand box), the fruit fly TRAINED TO FIGHT as the fighters (named, with the hash of its file's weights and its held-out score) and the PD autopilot flying the bomber, hold fire ON, hit spheres OFF, at tick 0 with everyone flying",
            b.selects.join() === "beam,1,3,green,dogfight,pd" && b.hold === true && b.spheres === false && b.spheresShown.length === 17 && b.spheresShown.every((v) => v === false) && /trained to FIGHT/i.test(b.labels[0]) && b.labels[0].includes(weightsHash(dogImp.weights)) && /held-out 0\.6715/.test(b.labels[0]) && /PD autopilot/.test(b.labels[1]) && b.state.tick === 0 && b.state.crafts.every((c) => c.status === "airborne") && b.state.crafts.length === 4, `${b.labels[0]} | ${b.labels[1]}`);
        ok("!! the roster offers all seven pilots for the fighters, every one enabled (the PD autopilot; the fruit fly on hand weights, trained to fly, trained to fight; the GPU Brain's network on the same three)", b.choices.map((c) => c.id).join() === "pd,hand,flight,dogfight,gpuHand,gpuFlight,gpuDogfight" && b.choices.every((c) => !c.disabled));
        ok("!! FOUR WINDOWS, one per craft, the BOMBER'S FIRST, each showing the plane from outside to start with, each labelled with its number, its name and the view", b.windows.length === 4 && b.windows.every((w, i) => w.craft === i && w.view === "plane" && w.label.startsWith(`${i + 1}. ${i ? "fighter " + i : "bomber"} --`) && /\(from outside/.test(w.label) && /click to switch/.test(w.label)), b.windows.map((w) => w.label).join(" | ").slice(0, 220));
        ok("the board has a card for each craft: the bomber's names its pilot and says it is flying, with its hit points, its four engines, who works the guns (2026-12-23: it said the hand rule whoever did) and the gunners' rounds by seat; each fighter's names its pilot, its hits and rounds; and the stat line and the note name the fight",
            b.cards.length === 4 && /^bomber/.test(b.cards[0]) && /PD autopilot/.test(b.cards[0]) && /flying/.test(b.cards[0]) && /hit points 60\/60/.test(b.cards[0]) && /engines ● ● ● ● 4 of 4/.test(b.cards[0]) && /gunners \(fruit fly, trained for this bomber\): 0/.test(b.cards[0]) && b.cards.slice(1).every((t, i) => t.startsWith(`fighter ${i + 1}`) && t.includes(b.labels[0]) && /hit points 20\/20/.test(t) && /rounds 300 left/.test(t)) && /beam 1/.test(b.stat) && /0 of 3 fighters down/.test(b.stat) && /click a window/.test(b.note), `${b.stat}`);

        // the brain window's numbers are the pilots' own: the bomber's features are those of THE TRAINER'S WORLD it is shown (scaled down by similarity), the fighter's those of its own state, and the fighter's outputs are its network's, at tick 60
        const OPEN = { pilot: FLY, gunners: "green", network: TG.HANDS.flynet }, ref = pageBuild(1, "beam", OPEN).arena;   // 2026-12-23: the opening fight, the head-on guns round's FLY3FIX
         for (let i = 0; i < 60; i++) A.stepArena(ref);
        const bC = ref.crafts[0], fC = ref.crafts[1], wantB = PF.features(SC.scaleState(bC.state, 2), SC.scaleTarget(bC.last.target, 2)), wantF = PF.features(fC.state, KA.askedOf(fC, ref.crafts.slice(1), fC.last.target)), wantOut = (() => { const c = PF.forward(weightsOf("pilotDogfightWeightsDefault.json"), wantF); return [c.pitch, c.roll, c.yaw, c.throttle * 2 - 1]; })();
        for (let i = 60; i < 712; i++) A.stepArena(ref); const turnAt = KA.askedOf(fC, ref.crafts.slice(1), fC.last.target), wantTurn = PF.features(fC.state, turnAt), plainTurn = PF.features(fC.state, fC.last.target);
        const closeTo = (a, bb, tol) => a.length === bb.length && a.every((v, i) => Math.abs(v - bb[i]) <= tol);
        ok("!! ...AND THE TURN AWAY FROM A TEAM-MATE IS IN THEM (2026-12-22, docs/BOMBER-KEEP-APART.md): at tick 712 of the page's own fight fighter 1 is turning 0.110 rad from a near team-mate, and its features are those of the heading it is handed, not of the one the guidance asked", r.turnTick === 712 && Math.abs(turnAt.heading - fC.last.target.heading + 0.1105) < 0.001 && closeTo(r.featTurn, Array.from(wantTurn), 1e-5) && !closeTo(r.featTurn, Array.from(plainTurn), 1e-3), `turn ${(turnAt.heading - fC.last.target.heading).toFixed(4)}`);
        ok("!! THE BRAIN WINDOW SHOWS THE PILOT'S OWN NUMBERS: at tick 60 the bomber's 18 features are those of the TRAINER'S WORLD it is flown in (position over 2, velocity over sqrt 2: PF.features of the scaled state, to 1e-5) and not of the bomber's own metres, the fighter's are PF.features of its own state, and the fighter's four outputs are what its network gives on those features (the window shows the network deciding NOW, on the state the tick ended in)", closeTo(r.feat60[0], Array.from(wantB), 1e-5) && closeTo(r.feat60[1], Array.from(wantF), 1e-5) && !closeTo(r.feat60[0], Array.from(PF.features(bC.state, bC.last.target)), 1e-3) && closeTo(r.feat60[2], wantOut, 1e-5), `bomber ${closeTo(r.feat60[0], Array.from(wantB), 1e-5)} fighter ${closeTo(r.feat60[1], Array.from(wantF), 1e-5)} not-unscaled ${!closeTo(r.feat60[0], Array.from(PF.features(bC.state, bC.last.target)), 1e-3)} outputs ${closeTo(r.feat60[2], wantOut, 1e-5)} | ${r.feat60[2].map((v) => v.toFixed(4))} vs ${wantOut.map((v) => v.toFixed(4))}`);

        // ---- 2 the clock ----
        ok("!! the tick counter advanced by exactly the steps taken (60 ticks is 2 s), and a finished fight does not move: 5 more steps leave the tick where it was", r.s60.tick === 60 && Math.abs(r.s60.t - 2) < 1e-12 && r.end.done === true && r.afterDone === r.end.tick && r.end.tick > 60);

        // ---- 3 the fight the page shows is the fight the module runs ----
        const fly = pageFight(1, "beam", OPEN), flyEnd = r.endTally;
        ok("!! THE DEFAULT FIGHT IS bomberFight.fight()'s: the page's beam attack, seed 1, with the fruit fly trained to fight as the fighters and the fruit fly's gunners trained for this bomber behind the green sight, run to its end, has the winner, the ending, the tick count, the fighters shot down and grounded, the hits on the bomber, the bomber's hit points and seat rounds, and every fighter's status, hit points, rounds and hits of the same fight run here -- to the bit", same(flyEnd, fly) && flyEnd.over === fly.over && same(fly, BF.tally(A.runArena(HG.armArena(1, "fly3fix-beam").arena))), `page ${line(flyEnd)} / here ${line(fly)}`);
        ok("!! THE PAGE OPENS WITH THE FRUIT FLY'S GUNNERS TRAINED FOR THIS BOMBER AND THE GREEN SIGHT (2026-12-23, Keith: \"Open with trained\"; docs/BOMBER-TRAINED-GUNNERS.md): so does a link that names neither, or names ones that do not exist; a link that names a hand gets it, green with one trained for this bomber and regular with the others; one that names a sight and no hand keeps the rule; one that names both gets both; without the network's file it is the rule and regular; and leaving it for the rule by the box sets regular, three fighters still, and the card says so",
            JSON.stringify(r.opening) === JSON.stringify({ plain: "flybomber green", rule: "rule regular", mlp: "mlpbomber green", ship: "fly regular", ace: "rule ace", both: "flybomber regular", junk: "flybomber green", missing: "rule regular" }) && r.leave === "rule regular 3 true", `${JSON.stringify(r.opening)}; left: ${r.leave}`);
        ok("the stat line says how it ended and the log says it (a line 'OVER' with the ending and the winner), and the cards say the bomber's and the fighters' hit points", new RegExp(`${flyEnd.winner === "none" ? "no winner" : flyEnd.winner + " win"}`).test(r.endStat) && /OVER/.test(r.endStat) && r.endLog.some((l) => /^OVER/.test(l)) && new RegExp(`hit points ${flyEnd.bomber.hpLeft}/60`).test(r.endCards[0]), `${r.endStat}`);
        for (const kind of ["stern", "beam", "head-on", "mixed"]) {
            const n = pageFight(2, kind, { gunners: "regular" });
            ok(`!! the ${kind} attack, the PD autopilot on every side, regular gunners, seed 2, is bomberFight.fight()'s to the bit in every count it reports`, same(r.kinds[kind], n), `page ${line(r.kinds[kind])} / here ${line(n)}`);
        }
        const o = r.opts, five = pageFight(3, "mixed", { fighters: 5 }), perfect = pageFight(3, "beam", { gunners: "perfect" }), green = pageFight(3, "beam", { gunners: "green" });
        ok("!! THE OPTIONS ARE THE FIGHT THAT RUNS: five fighters make six windows and six cards (all inside the page, none under 96 px tall) and the fight bomberFight.fight() runs for five; perfect gunners and green gunners are two different fights and each is its module run's", same(o.five.tally, five) && o.five.windows === 6 && o.five.cards === 6 && o.five.rects.every((q) => q.height >= 80 && q.y + q.height <= 760) && same(o.perfect.tally, perfect) && same(o.green.tally, green) && !same(o.perfect.tally, o.green.tally), `five: ${line(o.five.tally)}; perfect: ${line(o.perfect.tally)}; green: ${line(o.green.tally)}; terms ${[same(o.five.tally, five), o.five.windows, o.five.cards, o.five.rects.map((q) => q.height + "@" + (q.y + q.height)).join(" "), same(o.perfect.tally, perfect), same(o.green.tally, green)].join(" ")}`);
        ok("!! MIDDLE GUNNERS ARE WIRED (2026-12-22, Keith: \"Add middle gunners\"): the box offers exactly the module's skills in their order, regular the one that goes with the rule, and middle gunners (stern, seed 15) are the module's middle setting and its fight, to the bit, not regular's or green's", JSON.stringify(r.boot.gunnerChoices) === JSON.stringify(Object.keys(BF.GUNNERS)) && /^rule regular /.test(r.leave) && JSON.stringify(o.middle.state.gunners) === JSON.stringify(SIGHT("middle")) && same(o.middle.tally, pageFight(15, "stern", { gunners: "middle" })) && ["regular", "green"].every((g) => !same(o.middle.tally, pageFight(15, "stern", { gunners: g }))), `${r.boot.gunnerChoices}; middle: ${line(o.middle.tally)}`);
        ok("the gunners' settings are the module's: the page's perfect and green gunners, and the green ones it opens with, are the settings bomberFight.GUNNERS names, with the lead carried on", JSON.stringify(o.perfect.state.gunners) === JSON.stringify(SIGHT("perfect")) && JSON.stringify(o.green.state.gunners) === JSON.stringify(SIGHT("green")) && JSON.stringify(r.end.gunners) === JSON.stringify(SIGHT("green")));
        ok("!! THE FIGHTER CLASS IS WIRED (2026-12-22): the page's jet, head-on, seed 3, regular gunners, is bomberFight's jet at its default (the pitch gain, the level break and, since 2026-12-22, the 250 m floor of docs/BOMBER-FLOOR-CHECK.md) under brain/bomberJetLineup.mjs's wrapPage (since 2026-12-22, \"lets do the 3 decisions\": the LINE-UP-150 without the slide, none for a jet starting on the beam, and the jets' 1.15x radii) -- before that the slide and LINE-UP-150 (since 2026-12-22, \"Add line-up for jets\") over 300 s (\"Use 300 s for jets\") to the bit in the same browser and within two ticks in Node, its pilot is labelled as the jet's own autopilot and the pilot list is disabled; back to trainer, the fight is the trainer's and the list is live again with the PD autopilot chosen; the jets are drawn with the jet's mesh and the trainers with the trainer's (2026-12-22)",
            same(o.jet.tally, o.jetRef) && alike(o.jet.tally, (() => { const bj = BF.build(3, "head-on", { fighterClass: "jet", gunners: SIGHT("regular", true), seconds: 300 }); JL.wrapPage(bj.arena, bj.scenario.fighters.map((q) => q.kind)); A.runArena(bj.arena); return BF.tally(bj.arena); })()) && o.jet.fc === "jet" && o.jet.seconds === 300 && o.jetBack.seconds === 240 && /jet autopilot \(pitch-level-floor, line-up off the beam\)/.test(o.jet.pilotF) && o.jet.disabled === true &&
            same(o.jetBack.tally, pageFight(3, "head-on", {})) && o.jetBack.fc === "trainer" && o.jetBack.disabled === false && o.jetBack.pilotF === "pd" && JSON.stringify(o.jet.jetMeshes) === JSON.stringify([false, true, true, true]) && JSON.stringify(o.jetBack.jetMeshes) === JSON.stringify([false, false, false, false]), `jet ${line(o.jet.tally)} / trainer ${line(o.jetBack.tally)}`);
        ok("!! PICKING THE JET OPENS ON THE MIXED ATTACK (2026-12-22, Keith: \"Open on mixed\"; docs/BOMBER-JET-FAIR.md; head-on before that): from a trainer beam fight, choosing jet in the class list starts a mixed jet fight, one from behind and one from the beam; the attack can then be set back to beam and the jet stays; back to trainer keeps the attack chosen. AND WITH TWO JETS (2026-12-22, Keith: \"Start with two jets\"; docs/BOMBER-JET-FAIR.md): the class sets the number, two jets or three trainers, in the box and in the fight; a number set after stays (four, through a change of attack); and the two-jet fight that runs is the head-on guns round's RULEBOTH, mixed, seed 3 (the same end, within two ticks)",
            JSON.stringify(o.jetSwitch) === JSON.stringify({ onJet: { kind: "mixed", fc: "jet", fighters: 2, box: "2" }, four: { kind: "mixed", fc: "jet", fighters: 4, box: "4" }, after: { kind: "beam", fc: "jet", fighters: 4, box: "4" }, back: { kind: "beam", fc: "trainer", fighters: 3, box: "3" } }) && alike(o.jetTwo, BF.tally(A.runArena(HG.armArena(3, "ruleboth-mixed").arena))), `${JSON.stringify(o.jetSwitch)}; two jets ${line(o.jetTwo)}`);
        ok("!! PICKING THE GPU BRAIN TRAINED TO FIGHT SETS TWO TRAINERS (2026-12-22, Keith: \"Use two for GPU Brain\"; docs/BOMBER-GPU-FAIR.md), in the box and in the fight, and the attack stays; the fight that runs is the fair GPU Brain round's GPU2 but for the lead, beam, seed 15; a number set after stays (four, through a change of attack); going from it to the fruit fly, or to the GPU Brain trained only to fly, sets three; between any other pilots the number stays (five, through the autopilot and the GPU Brain trained only to fly); and back from the jet with that pilot still chosen it is two again",
            JSON.stringify(o.gpuSwitch) === JSON.stringify({ on: "gpuDogfight trainer beam 2 2", four: "gpuDogfight trainer beam 4 4", kind: "gpuDogfight trainer stern 4 4", fly: "dogfight trainer stern 3 3", five: "dogfight trainer stern 5 5", pd: "pd trainer stern 5 5", flyGpu: "gpuFlight trainer stern 5 5", again: "gpuDogfight trainer stern 2 2", gpuFly: "gpuFlight trainer stern 3 3", third: "gpuDogfight trainer stern 2 2", jet: "- jet mixed 2 2", jets: "- jet mixed 5 5", back: "gpuDogfight trainer mixed 2 2" }) && same(o.gpuTwo, pageFight(15, "beam", { pilot: GPU, fighters: 2 })), `${JSON.stringify(o.gpuSwitch)}; two trainers ${line(o.gpuTwo)}`);
        ok("!! PICKING A GUNNERS' HAND TRAINED FOR THIS BOMBER SETS THE GREEN SIGHT (2026-12-23, Keith: \"Pair with green sight\"; docs/BOMBER-TRAINED-GUNNERS.md), in the box and in the fight, and nothing else moves; the fight that runs is the head-on guns round's FLY3FIX, beam, seed 15; from one of the two to the other the sight stays, green or one set since (ace, through a change of attack); leaving them sets regular, for the rule or for the battleship's; and between the other hands it stays (middle, through the hand weights and the battleship's)",
            JSON.stringify(o.handSwitch) === JSON.stringify({ on: "flybomber green 0.6 beam 3", other: "mlpbomber green 0.6 beam 3", ace: "mlpbomber ace 0.25 beam 3", kind: "mlpbomber ace 0.25 stern 3", between: "flybomber ace 0.25 stern 3", off: "rule regular 0.4 stern 3", middle: "rule middle 0.5 stern 3", weights: "mlphand middle 0.5 stern 3", ship: "fly middle 0.5 stern 3", again: "mlpbomber green 0.6 stern 3", toShip: "mlp regular 0.4 stern 3", rule: "rule regular 0.4 stern 3" }) &&
            same(o.handGreen, BF.tally(A.runArena(HG.armArena(15, "fly3fix-beam").arena))), `${JSON.stringify(o.handSwitch)}; ${line(o.handGreen)}`);
        ok("!! THE GPU BRAIN TRAINED TO FIGHT HAS THREE TRAINERS AGAINST A HAND TRAINED FOR THIS BOMBER (2026-12-23, Keith: \"Use three with trained\"; docs/BOMBER-TRAINED-GUNNERS.md) AND TWO AGAINST THE OTHERS: whichever of the two is picked last, and back from the jet; the fight that runs is the head-on guns round's BRAIN3FIX, mixed, seed 15; a number set after stays from one trained hand to the other; and the hand moves no other pilot's number, nor the jets'",
            JSON.stringify(o.brainHand) === JSON.stringify({ brain: "gpuDogfight rule regular 2 2", hand: "gpuDogfight flybomber green 3 3", five: "gpuDogfight flybomber green 5 5", between: "gpuDogfight mlpbomber green 5 5", rule: "gpuDogfight rule regular 2 2", ship: "gpuDogfight fly regular 2 2", again: "gpuDogfight mlpbomber green 3 3", toShip: "gpuDogfight mlp regular 2 2", third: "gpuDogfight mlpbomber green 3 3", fly: "dogfight mlpbomber green 3 3", four: "dogfight mlpbomber green 4 4", flyRule: "dogfight rule regular 4 4", flyHand: "dogfight flybomber green 4 4", back: "gpuDogfight flybomber green 3 3",
                jet: "- flybomber green 2 2", jets: "- flybomber green 4 4", jetRule: "- rule regular 4 4", jetHand: "- flybomber green 4 4", trainer: "gpuDogfight flybomber green 3 3", end: "gpuDogfight rule regular 2 2" }) && same(o.brainThree, BF.tally(A.runArena(HG.armArena(15, "brain3fix-mixed").arena))), `${JSON.stringify(o.brainHand)}; ${line(o.brainThree)}`);
        const jg = o.jetGuns, jgWant = BF.tally(A.runArena(HG.armArena(15, "both-head-on").arena)), jgWas = BF.tally(A.runArena(HG.armArena(15, "page-head-on").arena));
        ok("!! THE PAGE'S GUNNERS CARRY THE LEAD ON, AND SEE JETS OUT TO 900 m (2026-12-23, Keith: \"Turn on both\"; docs/BOMBER-JET-HEADON-GUNS.md): against jets the skill the box names with fullLead and a 900 m reach, against trainers with fullLead alone; two jets head-on, seed 15, are the round's BOTH (one jet shot down) and not the page as it was (the bomber down, no jet); and the window of a seat firing at a jet more than 450 m out has the lead pip in it, FIRE and a time of flight, not 'out of reach'; a skill nobody knows is refused by name, not flown as another",
            JSON.stringify(jg.gunners) === JSON.stringify(SIGHT("green", true)) && JSON.stringify(jg.trainer) === JSON.stringify(SIGHT("regular")) && alike(jg.tally, jgWant) && jgWant.killed === 1 && jgWant.bomber.status === "airborne" && jgWas.killed === 0 && jgWas.bomber.status === "destroyed" &&
            /nobody/.test(jg.refused) && jg.seat >= 0 && jg.sight.range > 450 && jg.sight.tof > 0.5 && jg.sight.lead && jg.texts.includes("FIRE") && jg.texts.some((t) => /range \d+ m {2}flight/.test(t)) && !jg.texts.some((t) => /out of reach/.test(t)), `${JSON.stringify(jg.gunners)}; ${line(jg.tally)}; the window at ${jg.at.toFixed(1)} s, tick ${jg.tick}, seat ${jg.seat + 1}, range ${jg.sight && jg.sight.range && jg.sight.range.toFixed(0)} m, flight ${jg.sight && jg.sight.tof}, lead at ${jg.sight && jg.sight.lead}; ${jg.texts}; ${jg.refused}`);
        const hOn = pageFight(2, "stern", { gunners: "green", pilot: GPU }), hOff = pageFight(2, "stern", { gunners: "green", pilot: GPU, holdFire: false });
        ok("!! HOLD FIRE IS WIRED: the same attack from behind (green gunners, the GPU Brain trained to fight, seed 2) with the box checked is the module's fight with the rule on (no friendly hit), with it unchecked the module's fight with it off (20 friendly hits, one fighter lost to them), and the page's cards show it (2026-12-22: was the autopilot's beam seed 9, then with the trim the fruit fly's seed 12; trainers that keep apart put no team-mate in the line in either)", same(o.holdOn, hOn) && o.holdOn.friendlyHits === 0 && same(o.holdOff.tally, hOff) && o.holdOff.tally.friendlyHits === 20 && o.holdOffChecked[0] === false && o.holdOffChecked[1].reduce((a, v) => a + v, 0) === o.holdOff.tally.friendlyHits, `with ${line(o.holdOn)} / without ${line(o.holdOff.tally)}, ${o.holdOff.tally.friendlyHits} friendly`);
        ok("!! a different pilot for the fighters is a different fight: the GPU Brain trained to fight and the fruit fly trained to fight against the same bomber, gunners and seed are the module's two fights (not each other's)", same(o.gpuFighters, pageFight(1, "beam", { pilot: GPU })) && same(o.flyFighters, pageFight(1, "beam", { pilot: FLY })) && !same(o.gpuFighters, o.flyFighters), `gpu ${line(o.gpuFighters)} / fruit fly ${line(o.flyFighters)}`);

        // ---- 3b the controls ----
        const FLYFLIGHT = PF.pilotFor(weightsOf("pilotFlightWeightsDefault.json")), ui = r.ui, uiWant = pageFight(3, "stern", { fighters: 2, gunners: "green", pilot: GPU, bomberPilot: FLYFLIGHT, holdFire: false });
        const gpuTrimOf = (s, k) => { const b = BF.build(s, k, { seconds: 240, pilot: GPU, gunners: SIGHT() }); b.arena.crafts.slice(1).forEach((c) => { c.guide = TRIM; }); KA.wrapTrainers(b.arena); return BF.tally(A.runArena(b.arena)); }, gpuTrim = gpuTrimOf(1, "beam");
        ok("!! THE GPU BRAIN'S BEAM STARTERS FLY WITHOUT THE TRIM (2026-12-22, Keith: \"Put it on for GPU\", docs/BOMBER-GPU-BEAM.md): its beam attack, seed 1, and its mixed one, seed 8, are the module's with the trim off for the trainers that start on the beam, and not those with the trim on", same(o.gpuFighters, pageFight(1, "beam", { pilot: GPU })) && same(o.gpuMixed, pageFight(8, "mixed", { pilot: GPU })) && !same(o.gpuFighters, gpuTrim) && !same(o.gpuMixed, gpuTrimOf(8, "mixed")), `beam ${line(o.gpuFighters)} / with the trim ${line(gpuTrim)}; mixed ${line(o.gpuMixed)}`);
        ok("!! EVERY CONTROL IS THE FIGHT THAT RUNS: with the attack set to stern, the seed to 3, two fighters, green gunners, the GPU Brain trained to fight for the fighters, the fruit fly trained to FLY for the BOMBER and hold fire off -- all set on the page's own controls, then the New fight button pressed -- the fight that runs is bomberFight.fight()'s with those options, to the bit (the bomber lost at 33 s: every one of those settings changes the fight it gives), with those pilots seated and the controls reading what was set",
            same(ui.tally, uiWant) && ui.sel.join() === "stern,3,2,green,gpuDogfight,flight" && ui.hold === false && ui.state.pilots.f.id === "gpuDogfight" && ui.state.pilots.b.id === "flight" && ui.state.crafts.length === 3 && ui.state.crafts.slice(1).every((c) => c.holdFire === false), `page ${line(ui.tally)} / here ${line(uiWant)}`);
        const ch = r.change;
        ok("!! A CHANGE TO ANY CONTROL STARTS THE FIGHT AGAIN from tick 0 with what the controls say: the gunners' skill, the attack, the seed, the number of fighters, hold fire, the fighters' pilot and the bomber's pilot each, on its own change event, restart the fight with that setting taken",
            Object.values(ch).every((c) => c.tick === 0) && JSON.stringify(ch.gunners.gunners) === JSON.stringify(SIGHT("green")) && ch.kind.kind === "stern" && ch.seed.seed === 7 && ch.nfight.crafts === 3 && ch.hold.hold === false && ch.pilotF.pf === "pd" && ch.pilotB.pb === "hand", JSON.stringify(Object.fromEntries(Object.entries(ch).map(([k, c]) => [k, [c.tick, c.crafts, c.kind, c.seed, c.pf, c.pb]]))));

        // ---- 4 the windows ----
        const L = r.layout;
        ok("!! A WINDOW'S BOX DOES NOT PAINT OVER ITS PICTURE: the pictures are drawn into the page's one WebGL canvas, BEHIND the boxes, so a box with a background of its own hides its picture -- every window box is transparent", r.windowBg.length === 4 && r.windowBg.every((bg) => /^(rgba\(0, 0, 0, 0\)|transparent)$/.test(bg)), r.windowBg.join(" | "));
        ok("!! THE WINDOWS ARE STACKED DOWN THE RIGHT: the same left edge, the same width (262), each below the one before with a gap, the right edge inside the page, and each a landscape picture that fits the page", L.length === 4 && L.every((q) => q.x === L[0].x && q.width === 262 && q.width > q.height) && L.every((q, i) => i === 0 || q.y >= L[i - 1].y + L[i - 1].height) && L[0].x + L[0].width <= 1100 && L[0].x > 700 && L[3].y + L[3].height <= 760, JSON.stringify(L.map((q) => [q.x, q.y, q.width, q.height])));
        const seqOf = (s) => s.map((x) => x[0]), want = ["plane", "pilot", "gunner0", "gunner1", "gunner2", "gunner3", "gunner4", "brain", "plane", "pilot"];
        ok("!! A CLICK ON THE BOMBER'S WINDOW GOES PLANE, PILOT, SEAT 1, SEAT 2, SEAT 3, SEAT 4, SEAT 5, BRAIN and round to the plane again -- one click each, ten views in nine clicks -- while the three fighters' windows stay on the plane", JSON.stringify(seqOf(r.seq)) === JSON.stringify(want) && r.seq.every((s) => s.slice(1).every((v) => v === "plane")), JSON.stringify(seqOf(r.seq)));
        ok("!! each seat's window says WHICH seat it is, by name: 'gun seat 1 of 5: forward upper turret' to 'gun seat 5 of 5: tail turret'; the brain's label says it shows the gunners' too", ["forward upper turret", "forward lower turret", "aft upper turret", "aft lower turret", "tail turret"].every((n, k) => r.seqLabels[2 + k].includes(`gun seat ${k + 1} of 5: ${n}`)) && /the gunners'/.test(r.seqLabels[7]), r.seqLabels.slice(2, 4).join(" | ").slice(0, 200));
        ok("!! A FIGHTER'S WINDOW GOES PLANE, PILOT, GUNNER, BRAIN and round again (four views, as dogfight.html's), without touching the bomber's window", JSON.stringify(r.fighterSeq.map((s) => s[1])) === JSON.stringify(["plane", "pilot", "gunner0", "brain", "plane", "pilot"]) && r.fighterSeq.every((s) => s[0] === "plane"), JSON.stringify(r.fighterSeq.map((s) => s[1])));
        ok("!! THE VIEWS SURVIVE A NEW FIGHT, seat and all: the bomber on seat 4, a fighter on the brain, stay so when another fight starts; with only two fighters (three windows) the first three are kept, and the seat is kept inside the five", JSON.stringify(r.kept[0].map((w) => w[0])) === JSON.stringify(["gunner", "plane", "brain", "plane"]) && r.kept[0][0][1] === 3 && JSON.stringify(r.keptTwo[0].map((w) => w[0])) === JSON.stringify(["gunner", "plane", "brain"]) && r.keptTwo[0][0][1] === 3, JSON.stringify(r.kept) + " " + JSON.stringify(r.keptTwo));

        // ---- 5 the pictures ----
        const P = r.pix;
        ok("!! A SEAT WAS FIRING AT A TARGET at some tick of the beam attack (so the sight can be read), and the bomber's window on THAT seat draws the gun's sight: the bore cross, the pipper (a cyan ring), the lead pip (an orange diamond) and 'FIRE' in red; the pilot's view of the same bomber has no pipper and no lead pip", r.firingSeat !== null && P.seat && P.seat.cross > 8 && P.seat.pipper > 15 && P.seat.lead > 15 && P.seat.fire > 8 && P.pilot.pipper < 10 && P.pilot.lead < 10 && P.pilot.fire === 0, `seat ${r.firingSeat} at tick ${r.firingTick}: cross ${P.seat && P.seat.cross}, pipper ${P.seat && P.seat.pipper}, lead ${P.seat && P.seat.lead}, fire ${P.seat && P.seat.fire}`);
        ok("!! THE CAMERA VIEWS ARE PICTURES OF A WORLD, and different ones: the pixels under the bomber's window in the plane, pilot and a gun seat's view each hold many colours, no two have the same mean colour, and a seat that cannot see the enemy shows no pip", ["plane", "pilot", "seat", "seatOther"].every((v) => P[v] && P[v].gl.distinct >= 8 && P[v].gl.w > 200 && P[v].gl.h > 120) && ["plane|pilot", "plane|seat", "pilot|seat", "seat|seatOther"].every((pair) => { const [x, y] = pair.split("|"); return Math.max(...P[x].gl.mean.map((m, i) => Math.abs(m - P[y].gl.mean[i]))) >= 2; }), ["plane", "pilot", "seat", "seatOther"].map((v) => `${v}: ${P[v].gl.distinct} colours`).join(" | "));
        ok("!! THE BRAIN VIEW IS NOT A CAMERA: the picture under it is the flat dark fill (one colour or two), and the overlay is bars -- the bomber's (the PD autopilot's features and outputs, and a ROW OF SIX PER SEAT, five seats) by the thousand, the fruit fly fighter's (its 18 features, 34 hidden activations and four outputs) too, and a tenth of that or less in the camera views", P.brain.gl.distinct <= 2 && P.brain.gl.mean.every((m) => m < 20) && P.brain.bars > 2000 && P.fightBrain.bars > 1000 && ["plane", "pilot", "seat"].every((v) => P[v].bars * 8 < P.brain.bars), `bomber ${P.brain.bars}, fighter ${P.fightBrain.bars}; camera views ${["plane", "pilot", "seat"].map((v) => P[v].bars)}`);
        const rb = r.brainRowsBomber, rf = r.brainRowsFighter;
        ok("!! THE BOMBER'S BRAIN WINDOW HAS THE GUNNERS: its rows are the pilot's features (18) and outputs (4) -- the PD autopilot has no hidden layer -- then one row of six per seat labelled s1 aim to s5 aim, with the six numbers in [-1, 1] and the trigger and target at +1 or -1; a fighter's has features, the fruit fly's 34 hidden activations and outputs, and no seat rows", rb.map((q) => q.label).join() === "p features,p outputs,s1 aim,s2 aim,s3 aim,s4 aim,s5 aim" && rb[0].n === 18 && rb[1].n === 4 && rb.slice(2).every((q) => q.n === 6 && q.values.every((v) => v >= -1 && v <= 1) && Math.abs(q.values[4]) === 1 && Math.abs(q.values[5]) === 1) && rf.map((q) => q.layer).join() === "features,hidden,outputs" && rf[1].n === 34, `${rb.map((q) => q.label).join()} | ${rf.map((q) => q.layer + q.n).join()}`);
        ok("THE FIRING SEAT'S ROW IS LIVE: the seat that was firing has its trigger at +1 and a target at +1 in its row, and the rows of a seat that has no target say -1 and -1", r.firingSeat !== null && rb[2 + r.firingSeat] && rb[2 + r.firingSeat].values[4] === 1 && rb[2 + r.firingSeat].values[5] === 1 && rb.slice(2).some((q) => q.values[5] === -1), rb.slice(2).map((q) => `${q.values[4]}/${q.values[5]}`).join(" "));
        ok("a fighter's window in the gunner's view is the fixed gun's sight: the bore cross is drawn and the pipper or the lead pip is on it in a beam attack", P.fightGunner.cross > 8 && (P.fightGunner.pipper > 15 || P.fightGunner.lead > 15), `${P.fightGunner.cross} cross, ${P.fightGunner.pipper} pipper, ${P.fightGunner.lead} lead`);
        // the sights, against the same fight run here to the same tick: THE GUNNER'S OWN target, the bore, the pipper and the lead pip, to half a pixel, for the seat that was firing and for a fighter's fixed gun
        const ref2 = pageBuild(1, "beam", { pilot: FLY }).arena; for (let i = 0; i < r.firingTick; i++) A.stepArena(ref2);
        const rc0 = ref2.crafts[0], rst = r.firingSeat !== null ? rc0.seats[r.firingSeat] : null;
        if (rst) {
            const foe = ref2.crafts.find((o) => o.id === rst.last.target), sg = P.seat.sight, W = Math.round(P.seat.rect.width), H = Math.round(P.seat.rect.height);
            const exp = V.gunsight(V.seatCamera(rc0.state, GS.muzzleOfSeat(rst.seat, rst.state, rc0.state)), GS.muzzleOfSeat(rst.seat, rst.state, rc0.state), { pos: foe.state.pos, vel: foe.state.vel }, W, H, rst.seat.gun);
            const px = (a, b2) => a && b2 && Math.hypot(a[0] - b2[0], a[1] - b2[1]) < 0.5;
            ok("!! A SEAT'S SIGHT IS THE GUNNER'S: at a tick when the firing seat's target is NOT the bomber's nearest foe, the sight is drawn for the target THAT GUNNER chose (the id, the range to 1e-6 m) and the bore cross, the pipper and the lead pip are where gunSeats.muzzleOfSeat and flightViews.gunsight put them for that target, to half a pixel; and the window says 'FIRE' and the seat's yaw, pitch and rounds",
                rc0.last.foe !== rst.last.target && sg && sg.foe === rst.last.target && Math.abs(sg.range - exp.range) < 1e-6 && px(sg.bore, exp.bore) && px(sg.pipper, exp.pipper) && px(sg.lead, exp.lead) && P.seat.texts.includes("FIRE") && P.seat.texts.some((t) => /^yaw -?\d+°  pitch -?\d+°  rounds \d+$/.test(t)), `target ${sg && sg.foe} (the bomber's foe ${rc0.last.foe}), range ${sg && sg.range && sg.range.toFixed(2)} / ${exp.range.toFixed(2)}`);
        } else ok("a seat was found firing at a target that is not the bomber's nearest foe", false);
        {
            const f1 = ref2.crafts[1], foe1 = ref2.crafts.find((o) => o.id === f1.last.foe), sg = P.fightGunner.sight, W = Math.round(P.fightGunner.rect.width), H = Math.round(P.fightGunner.rect.height);
            const exp = V.gunsight(V.gunSightCamera(f1.state, { spec: f1.spec }), G.muzzleOf(f1.state, f1.spec), { pos: foe1.state.pos, vel: foe1.state.vel }, W, H, f1.spec), px = (a, b2) => a && b2 && Math.hypot(a[0] - b2[0], a[1] - b2[1]) < 0.5;
            ok("!! A FIGHTER'S SIGHT IS ITS GUN'S: the fixed gun's sight (the pilot's eye along the gun axis, 0.55 rad across) with the bore, the pipper and the lead pip where flightViews.gunsight puts them for the bomber, to half a pixel", sg && sg.foe === foe1.id && px(sg.bore, exp.bore) && px(sg.pipper, exp.pipper) && px(sg.lead, exp.lead) && Math.abs(sg.range - exp.range) < 1e-6, `range ${sg && sg.range && sg.range.toFixed(2)} / ${exp.range.toFixed(2)}`);
        }
        ok("!! A FIGHTER HOLDING FIRE SAYS SO IN ITS SIGHT: in an attack from behind by the GPU Brain on green gunners (seed 2; the fruit fly's seed 12 until the trainers kept apart, 2026-12-22), the window of a fighter whose trigger is held back for a team-mate says 'HOLD — a team-mate in the line', and the same window at the start of the fight does not", r.held.craft !== null && r.held.texts.some((t) => /^HOLD — a team-mate in the line/.test(t)) && !r.held.textsEarly.some((t) => /^HOLD/.test(t)), JSON.stringify(r.held.texts && r.held.texts.slice(0, 3)));
        // the turrets
        const rotY = (q, v) => { const [x, y, z, w] = q, t = [2 * (y * v[2] - z * v[1]), 2 * (z * v[0] - x * v[2]), 2 * (x * v[1] - y * v[0])]; return [v[0] + w * t[0] + (y * t[2] - z * t[1]), v[1] + w * t[1] + (z * t[0] - x * t[2]), v[2] + w * t[2] + (x * t[1] - y * t[0])]; };
        const bomber = BM.createBomber(), tur = r.turrets.map((t, k) => { const d = GS.dirAt(bomber.seats[k], t.yaw, t.pitch), g = rotY(t.q, [0, 1, 0]); return Math.hypot(d[0] - g[0], d[1] - g[1], d[2] - g[2]); });
        ok("!! THE TURRETS THE SCENE DRAWS POINT WHERE THE SEATS POINT: each barrel group's rotation, applied to its barrel's own axis, is gunSeats.dirAt(seat, yaw, pitch) to 1e-6 for all five seats -- mid-fight, with at least one seat slewed away from rest", tur.every((e) => e < 1e-6) && r.turrets.some((t) => Math.abs(t.yaw) > 0.1 || Math.abs(t.pitch) > 0.1), `${tur.map((e) => e.toExponential(1)).join(" ")}; yaw ${r.turrets.map((t) => t.yaw.toFixed(2)).join(" ")}`);

        // ---- 6 the engines and the spheres ----
        const e0 = r.engBefore, e1 = r.engAfter;
        ok("!! AN ENGINE SHOT TO NOTHING GOES DARK: before, four engines running with every disc turning; after twelve rounds dropped on the inner left engine, three running, THAT engine's nacelle is the dead material and its disc hidden while the other three are as they were, the card says '3 of 4' with one hollow circle, and the log says 'engine 2 (inner left) OUT — 3 engines running'",
            e0.running === 4 && e0.shown.every((e) => !e.out && e.disc) && e1.running === 3 && e1.shown.map((e) => e.out).join() === "false,true,false,false" && e1.shown.map((e) => e.disc).join() === "true,false,true,true" && /engines ● ○ ● ● 3 of 4/.test(e1.card) && e1.log.some((l) => /engine 2 \(inner left\) OUT — 3 engines running/.test(l)) && e1.taken >= 8, `${e1.shown.map((e) => e.out)}, ${e1.card.slice(0, 120)}`);
        ok("!! ...and the log names the PART each hit reached ('hit bomber — inner left engine' is not in it, but 'engine 2 (inner left)' is: the part's own name), and the HIT SPHERES are shown on request: all 17 hidden by default, all 17 shown with the box checked, hidden again when it is unchecked", e1.log.some((l) => /hit bomber — engine 2 \(inner left\)/.test(l)) && r.spheresOn.length === 17 && r.spheresOn.every((v) => v === true) && r.spheresOff.every((v) => v === false));

        // ---- 7 the bomber is flown by the networks we trained on the trainer ----
        const fl = r.flown;
        ok("!! THE BOMBER FLOWN BY THE NETWORKS TRAINED ON THE TRAINER (through froudeScale.scalePilot) holds its height and speed in the page: 20 s (in a stern attack by one PD fighter that the green gunners do not stop and that does not touch the bomber) of the fruit fly trained to fly, the GPU Brain trained to fly, the fruit fly's hand weights and the PD autopilot each keep it within 12 m of 500 m and within 2 m/s of its 43.3 m/s cruise, flying, and the label names the pilot", ["pd", "flight", "gpuFlight", "hand"].every((id) => fl[id] && fl[id].status === "airborne" && fl[id].minAlt > 488 && fl[id].maxAlt < 512 && fl[id].minV > 41.2 && fl[id].maxV < 45.3 && fl[id].tick >= 600) && /trained to FLY/.test(fl.flight.label) && /GPU Brain trained to FLY/.test(fl.gpuFlight.label), ["pd", "flight", "gpuFlight", "hand"].map((id) => `${id}: ${fl[id].minAlt.toFixed(0)}-${fl[id].maxAlt.toFixed(0)} m, ${fl[id].minV.toFixed(1)}-${fl[id].maxV.toFixed(1)} m/s`).join(" | "));

        // ---- 8 failure paths ----
        const F = r.fail;
        ok("!! A PILOT FILE THAT WILL NOT LOAD IS SAID AND THE PILOT THE PAGE HOLDS IS KEPT: a file that is not there gives 'HTTP 404', the GPU Brain's file offered as the fruit fly's is refused by name, neither takes the pilot away, and loading the good file again clears the error",
            F.missing === false && /HTTP 404/.test(F.missingErr) && F.stillLoaded === true && F.wrong === false && /pilotFlightMlp/.test(F.wrongErr) && /pilotFlightPolicy/.test(F.wrongErr) && F.stillLoaded2 === true && F.good === true && F.goodErr === null, `${F.missingErr} | ${(F.wrongErr || "").slice(0, 100)}`);
        ok("!! a pilot whose file is not here is NOT OFFERED (disabled in the roster), and a fight that asks for it anyway is flown by the PD autopilot with the label saying why", F.choices.find((c) => c.id === "gpuDogfight").disabled === true && F.fallbackId === "pd" && /PD autopilot/.test(F.fallback) && /not loaded|could not/.test(F.fallback), F.fallback);

        // ---- 9 the big picture, the pause ----
        const inFrame = (ndc) => ndc.length === 4 && ndc.every(([x, y, z]) => Math.abs(x) <= 1.02 && Math.abs(y) <= 1.02 && z > 0 && z < 1);
        ok("!! THE OVERVIEW KEEPS EVERY CRAFT IN FRAME: after 10 s and after 20 s of a stern attack, the bomber and all three fighters are inside the big picture (normalised coordinates within 1.02, in front of the camera)", inFrame(r.mainNdc) && inFrame(r.mainNdc2), JSON.stringify(r.mainNdc.map((v) => v.map((q) => +q.toFixed(2)))));
        ok("the pause button toggles: playing, then paused with the button saying Play, then playing again", r.pause[0] === false && r.pause[2] === true && /Play/.test(r.pause[3]) && r.pause[4] === false && /Pause/.test(r.pause[5]), JSON.stringify(r.pause));
    }
}

console.log(fails ? `\nbomberPage-selfcheck: ${fails} FAILED` : "\nbomberPage-selfcheck: all checks pass");
process.exit(fails ? 1 : 0);
