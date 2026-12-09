// WebGLEngine/render/xmasPack-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// The gate for render/xmasPack.mjs's pure half: which node of the Christmas pack plays which part. The pack itself is never in the tree (GPU_Assets/xmas/ is git-ignored), so the rows hold the
// rules against THE PACK'S OWN NODE NAMES, written out below as a fixture (read from the file Keith downloaded, 2026-12-08: names only, no geometry), and, on a box that HAS the download, against
// the file itself -- reported, not failed, where it is absent.
// Run: node render/xmasPack-selfcheck.mjs      (~50 ms)
//
// SABOTAGED 2026-12-08, each restored after:
//   X1 no CONTAINER rule (a _GRP node can be a part)          -> 3 red
//   X2 no SKIP rule (the train and the ornaments are visited)   -> 3 red
//   X3 the sack's role removed (the GiftSack falls to gift)     -> 3 red
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as X from "./xmasPack.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
let fails = 0;
function ok(name, cond, detail) { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); if (!cond) fails++; }
function report(name, detail) { console.log(`  ----  ${name}   ${detail}`); }

// the pack's tree, names only, as the downloaded GLB holds it (the mesh children are each part's "<name>_WBA_MAT_Christmas_Atlas_0")
const leaf = (name) => ({ name, children: [{ name: `${name}_WBA_MAT_Christmas_Atlas_0`, children: [] }] });
const PACK_TREE = { name: "", children: [{ name: "Sketchfab_model", children: [{ name: "WBA_Christmas_Pack_AllAssets.fbx", children: [{ name: "RootNode", children: [{ name: "WBA_ChristmasPack_GRP", children: [
    { name: "WBA_Characters_GRP", children: ["Santa", "Elf", "Reindeer", "Gingerbread", "Snowman"].map((n) => leaf(`WBA_Character_${n}`)) },
    { name: "WBA_Tree_GRP", children: [{ name: "WBA_Environment_ChristmasTree", children: ["Tree", "Star", "Lights", "Garland", "Ornaments"].map((n) => leaf(`WBA_Environment_ChristmasTree_${n}`)) }] },
    { name: "WBA_Sleigh_GRP", children: [leaf("WBA_Vehicle_SantaSleigh")] },
    { name: "WBA_Train_GRP", children: [{ name: "WBA_Vehicle_Train", children: ["Engine", "GiftCart", "PassengerCart", "Coupler_01", "Coupler_02"].map((n) => leaf(`WBA_Vehicle_Train_${n}`)) },
        { name: "WBA_Track_GRP", children: [leaf("WBA_Track_Kit"), leaf("WBA_Track_Layout")] }] },
    { name: "WBA_Gifts_GRP", children: ["GiftBag_01", "GiftBag_02", "GiftBag_03", "GiftBox_01", "GiftBox_02", "GiftBox_03", "GiftBox_04", "GiftBox_05", "GiftSack"].map((n) => leaf(`WBA_Prop_${n}`)) },
    { name: "WBA_Decorations_GRP", children: ["Prop_CandyCane", "Decoration_BeadGarland", "Decoration_LightString", "Decoration_Baubles", "Decoration_StockingCandyCane", "Decoration_SnowmanOrnament",
        "Decoration_SantaOrnament", "Decoration_StarTopper", "Decoration_Bow"].map((n) => leaf(`WBA_${n}`)) },
] }] }] }] }] };
const EXPECTED = { sleigh: ["WBA_Vehicle_SantaSleigh"], reindeer: ["WBA_Character_Reindeer"], santa: ["WBA_Character_Santa"], snowman: ["WBA_Character_Snowman"],
    tree: ["WBA_Environment_ChristmasTree"], sack: ["WBA_Prop_GiftSack"], gift: ["WBA_Prop_GiftBox_01", "WBA_Prop_GiftBox_02", "WBA_Prop_GiftBox_03", "WBA_Prop_GiftBox_04", "WBA_Prop_GiftBox_05"] };
const namesOf = (t) => Object.fromEntries(Object.entries(t).map(([k, v]) => [k, v.map((n) => n.name)]));

console.log("1. A NAME'S PART");
const cases = [["WBA_Vehicle_SantaSleigh", "sleigh"], ["WBA_Character_Santa", "santa"], ["WBA_Character_Reindeer", "reindeer"], ["WBA_Prop_GiftSack", "sack"], ["WBA_Prop_GiftBox_03", "gift"],
    ["WBA_Prop_GiftBag_01", null], ["WBA_Environment_ChristmasTree", "tree"], ["WBA_Character_Snowman", "snowman"], ["WBA_Character_Elf", null], ["", null], [undefined, null]];
