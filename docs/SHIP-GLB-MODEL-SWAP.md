# Battleship .glb model swap -- DESIGN NOTE (2026-11-29), written before code; BUILT the same day (render/shipModelsCore.mjs, render/shipModels3d.mjs, render/shipModelsPanel.mjs; gates render/shipModelsCore-selfcheck.mjs, render/shipModels3d-selfcheck.mjs, tools/ship/battleship3dModels-selfcheck.mjs); a real downloaded warship is the one thing not checked

Asked for by Keith on 2026-11-29: let the ships of battleship3d.html (ABYSS) wear a downloaded .glb, the way the Sub
Aquarium's boats do (docs/SUB-GLB-MODEL-SWAP.md). The dogfight, bomber and space-battleship pages get the same swap in
later rounds, one page per round (tools/ship/nextRounds.mjs: dogfight-glb-model-swap, bomber-glb-model-swap,
space-battleship-glb-model-swap). This note is written BEFORE code, from reading battleship3d.html, render/subModelsCore.mjs,
render/subModels3d.mjs and render/subModelsPanel.mjs. "Found" means read in the code; "unchecked" means not run.

## 1. What the page does today (found)

- Four classes, FLEET_DEF: CARRIER (4 cells), BATTLESHIP (3), CRUISER (3), DESTROYER (2). Each side has one of each.
- `buildShipBody(name, len)` draws a ship as `len` SEGMENT groups, one per board cell, CFG.CELL = 3 apart along the hull's
  local X, centred on the group's origin (segment i at x = (i - (len-1)/2) * 3). The bow is segment 0, at -X (the prow is at
  -L/2 of segment 0). Up is +Y; the keel (the lower box's bottom) is at y -0.25 and the deck at about +0.65. The group sits at
  y 0.30 and is yawed 90 degrees for a ship along the board's Z.
- THE SEGMENTS ARE THE GAME'S PICTURE OF DAMAGE, and a swap must keep them:
  - an enemy ship's materials start at opacity 0 and `revealEnemySeg` sets ONE segment's materials to opacity 1 and lerps
    their colour toward red when that cell is hit;
  - the fleet-status mini view (`buildStatusMinis`, its own `buildShipBody` copy at 0.3 scale) tints a hit segment's
    `emissive` red;
  - setup tints a whole ship's `emissive` green or red for a valid or bad placement;
  - `crackInHalf` reparents the segments into a bow half and a stern half and swings them apart at the break;
  - `endSink` tilts and fades the whole group.
  All of these walk `seg.traverse` / `group.traverse` and change materials IN PLACE, so every segment of every ship needs its
  own materials.

## 2. The design

1. **The procedural ship stays, hidden, as in the sub swap.** A model never replaces the segment groups: inside each
   segment, the procedural meshes are hidden (`visible = false`, kept) and the segment's PIECE of the model is added beside
   them. Everything in section 1 keeps working unchanged, because it walks the same segment groups.
2. **The model is cut into the segments by triangle.** After the model is turned to the ship frame, scaled and placed,
   each triangle goes to the segment whose cell span holds its centroid's x:
   `i = clamp(floor(x / CELL + len / 2), 0, len - 1)`. Adjacent pieces sit exactly where they were, so an intact ship looks
   like the whole model; a hit lights the piece over the hit cell, and a crack in half breaks the model at the cell boundary.
   A segment that receives no triangle is a WARNING (a hit there will show nothing of the model), not a refusal.
3. **Materials are cloned per segment**, and each new mesh takes the state of the segment's procedural meshes at the
   moment it is added: `transparent`, `opacity`, the colour lerp already applied is NOT copied (a model keeps its colours
   until it is hit, then the page's own reveal lerps it), and `castShadow`. So a model that finishes loading while the enemy
   fleet is hidden is hidden too, and one that loads after a cell was hit is shown on that cell.
4. **Frame.** The ship frame is nose -X, up +Y. The picker's facing has the SAME meaning as the sub picker's: yaw 0 means
   the model's nose is along its own +X after the up axis is fixed (`render/subModelsCore.mjs orientationOf`). The ship
   module then turns it 180 degrees about +Y to bring the nose to -X. The up axis choices are the sub's: y, z, -z.
5. **Length and height.** The model is scaled so its longer horizontal side is `len * CELL * 0.98` (the procedural hull's
   length), uniformly. Its bottom goes to the procedural keel (y -0.25), and a DRAFT option (0 to 0.6 of the model's
   scaled height, default 0) lowers it further, so a full-hull model can sit with its underwater hull below the sea.
6. **Classes and store.** One entry per class (CARRIER, BATTLESHIP, CRUISER, DESTROYER) or `default` for every class
   without its own, both fleets alike. The store is the sub store's rules under its own key `swek.shipModels.v1`: a url,
   facing, up axis, name, author, a REQUIRED licence ("unknown" is a statement and is allowed), source url, and the draft.
7. **Loading.** Through `render/subModels3d.mjs defaultLoad` (bytes, gpu/gltfDraco.js, so a Draco .glb loads). Templates
   are cached per url; a failed load does not stick. A ship whose model is not loaded yet, or failed, is drawn procedural.
   The page gets an import map for `three` (the vendored loaders import it bare); the sub page already has one.
8. **Triangle budget.** The sub's numbers (ok 150,000; warn 500,000; refuse over that) per model. Eight ships and four
   minis share one template's triangles on the GPU only if geometry is shared; the cut makes new geometry per ship, so a
   heavy model costs memory per ship: the warn level says so.
9. **The page.** A "ship model (.glb)" panel, collapsed: class, url (or a picked local file for this session), facing, up,
   draft, name, author, licence, source, Assign and Clear, a status line (models / loading / failed per ship), warnings and
   the attribution of every model in use. Assigning re-dresses the ships already on the board and the minis; nothing is
   assigned until the form says so. A `window.__abyss` hook is added for the gate (read-only state and a step).
10. **Rigid.** A model's turrets do not turn; the procedural ones never did either. Nothing changes about the game.

## 3. Choices that are Keith's (defaults taken, said here so they can be changed)

- Both fleets wear the same model per class (the enemy is told apart by its red reveal tint, as today).
- Draft default 0 (a waterline model needs none).
- No hue tint for ships (the sub swap tints boats apart; two fleets of four classes do not need it).

## 4. Gate plan (registered here, before code)

- `render/shipModelsCore-selfcheck.mjs` (pure): the classes and the store's refusals; the ship orientation is the sub
  orientation turned 180 degrees (a model whose nose is +X after the sub rules ends with its nose at -X); the fit length is
  len * 3 * 0.98; the bottom goes to the keel and the draft lowers it by draft * height; the segment of an x, at each cell
  boundary and outside the hull (clamped); the cut's counts and its empty-segment warning; the draft range refused outside
  0..0.6.
- `render/shipModels3d-selfcheck.mjs` (real three.js in node, no browser): on a stand-in ship (segment groups with a
  procedural box each, built in the gate in the page's layout): every procedural mesh hidden and kept; every segment gets
  its piece; the pieces' triangles add up to the model's; every piece's material is its own (no two segments share one);
  the pieces take the segment's opacity and transparency and shadow; the model spans the hull's length, bow at -X; revert
  puts everything back; a refused model leaves the ship untouched; the host loads once per url for many ships, keeps the
  procedural ship on a failed load and retries, and drops a load whose assignment changed.
- `tools/ship/battleship3dModels-selfcheck.mjs` (a real browser; SKIPPED and said without one): battleship3d.html with a
  synthetic .glb assigned to BATTLESHIP and default: all eight ships and the four minis dressed; the enemy's model pieces
  are invisible (opacity 0) until a cell is hit and that cell's piece then shows; the frame differs from the procedural
  frame; a bad url leaves the ships procedural; Clear puts them back; the page boots with no errors and nothing assigned.
- Every new row sabotaged, logged in the gate headers; a mutant that goes 0 red is fixed in the gate.

## 5. Not graded, said plainly

How a real downloaded warship looks (textures, transparency, an origin far from the hull, KHR extensions). That needs a
file from Keith. The synthetic model proves the plumbing, not the taste.
