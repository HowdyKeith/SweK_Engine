// WebGLEngine/tools/ship/pageShelves.mjs -- 2026-12-24 -- TWELVE SHELVES THAT BETWEEN THEM HOLD EVERY PAGE.
//
// pageSections.mjs says which DRAWER a page is in, a drawer holds fifteen, and naming a drawer is Keith's call; so 210 of 546 pages were in none and could only be found by name.
// A shelf is the coarser question a visitor asks first ("something to play", "my house"). It is not a second drawer registry: a page in a drawer takes its shelf FROM the drawer,
// and only a page in no drawer is typed here. buildPageIndex.mjs writes it as `s`; server.html (ui/frontDoor.mjs) and page-index.html read it. Gate: tools/ship/frontDoor-selfcheck.mjs.
"use strict";
import { SECTIONS, RECENT_ID } from "./pageSections.mjs";

export const SHELVES = Object.freeze([
    { id: "play", icon: "\u{1F3AE}", label: "Games", drawers: ["gametheory"] },
    { id: "avatars", icon: "\u{1F642}", label: "Avatars & faces", drawers: ["avatars", "avatars2", "face"] },
    { id: "worlds", icon: "\u{1F30A}", label: "Worlds, sea & sky", drawers: ["racing", "towns", "skysea"] },
    { id: "space", icon: "\u{1F680}", label: "Space & flight", drawers: ["endlesssky", "ev", "flightsim", "spacecombat"] },
    { id: "brains", icon: "\u{1F9E0}", label: "Brains & AI", drawers: ["brain", "flybrain"] },
    { id: "physics", icon: "\u{269B}\u{FE0F}", label: "Physics & maths", drawers: ["physicslab", "sampling", "optics", "cosmic", "em", "discretise", "boundaries", "matter", "box3d", "fluidgpu", "celltrack"] },
    { id: "render", icon: "\u{2728}", label: "Graphics", drawers: ["voxels", "spritestack", "rendertsl", "renders", "renders2", "blobs", "webgpu", "slugtext", "toroidal", "rtx", "fsr", "denoiser"] },
    { id: "make", icon: "\u{1F3A8}", label: "Make & media", drawers: ["youtubes"] },
    { id: "home", icon: "\u{1F3E0}", label: "Home & phones", drawers: ["smarthome"] },
    { id: "share", icon: "\u{1F517}", label: "Peers & sharing", drawers: ["nearshare"] },
    { id: "work", icon: "\u{1F4BC}", label: "Work & web", drawers: ["petfbi"] },
    { id: "engine", icon: "\u{1F527}", label: "Engine room", drawers: ["systools", "macsystem", "thirdparty"] },
]);

/** The pages in no drawer, and those in Recent New Pages, whose week ends. A page that later gets a drawer takes the drawer's shelf and may stay listed here. */
const TYPED = {
    play: "catch-the-fly town-pinball RobotExpressive asteroids blob-gravity blob-herd bzflag bzflag-info bzflag-test cellular-automata counter-strike jolt-arena living-box muster rocket-league rps spellbook sub-vs-ship3d sprite-raycast mods-library",
    avatars: "town-brain room-scan room-corners room-headset room-fly move-film fly-real avatar-push avatar-server avatarpreview avatarstage blob-avatar blob-selfie blob-stage diorama-composer face openultron-orb shipavatar thead fly-avatar",
    worlds: "alien-plants atlantis-host biome-map-demo boids garden-host little-planet ocean-default ocean-readings ocean-sea ocean-spike office-floor rainbow realterrain sea-host sky snow-deform snow-gpu song-globe voxearth water water-2d weather",
    space: "blueprint cockpit cosmic-web gauges-spacetime nebula-device nebula-live orrery star_gas starfield tactical-scan universe-gpu x4 dock-hazards bomber-city my-town",
    brains: "rain-garden-flight economy fly-brain librechat opengen paramecium predict raycast skillbook uitars trace-truth",
    physics: "backend-physics-check bands beam bell blob-shock box3d box3d-blobs box3d-demo box3d-vs-jolt celltrack-splat celltrack-viewer consistency-fleet csg destructible euler-blast flesh fluid-box3d fluid-rigid-2d gray-scott mc-flesh physics-bench physics-verified predictions slime-mold turing",
    render: "ascii-video cube fire-demo gallery gfx-device gizmo-demo gl-timer-check krbn-compare lights-demo lights-gpu lights-three render-review splat-gpu splat_viewer sprite-stack sprite-stack-adapters sprite-stack-adapters-standalone sprite-stack-lab sprite-stack-table sprite-stack-ties sprite-stack-tight sprite-stack-world tsnc-demo voxel-mesh zoom-blur indexPlus",
    make: "AudioLab asset-library asset-studio asset2voxels assets-ingest comic-parallax comic-translate comic-voxel-blob comic-voxel-fire comic-voxel-physics comic-voxel-water comics glb_viewer immich pdf-extract scene-view sfx spritemesh svg-forge tts dictation view voxel-photo-cube wallpaper youtube-export",
    home: "ball-alerts board cams cloudedge control govee hub macrodroid panels phone push2run shield-apps shield-display spacedesk xbox",
    share: "android-peer clients connect fabric hosting ios-peer join netcheck spectator steamdeck-peer",
    work: "camoufox composer doc excel grammar huly maigret markdown-tools outlook-rules scrape scrapling social trader trading tradingfloor webwright kaggle-config",
    engine: "arch-diagram benchmark bridge codemap credits debug devtools doctor graph_viewer health index lineage login odometer orbs panel-gauge play report runtimes server servicesdash showcase terminal universal-viewer verify wasm-bench wasm-demo wasm-sandbox writeup",
};
/**
 * 2026-12-24 -- what a page is, for the pages that cannot say it themselves: eight sprite-stack pages are held byte for byte to the measurements made on them (docs/sprite-stacking.md, the
 * spriteStackL, M and P gates), so a demo:desc written into them reads as a changed experiment. Each line was written by hand after reading the page. A page's own demo:desc wins.
 */
export const TYPED_DESC = new Map(Object.entries({
    "sprite-stack-adapters-standalone.html": "The sprite stack speed test as one file you can save and open from disk.",
    "sprite-stack-adapters.html": "Tests how many sprite stacks this graphics card can draw.",
    "sprite-stack-lab.html": "Five small experiments with sprite stacks, pictures piled up to look solid.",
    "sprite-stack-table.html": "A pinball-like table drawn as sprite stacks.",
    "sprite-stack-ties.html": "A quick eye test: which of two moving pictures flickers?",
    "sprite-stack-tight.html": "Sprite stacks cut close to their shape, with what that saves.",
    "sprite-stack-world.html": "A small world drawn as sprite stacks and as ordinary models, to compare.",
    "sprite-stack.html": "A voxel model drawn as a pile of flat slices that looks solid."
}));
export const TYPED_SHELF = new Map(Object.entries(TYPED).flatMap(([id, names]) => names.split(" ").map((n) => [n + ".html", id])));
const BY_DRAWER = new Map(SHELVES.flatMap((s) => s.drawers.map((d) => [d, s.id])));

/** The shelf a page is on, or "" when nobody has said, which the gate refuses. */
export function shelfOf(file) {
    const s = SECTIONS.find((x) => x.id !== RECENT_ID && x.pages.includes(file));
    return (s && BY_DRAWER.get(s.id)) || TYPED_SHELF.get(file) || "";
}