const got = cases.map(([n]) => X.classify(n));
ok("the precedence: 'SantaSleigh' is the sleigh, 'GiftSack' the sack, a gift BOX a present, a gift BAG nothing, an elf nothing, no name nothing", cases.every(([, want], i) => got[i] === want), JSON.stringify(got));

console.log("2. THE PACK'S OWN TREE");
const t = namesOf(X.topLevel(PACK_TREE));
ok("each part is found once, by its own node: sleigh, reindeer, Santa, snowman, tree, sack, five gift boxes", JSON.stringify(t) === JSON.stringify(EXPECTED), JSON.stringify(t));
ok("no group is a part (WBA_Gifts_GRP is not one present of nine), and nothing under the train, the track or the decorations is a part",
    !Object.values(t).flat().some((n) => /_GRP$|Train|Track|Ornament|Decoration/.test(n)));
ok("a part's own children are not parts (the tree's Star, Lights and Ornaments are the tree)", !Object.values(t).flat().some((n) => n.startsWith("WBA_Environment_ChristmasTree_")));
const small = X.topLevel({ name: "", children: [{ name: "Sleigh", children: [{ name: "Sleigh_Runner", children: [] }] }, { name: "MyGroup", children: [{ name: "Present_A", children: [] }] }] });
ok("on another file: a part under a matched part is not visited; a 'group' is searched inside", namesOf(small).sleigh.join() === "Sleigh" && namesOf(small).gift.join() === "Present_A");

console.log("3. THE FIT AND THE CREDIT");
ok("fitScale makes the largest dimension the target, whatever its sign; an empty box is left at 1", X.fitScale([2, -8, 4], 4) === 0.5 && X.fitScale([0, 0, 0], 3) === 1);
ok("the credit names the pack, its author and its licence", X.attribution() === "Stylized Christmas Pack by WillowBoxArt, CC BY 4.0" && X.PACK.licenceUrl.endsWith("/by/4.0/") && X.PACK.url.includes("sketchfab.com"));
ok("the page looks in GPU_Assets/xmas/ only, first under the README's name", X.PACK_FILES.every((f) => f.startsWith("/GPU_Assets/xmas/")) && X.PACK_FILES[0].endsWith("christmas-pack.glb"));
ok("figures keep their own forward; vehicles and animals turn their long side", X.ROLES.filter((r) => r.face === "z").map((r) => r.role).join() === "santa,snowman");
ok("reportLines says what this is", X.reportLines()[0].startsWith("xmasPack:") && X.MAX_TRIANGLES === 600000 && X.CONTAINER.test("WBA_Gifts_GRP") && X.SKIP.test("WBA_Vehicle_Train"));

// the browser half (fitted, loadPack) needs three.js and a page: tools/ship/sleighPage-selfcheck.mjs loads a stand-in pack through sleigh.html and holds what it does; here, that the page calls them
const page = fs.readFileSync(path.join(ENG, "sleigh.html"), "utf8");
ok("sleigh.html loads the pack through loadPack and places every part through fitted (the browser half, graded through the page by sleighPage-selfcheck)",
    /XP\.loadPack\(/.test(page) && /XP\.fitted\(/.test(page) && typeof X.loadPack === "function" && typeof X.fitted === "function");

console.log("4. THE DOWNLOADED FILE, WHERE THIS BOX HAS IT");
const real = X.PACK_FILES.map((f) => path.join(ENG, f)).find((f) => fs.existsSync(f));
if (!real) report("NOT GRADED", "no pack in GPU_Assets/xmas/ on this box (it is a download, never in the tree); sections 1-3 hold the rules against its names");
else {
    const b = fs.readFileSync(real), len = b.readUInt32LE(12), j = JSON.parse(b.subarray(20, 20 + len).toString("utf8"));
    const mk = (i) => ({ name: j.nodes[i].name, children: (j.nodes[i].children || []).map(mk) });
    const tr = namesOf(X.topLevel({ name: "", children: j.scenes[j.scene || 0].nodes.map(mk) }));
    ok(`${path.basename(real)} (${(b.length / 1e6).toFixed(1)} MB): the rules find the same parts in the file as in the fixture`, JSON.stringify(tr) === JSON.stringify(EXPECTED), JSON.stringify(tr));
}

console.log(fails ? `\n${fails} FAIL` : "\nall checks pass");
process.exit(fails ? 1 : 0);
