// WebGLEngine/tools/ship/studyCmd.mjs -- UNNUMBERED (2026-11-22, at the ship of the round that wrote these tools). EXPORTS NOTHING ON PURPOSE.
//
// ONE COMMAND LINE FOR THE ROUND'S STUDIES AND TOOLS. Each of them is a program (`node tools/ship/takeLadder.mjs --read`) that also exports what its gate grades, and a module only gates
// import is an orphan to tools/ship/graveyard-selfcheck.mjs however often it is run by hand -- the census follows import specifiers, not shell history. This is their caller that is not a
// gate (the way tools/ship/takeEvadeSeatCmd.mjs is its library's): each name below is a LITERAL import the census can follow, and running one is exactly running the file itself.
//
//   node tools/ship/studyCmd.mjs                       the names
//   node tools/ship/studyCmd.mjs <name> [args...]      the same as `node <its file> [args...]`: argv[1] is set to the file, so its own "am I the program" test is true and its own main runs
//   node tools/ship/studyCmd.mjs pairs-taken           every seed the registered studies have taken (tools/ship/pairsTaken.mjs), one range a line
//
// A NEW STUDY OR TOOL OF THIS KIND IS ADDED HERE IN THE SAME COMMIT, or the orphan census goes red the day it is written -- which is the census doing its job.
import path from "node:path";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const TOOLS = {
    takeAmmoStudy: () => import("./takeAmmoStudy.mjs"),
    takeBestShipLoadout: () => import("./takeBestShipLoadout.mjs"),
    takeBestShipLoadout2: () => import("./takeBestShipLoadout2.mjs"),
    takeBestShipLoadout3: () => import("./takeBestShipLoadout3.mjs"),
    takeButtonHardToday: () => import("./takeButtonHardToday.mjs"),
    takeButtonHarder: () => import("./takeButtonHarder.mjs"),
    takeButtonLast: () => import("./takeButtonLast.mjs"),
    takeButtonNoCannon: () => import("./takeButtonNoCannon.mjs"),
    takeButtonOneHard: () => import("./takeButtonOneHard.mjs"),
    takeButtonUntried: () => import("./takeButtonUntried.mjs"),
    takeBySightLoadout: () => import("./takeBySightLoadout.mjs"),
    takeBySizeLoadout: () => import("./takeBySizeLoadout.mjs"),
    takeCarToday: () => import("./takeCarToday.mjs"),
    takeCarTodayEscorts: () => import("./takeCarTodayEscorts.mjs"),
    takeCarTodayNoCannon: () => import("./takeCarTodayNoCannon.mjs"),
    takeCarTodayRations: () => import("./takeCarTodayRations.mjs"),
    takeFleetHandSizes: () => import("./takeFleetHandSizes.mjs"),
    takeFlyWiredFights: () => import("./takeFlyWiredFights.mjs"),
    takeFlyWiredGunnerControl: () => import("./takeFlyWiredGunnerControl.mjs"),
    takeFlyWiredGunnerFix: () => import("./takeFlyWiredGunnerFix.mjs"),
    takeFlyWiredGunnerHold: () => import("./takeFlyWiredGunnerHold.mjs"),
    takeFlyWiredGunnerHoldSees: () => import("./takeFlyWiredGunnerHoldSees.mjs"),
    takeFlyWiredGunnerMixed: () => import("./takeFlyWiredGunnerMixed.mjs"),
    takeFlyWiredGunnerNear: () => import("./takeFlyWiredGunnerNear.mjs"),
    takeFlyWiredGunnerSees: () => import("./takeFlyWiredGunnerSees.mjs"),
    takeFlyWiredGunnerShips: () => import("./takeFlyWiredGunnerShips.mjs"),
    takeFlyWiredGunnerTrigger: () => import("./takeFlyWiredGunnerTrigger.mjs"),
    takeFlyWiredGunnerTune: () => import("./takeFlyWiredGunnerTune.mjs"),
    takeFlyWiredGunnerVsPilot: () => import("./takeFlyWiredGunnerVsPilot.mjs"),
    takeFlyWiredHelmAxes: () => import("./takeFlyWiredHelmAxes.mjs"),
    takeFlyWiredHelmControl: () => import("./takeFlyWiredHelmControl.mjs"),
    takeFlyWiredHelmFix: () => import("./takeFlyWiredHelmFix.mjs"),
    takeFlyWiredHelmNoCannon: () => import("./takeFlyWiredHelmNoCannon.mjs"),
    takeFlyWiredHelmOneAxis: () => import("./takeFlyWiredHelmOneAxis.mjs"),
    takeFlyWiredHelmTune: () => import("./takeFlyWiredHelmTune.mjs"),
    takeFlyWiredNext: () => import("./takeFlyWiredNext.mjs"),
    takeFlyWiredOneWindow: () => import("./takeFlyWiredOneWindow.mjs"),
    takeHelmAudit: () => import("./takeHelmAudit.mjs"),
    takeHelmLadder: () => import("./takeHelmLadder.mjs"),
    takeLadder: () => import("./takeLadder.mjs"),
    takeLoomBenchGF: () => import("./takeLoomBenchGF.mjs"),
    takePlacesControl: () => import("./takePlacesControl.mjs"),
    takePresetsHard: () => import("./takePresetsHard.mjs"),
    takeSineHelmBest: () => import("./takeSineHelmBest.mjs"),
    takeSineHelmNoCannon: () => import("./takeSineHelmNoCannon.mjs"),
    takeSineTwins: () => import("./takeSineTwins.mjs"),
    takeSpaceEvadeSeat: () => import("./takeSpaceEvadeSeat.mjs"),
    takeSplitHelm: () => import("./takeSplitHelm.mjs"),
    takeSplitHelmFleet: () => import("./takeSplitHelmFleet.mjs"),
    takeSplitHelmSizes: () => import("./takeSplitHelmSizes.mjs"),
    takeSteerCannon: () => import("./takeSteerCannon.mjs"),
    trainHelmSteer: () => import("./trainHelmSteer.mjs"),
    trainTrackSeat: () => import("./trainTrackSeat.mjs"),
    trainTurretSeatFleet: () => import("./trainTurretSeatFleet.mjs"),
    trainTurretSeatFleet2: () => import("./trainTurretSeatFleet2.mjs"),
    trainTurretSeatToday: () => import("./trainTurretSeatToday.mjs"),
    bakeDendritePlaces: () => import("../bakeDendritePlaces.mjs"),
    denoiseKernelRound: () => import("../denoiseKernelRound.mjs"),
    denoiseLayers: () => import("../denoiseLayers.mjs"),
    lightingCost: () => import("../lightingCost.mjs"),
    glTimerCheck: () => import("../glTimerCheck.mjs"),   // 2026-12-01: is the WebGL2 timer right on this card (gl-timer-check.html, one pass of known cost, timed three ways)
    studyCheck: () => import("./studyCheck.mjs"),
    shipHelmReactFight: () => import("./shipHelmReactFight.mjs"),   // 2026-12-04: what the reacting mate changes in the hard ship's fight (measured: nothing)
    buildSubShipChanges: () => import("./buildSubShipChanges.mjs"),   // 2026-12-02: the game's what-changed note, from the studies' readings   // 2026-12-02: the seed ledger -- every sub-against-ship study's seed ranges, and any overlap
    takeSubShipConvoySub: () => import("./takeSubShipConvoySub.mjs"),   // 2026-12-02: the convoy sub against the attacker, on the page's four convoys
    takeSubShipHhSub: () => import("./takeSubShipHhSub.mjs"),   // 2026-12-03: the hedgehog-screen sub against the attacker, on the page's two screens
    takeSubShipHhSub2: () => import("./takeSubShipHhSub2.mjs"),   // 2026-12-03: the hedgehog-screen sub asked again, on 64 new seeds
    takeSubShipMateStation: () => import("./takeSubShipMateStation.mjs"),   // 2026-12-03: where the hard ship's mate sails -- abeam or ahead, each against astern
    takeSubShipPairAbeam: () => import("./takeSubShipPairAbeam.mjs"),   // 2026-12-04: your mate abeam in the pair mission, asked again on 128 seeds (decides the notes, not the page)
    takeSubShipHardMate: () => import("./takeSubShipHardMate.mjs"),   // 2026-12-04: the hard ship's mate abeam against ahead, head to head
    takeSubShipHardMate2: () => import("./takeSubShipHardMate2.mjs"),   // 2026-12-04: the hard ship's mate at all three stations again, on a fresh range (decides the notes)
    takeSubShipPairMate: () => import("./takeSubShipPairMate.mjs"),   // 2026-12-04: your mate ahead against abeam in the pair mission, head to head
    takeSubShipFireHide: () => import("./takeSubShipFireHide.mjs"),   // 2026-12-04: the fire-once-then-hide sub against the wary sub, you on hard with your mate
    takeSubShipFireHide2: () => import("./takeSubShipFireHide2.mjs"),   // 2026-12-04: the fire-hide sub against the wary sub again, the hard stand-in only, fresh seeds
    takeSubShipFaintMate: () => import("./takeSubShipFaintMate.mjs"),   // 2026-12-04: the faint-hold mate against the plain mate, the hard ship's
    takeSubShipFaintMate2: () => import("./takeSubShipFaintMate2.mjs"),   // 2026-12-04: the faint-hold mate against the plain mate again, the trained sub only, fresh seeds
    takeSubShipAgreeMate: () => import("./takeSubShipAgreeMate.mjs"),   // 2026-12-04: the agree-hold mate (two looks agree on a bearing) against the plain mate, the hard ship's
    takeSubShipMateAbeam: () => import("./takeSubShipMateAbeam.mjs"),   // 2026-12-04: the hard ship's mate abeam against ahead (astern against ahead was decided)
    takeSubShipMateNear: () => import("./takeSubShipMateNear.mjs"),   // 2026-12-04: the hard ship's mate 150 m ahead against 250 m
    takeSubShipMateFar: () => import("./takeSubShipMateFar.mjs"),   // 2026-12-04: the hard ship's mate 350 m ahead against 250 m
    takeSubShipMateClose: () => import("./takeSubShipMateClose.mjs"),   // 2026-12-04: the hard ship's mate 150 m off against 250 m off, at 250 m ahead
    takeSubShipMateCloser: () => import("./takeSubShipMateCloser.mjs"),   // 2026-12-05: the hard ship's mate 100 m off against 150 m off, at 250 m ahead
    takeSubShipMateShort: () => import("./takeSubShipMateShort.mjs"),   // 2026-12-05: the hard ship's mate 200 m ahead against 250 m ahead, at 150 m off
    takeSubShipMateTight: () => import("./takeSubShipMateTight.mjs"),   // 2026-12-05: the hard ship's mate 100 m off against 150 m off, at 200 m ahead
    takeSubShipMateShorter: () => import("./takeSubShipMateShorter.mjs"),   // 2026-12-05: the hard ship's mate 150 m ahead against 200 m ahead, at 150 m off
    takeSubShipMateMid: () => import("./takeSubShipMateMid.mjs"),   // 2026-12-05: the hard ship's mate 125 m off against 150 m off, at 200 m ahead
    takeSubShipMateNarrow: () => import("./takeSubShipMateNarrow.mjs"),   // 2026-12-05: the hard ship's mate 110 m off against 125 m off, at 200 m ahead
    takeSubShipMateOpen: () => import("./takeSubShipMateOpen.mjs"),   // 2026-12-05: the hard ship's mate at 100 m off opening to 150 m off near the lead, against a fixed 125 m off
    takeSubShipMateHundred: () => import("./takeSubShipMateHundred.mjs"),   // 2026-12-05: the hard ship's mate at a plain 100 m off against 125 m off, at 200 m ahead
    takeSubShipMateHold: () => import("./takeSubShipMateHold.mjs"),   // 2026-12-05: the hard ship's mate holding 150 m off near the lead even while it hunts, against a fixed 125 m off
    takeSubShipMateHoldAgain: () => import("./takeSubShipMateHoldAgain.mjs"),   // 2026-12-05: the holding mate against 125 m off, flown again on new seeds
    takeSubShipMateHoldVsOpen: () => import("./takeSubShipMateHoldVsOpen.mjs"),   // 2026-12-05: the holding mate against the open-out mate (decides no station in the game)
    takeSubShipPairStation: () => import("./takeSubShipPairStation.mjs"),   // 2026-12-03: where your mate starts in the pair mission -- abeam or ahead, each against astern
    takeSubShipRound6Ship: () => import("./takeSubShipRound6Ship.mjs"),   // 2026-12-02: the sixth co-training's last ship against the hard ship
    takeSubShipScreenRaid: () => import("./takeSubShipScreenRaid.mjs"),   // 2026-12-02: the attacker against the screen raider, against a two-corvette screen
    takeSubShipPoolShip: () => import("./takeSubShipPoolShip.mjs"),   // 2026-12-02: the pooled-ship study, registered: the ship that does not forget against the hard ship
    takeSubShipConvoyAttacker: () => import("./takeSubShipConvoyAttacker.mjs"),   // 2026-12-02: the attacker against the raider, in the convoy fight
    takeSubShipMate: () => import("./takeSubShipMate.mjs"),   // 2026-12-02: the trained-mate study, registered: the hard ship with the trained mate against the default one
    takeSubShipAttacker: () => import("./takeSubShipAttacker.mjs"),   // 2026-12-01: the attacker study, registered: the attacker against the knuckling and the wary sub, as the game's opponent
    takeSubShipPair: () => import("./takeSubShipPair.mjs"),   // 2026-12-01: the pair study, registered: the hard ship alone against the hard ship with a mate
    takeSubShipArmsRace6: () => import("./takeSubShipArmsRace6.mjs"),   // 2026-12-01: the sixth sub-against-ship study, registered: the K-gun co-training's ship and sub against the game's
    takeSubShipHider: () => import("./takeSubShipHider.mjs"),   // 2026-11-30: the hider study, registered: one hedgehog escort against a pair of them
    takeSubShipKgun: () => import("./takeSubShipKgun.mjs"),   // 2026-11-30: the K-gun study, registered: on against off, on the credited and the default hedgehog ship
    takeSubShipArmsRace5: () => import("./takeSubShipArmsRace5.mjs"),   // 2026-11-30: the fifth sub-against-ship study, registered: the third co-training's sub against the trained and the wary sub
    takeSubShipArmsRace4: () => import("./takeSubShipArmsRace4.mjs"),   // 2026-11-30: the fourth sub-against-ship study, registered: the second co-training's round-4 ship, and its rounds
    takeSubShipArmsRace3: () => import("./takeSubShipArmsRace3.mjs"),   // 2026-11-29: the third sub-against-ship study, registered: the trained hedgehog ship, the co-trained ships
    takeSubShipArmsRace2: () => import("./takeSubShipArmsRace2.mjs"),   // 2026-11-29: the second sub-against-ship study, registered: the wary sub, the screen, the trained sub
    takeSubShipArmsRace: () => import("./takeSubShipArmsRace.mjs"),   // 2026-11-29: the sub-against-ship study, registered: the hedgehog against the knuckle, the raider against the screen
    subShipCoTrain: () => import("../../brain/subShipCoTrain.mjs"),   // 2026-11-29: the hedgehog ship trained against the trained, wary and screen subs; and the sub and the ship trained in turn
    subShipTrainer: () => import("../../brain/subShipTrainer.mjs"),   // 2026-11-29: the sub, its numbers trained against the hunter, the hedgehog and the convoy, read on held-out seeds against the raider
    shipHelmTrainer: () => import("../../brain/shipHelmTrainer.mjs"),   // 2026-11-28: the ship's hunter helm, its numbers trained against the plain and the knuckling sub, read on held-out seeds
    subShipDuel: () => import("../../brain/subShipDuel.mjs"),   // 2026-11-28: the sub-against-ship arena, the hand tactician against each class and helm   // 2026-11-27: what the new lighting costs on the rig's card
    splatPack: () => import("../splatPack.mjs"),
};
const FILE = (name) => { const t = String(TOOLS[name]).match(/import\("([^"]+)"\)/)[1]; return path.resolve(HERE, t); };

const [name, ...rest] = process.argv.slice(2);
if (name === "pairs-taken") {
    const { taken } = await import("./pairsTaken.mjs");
    const got = await taken();
    const ranges = (xs) => { const u = [...new Set(xs.map(Number))].sort((p, q) => p - q), out = []; for (const x of u) { const r = out[out.length - 1]; if (r && x === r[1] + 1) r[1] = x; else out.push([x, x]); } return out.map(([p, q]) => (p === q ? `${p}` : `${p}-${q}`)).join(", "); };
    for (const [file, seeds] of (Array.isArray(got) ? got : Object.entries(got))) console.log(`${String(file).padEnd(34)} ${ranges([].concat(seeds))}`);
} else if (!name || !TOOLS[name]) {
    if (name) console.error(`studyCmd: no tool "${name}"`);
    console.log("node tools/ship/studyCmd.mjs <name> [args...]   or   pairs-taken\n  " + Object.keys(TOOLS).join("\n  "));
    process.exitCode = name ? 2 : 0;
} else {
    process.argv = [process.argv[0], FILE(name), ...rest];   // the tool's own test `import.meta.url === pathToFileURL(process.argv[1]).href` now holds: it runs as if called directly
    await TOOLS[name]();
}
