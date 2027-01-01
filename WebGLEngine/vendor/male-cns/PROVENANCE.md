# vendor/male-cns/ — provenance

**Source**: Janelia FlyEM's male-cns connectome, served via Neuprint (https://neuprint.janelia.org).
**Dataset**: `male-cns:v1.0`
**License**: CC-BY-4.0 as declared by the Neuprint server for this dataset. The exact license version
was not independently re-confirmed against Janelia's own publication terms beyond what the server states —
verify before any redistribution wider than this repo's demo use.
**Fetched**: 2026-09-21T13:46:26Z, via a one-time local run of a Neuprint API fetch script
(`POST /api/custom/custom` for a Cypher search + connectivity query, `GET /api/skeletons/skeleton/...
?format=swc` per matched neuron), by the repo maintainer using their own personal Neuprint auth token.
The token was never stored in this repo, committed, or used from within any Claude session — the fetch
ran on the maintainer's own machine, outside the sandboxed environment that requested it, because that
environment's network policy blocks `neuprint.janelia.org` outright.

## Circuit: Giant Fiber Circuit (GFC)

The **Giant Fiber Circuit** (cell types `GFC1`–`GFC4`) — the fly's fast visual/mechanosensory
escape-response pathway. 34 neurons, 313 within-circuit synaptic edges (`:ConnectsTo`, aggregated
`.weight`). Chosen as a small, well-known, visually legible circuit rather than an exhaustive slice
of the ~150k-neuron male-cns connectome.

| type | count |
|---|---|
| GFC1 | 3 |
| GFC2 | 10 |
| GFC3 | 13 |
| GFC4 | 8 |

`giant-fiber-circuit.json` — baked from the raw Neuprint fetch by `tools/maleCnsBake.mjs`. Per neuron:
`bodyId`, `type`, `instance`, `pre`/`post` synapse counts, and its SWC skeleton as parallel flat arrays
(`xyz`, `radius`, `kind` — the SWC structure-identifier column, `parent` — a 0-based index into that
same neuron's own arrays, `-1` for a root point). `edges` is a flat list of `[from, to, weight]` triples
over the same 34 `bodyId`s. Coordinates are in the dataset's native (nm-scale) voxel space, uncentered —
the loader is responsible for centering/scaling for display.

## Circuit: Ellipsoid Body Compass (EPG)

The **E-PG ("compass") neurons** of the central complex — the fly's heading/ring-attractor circuit
(Seelig & Jayaraman 2015 and follow-ups). Each EPG neuron innervates one protocerebral-bridge (PB)
glomerulus and a corresponding ellipsoid-body wedge; as a population they tile the full ring. Fetched
uncapped (`--max-neurons 60` against 50 real matches, so nothing was truncated) after an earlier
40-neuron capped fetch looked anatomically incomplete — that looked like a single-glomerulus slice from
the `instance` labels alone (`EPG(PB08)_*` for every neuron), but checking real skeleton centroids
per `_L1`–`_L8`/`_R1`–`_R8` position on the uncapped fetch shows `(PB08)` is a fixed dataset/schema tag
shared by every core EPG instance, not a literal glomerulus id — the position varies smoothly and
systematically with the `_L#`/`_R#` suffix (a clean arc in x/y across all 16 positions), confirming this
is genuine full-ring coverage, not a truncation artifact.

50 neurons fetched: 46 `EPG` (the core ring, 16 PB-glomerulus positions × 2–4 neurons each, 8 per
hemisphere) + 4 `EPGt` (a distinct tangential subtype at a 9th, anatomically separate PB position —
confirmed by z-centroid, ~26000 vs ~22000 for the core ring). 893 within-fetch synaptic edges.

| type | instance positions | count |
|---|---|---|
| EPG | `(PB08)_L1`–`_L8`, `_R1`–`_R8` | 46 |
| EPGt | `(PB09)_L9`, `_R9` | 4 |

`epg-compass-circuit.json` — baked the same way as the GFC file, same shape, over all 50 fetched
neurons (core ring + tangential). A consumer wiring this circuit's topology into a policy decides for
itself whether to include the 4 `EPGt` neurons or restrict to the 46-neuron core ring.

## Circuit: Mushroom Body (MB)

The **mushroom body** -- where the fly learns associations: Kenyon cells (KC) carry what is sensed, mushroom-body output
neurons (MBON) read them, dopamine neurons (DAN) teach the KC-to-MBON connections, and the APL and DPM neurons feed back
onto the Kenyon cells. Added 2026-11-17 for the backlog's `fly-mushroom-body-data` (a fly brain that learns while it lives).

**This file was NOT fetched the way the two above were.** Its source is the **public release bucket** of the same dataset,
with no token and no Neuprint query: Janelia FlyEM's flat connectome tables at
`gs://flyem-male-cns/v1.0/connectome-data/flat-connectome/`, read over HTTPS from inside a Claude Code session on
2026-11-17 (Neuprint and the bucket were both reachable from that sandbox by then; the bucket needs no credential):

| table | bytes | sha256 |
|---|---|---|
| `body-annotations-male-cns-v1.0-minconf-0.5.feather` | 14,483,314 | `2177e246113e4cfbf1e7772ec37c6da1955ff22e8063d0b1f833101f99a9a3b2` |
| `connectome-weights-male-cns-v1.0-minconf-0.5-traced-only.feather` | 508,025,642 | `9b3beab17bad5f618be3f2c02d3139a8d07b822565919c013f1e5506d93e604b` |

The tables are not in this repo (half a gigabyte). `tools/maleCnsMushroomBody.py` bakes them into
`mushroom-body-circuit.json`; run twice it gives the same bytes. Which cells: every body whose `class` is `Kenyon_Cell`,
`MBON` or `DAN`, and the bodies typed `APL` and `DPM` -- all `Traced`.

| group | count |
|---|---|
| KC | 4,064 (KCg-m 1,342; KCab-s 657; KCab-m 536; KCab-c 488; KCa'b'-ap2 291; KCg-d 206; KCa'b'-m 205; KCa'b'-ap1 199; KCab-p 129; 11 more) |
| MBON | 97 |
| DAN | 340 (PAM 316, PPL1 16, others 8) |
| APL | 2 |
| DPM | 2 |
4,505 cells, 2,266 with the soma on the right and 2,239 on the left.

**What is kept and what is not.** Topology only: no skeletons, no coordinates (the bucket has skeletons for every body if a
page ever wants them). Between these cells there are 1,018,725 connections carrying 2,794,887 synapses; **the file keeps the
101,392 of at least 5 synapses**, the threshold most connectome work uses for a reliable connection. The file's `totals`
holds every pair of groups at every weight and as kept, so what the threshold drops is in the data. It keeps 87 percent of
the KC-to-MBON synapses, 92 percent of DAN-to-MBON, over 99 percent of the APL and DPM loops -- and only 16 to 22 percent of
DAN-to-KC, KC-to-DAN and KC-to-KC, which are mostly many weak connections. A dopamine neuron's teaching role is read from
which MBON compartment it reaches, which is kept.

The licence: the bucket's README states none. The Neuprint server declares CC-BY-4.0 for `male-cns:v1.0`, as recorded at
the top of this file; this is the same dataset version, and the same caution applies -- not re-confirmed against Janelia's
own terms beyond that.

## Circuit: Ring neurons onto the compass neurons (ER > EPG)

The **ring neurons** (ER types) carry what the fly sees into the ellipsoid body, and their connections onto the **compass
(E-PG) neurons** are where, in the animal, the visual scene is tied to the heading -- connections that are plastic (Fisher
et al. 2019, Kim et al. 2019). Added 2026-11-17 for the backlog's `fly-compass-learns`.

**Fetched the way the mushroom body was**: from the same two public release tables (above, with their sizes and sha256),
no token and no Neuprint query. **`tools/maleCnsCompassRing.py`** bakes them into
`ring-compass-circuit.json`; run twice it gives the same bytes. Which cells: every body whose type is a ring neuron's (`ER`
and a digit) and every `EPG` and `EPGt` body.

| group | count |
|---|---|
| RING | 282 (ER1 28, ER2 41, ER3 151, ER4 37, ER5 21, ER6 4) |
| EPG | 50 (46 EPG, 4 EPGt -- the same 50 bodies as `epg-compass-circuit.json`) |
332 cells, 167 with the soma on the left and 165 on the right.

**What is kept and what is not.** Topology only, and only one direction: ring neuron onto compass neuron. At every weight
there are 11,719 such connections carrying 124,264 synapses; **the file keeps the 8,847 of at least 5 synapses**, which
carry 117,073 (94 percent). The wiring is close to all-to-all: 260 of the 282 ring neurons reach a compass neuron, and the
kept connections are 63 percent of every possible ring-to-compass pair -- in the animal, which ring neuron excites which
part of the ring is set by plasticity, not by the wiring. The strongest connection is 75 synapses (an ER4m neuron onto
EPG(PB08)_L4). The licence is the dataset's, as above, with the same caution.

## Circuit: Projection neurons onto the Kenyon cells (ALPN > KC)

The **antennal-lobe projection neurons** (ALPN) carry odours from the antennal lobe's glomeruli to the mushroom body's
**Kenyon cells**: each Kenyon cell takes a few of them through its claws, and that sampling is how an odour becomes a
sparse set of Kenyon cells. Added 2026-11-18 for realistic odours in the mushroom body rounds (Keith: "Let's do all 5").

**Fetched the way the mushroom body was**: from the same two public release tables (above, with their sizes and sha256),
no token and no Neuprint query, read over HTTPS from inside a Claude Code session on 2026-11-18; both tables matched the
sha256 above. **`tools/maleCnsPnKc.py`** bakes them into `pn-kc-circuit.json`; run twice it gives the same bytes. Which
cells: every body whose `class` is `ALPN` (group PN) and every body whose `class` is `Kenyon_Cell` (group KC), the KCs in
exactly the order `mushroom-body-circuit.json` has them. A projection neuron's glomerulus is its type before the first
underscore (`DA1_lPN` -> `DA1`), or none for a multiglomerular type (one starting `M_`).

| group | count |
|---|---|
| PN | 686 (348 in 72 glomeruli, 338 multiglomerular; 343 with the soma on each side) |
| KC | 4,064 (the mushroom body file's) |
4,750 cells.

**What is kept and what is not.** Topology only, and only one direction: projection neuron onto Kenyon cell. At every
weight there are 22,586 such connections carrying 390,928 synapses; **the file keeps the 19,980 of at least 5 synapses**,
which carry 385,887 (99 percent). 271 of the 686 projection neurons reach a Kenyon cell; 3,768 of the 4,064 Kenyon cells
are reached, by a median of 5 projection neurons each and at most 16. The licence is the dataset's, as above, with the
same caution.

## The steering circuit (PFL2, PFL3, DNa02, DNa03) -- fetched another way, 2026-11-15

`cx-steering-circuit.json` was NOT fetched through Neuprint (the sandbox that made it cannot reach
neuprint.janelia.org and holds no token). It was read off the dataset's public flat files:

- directory: `https://storage.googleapis.com/flyem-male-cns/v1.0/connectome-data/flat-connectome/`
  (no token, no sign-in)
- `body-annotations-male-cns-v1.0-minconf-0.5.feather`
  sha256 `2177e246113e4cfbf1e7772ec37c6da1955ff22e8063d0b1f833101f99a9a3b2`
- `connectome-weights-male-cns-v1.0-minconf-0.5-significant-only.feather`
  sha256 `5c536423a62a688e59e7b441f9c04d6272c9a1f017e35814cf561f8c275d9e9e` (25,568,639 rows)

`tools/maleCnsFlatExtract.py` (needs `pyarrow`; reads the two files, embeds nothing) takes the neurons
of the named types and every connection among them, in the shape of the two files above.

**The route was checked against what was already here.** Run with `--check`, the same script
reproduces `giant-fiber-circuit.json` (34 neurons, 313 of 313 edges, every weight the same) and
`epg-compass-circuit.json` (50 neurons, 893 of 893 edges, every weight the same) exactly. So for these
circuits "significant-only" in the flat files is the edge set Neuprint returned.

40 neurons: 12 `PFL2`, 24 `PFL3`, 2 `DNa02`, 2 `DNa03`; 523 edges. Synapses by pathway: PFL2 to DNa03
1,571; PFL3 to PFL3 853; PFL3 to DNa02 736 (every one to the DNa02 of the other `somaSide`); PFL2 to
PFL2 606; DNa03 to DNa02 552; PFL3 to DNa03 468. `brain/helmSteerPolicy-selfcheck.mjs` pins these.

The JSON's `sources.*.file` are the names the files had on the disk that read them
(`body-annotations-v1.0.feather`, `connectome-weights-v1.0-significant-only.feather`,
`body-neurotransmitters-v1.0.feather`); the names above are the bucket's. The sha256 is the same file.

### Transmitter predictions, and two more circuits (same day, same route)

- `body-neurotransmitters-male-cns-v1.0.feather`
  sha256 `95c9289220663abeb3409f3ad9e5a7f8a53f8093f5139d15502cd08da8879621`

With `--neurotransmitters`, each neuron also carries `nt` (the release's `consensus_nt`: a classifier's
PREDICTION from the EM images, pooled over the cell type -- not a measurement) and `ntConfidence`.
`cx-steering-circuit.json` was re-extracted with them; its neurons and edges are unchanged.

`cx-steering-inputs-circuit.json` -- the steering output WITH ITS INPUTS: `EPG` 46, `Delta7` 42
(predicted glutamate), `FC2A` 18, `FC2B` 27, `FC2C` 47, and the 40 neurons above. 220 neurons, 7,981
edges. The 40-neuron file is exactly its sub-circuit.

`lc10-tracking-circuit.json` -- a visual target-tracking pathway: `LC10a` 275, `AOTU019` 2 (predicted
GABA), `AOTU025` 2, `DNa02` 2. 281 neurons, 6,589 edges.

Both are DATA ONLY so far (nothing runs on them). `brain/maleCnsCircuits-selfcheck.mjs` pins all three.

### Where the tracking cells' dendrites are (2026-11-16, same route)

- `syn-partners-male-cns-v1.0-minconf-0.5-significant-only.feather` (2,965,702,122 bytes)
  sha256 `43748c76db13e339e9eeb6f4d56e98aab704a4f7fa8bf3cb916b323000070d04` (124,039,080 rows)

`tools/maleCnsDendritePositions.py` reads every synapse's coordinates from it and writes
`lc10-positions.json`: for each of the 275 `LC10a` cells, the median place of its dendrite's input sites
(the inputs far from the type's output region; 158,922 of 251,485 sites). Units are the dataset's voxels.
The body annotations give these cells no place in the eye (`assignedOlHex*` is empty for them); this is
the only position the tree has for them. **Which way the sheet maps onto the visual field is not in
this file.** `brain/maleCnsCircuits-selfcheck.mjs` (section 5) pins the file and what it shows.

**Licence, said plainly:** the bucket's own README states no licence. CC-BY-4.0 is what this file
records for the dataset as served by Neuprint; it was NOT re-confirmed for the bucket route.

**Not here:** the eye's own input to LC10a, the other LC10 subtypes, and anything upstream of FC2.

### A small-object pathway: LC11 (2026-11-21, same route; the choice checked against Neuprint)

`lc11-object-circuit.json` -- `LC11` 143 (68 left, 75 right), `AVLP079`, `AVLP080`, `AVLP086` (each predicted
GABA, one a side) and `DNp35` (one a side). 151 neurons, 7,936 edges. Made by `tools/maleCnsFlatExtract.py
--types LC11,AVLP079,AVLP080,AVLP086,DNp35` from the same three flat files as the circuits above.

**How the types were chosen (one rule, stated before anything was built or flown on them):** LC11 is the
small-moving-object cell type (Keith's pick, after `brain/STEALTH_ROUNDS_WIP.md`'s reading of Klapoetke et al.
2017's LC11 imaging). The descending neuron is the one that takes the most of LC11's output, directly and
through one relay: **DNp35**, 2,027 synapses directly (5.8% of its 35,016 input synapses) and the most of any
descending type through a relay. **LC11 barely reaches DNa02**, the tracking circuit's steering neuron (its best
relay, PVLP048, takes 421 synapses from LC11). The relays are the central-brain types taking at least 2,000
synapses from LC11 and giving at least 400 to DNp35: AVLP079, AVLP080, AVLP086. (LC17, LC31a, LPLC1 and LC21 also
relay to DNp35 but are visual projection neurons, other eye cells, and were left out by the rule.) The query
that found them was read through Neuprint's `/api/custom/custom` at `male-cns:v1.0` with the maintainer's token
supplied by the session's network proxy (it never appeared in a file or command line); the numbers were then
re-counted from the flat files, and those are the ones pinned. `brain/maleCnsCircuits-selfcheck.mjs` (section 6)
pins the file. Baked for a policy as `brain/lc11Topology.mjs` (tools/bakeConnectomeTopology.mjs).

**What the wiring shows:** every LC11 cell reaches DNp35 directly, on its own side only; the three GABA relays
feed back onto LC11 (AVLP079 1,792 synapses, AVLP086 595), a loop the LC10a circuit does not have. The body
annotations give LC11 no place in the eye (`assignedOlHex*` empty), as for LC10a.

**Where the LC11 dendrites are:** `lc11-positions.json`, by `tools/maleCnsDendritePositions.py` from the same
per-synapse file as LC10a's (343,904 input sites, 316,652 dendrite). The places of a side lie on a sheet
(spreads about 6,000, 2,900 and 840 voxels), and **DNp35 draws from one end of the sheet's second axis**: with the
axis pointed toward the midline, a cell's synapses onto DNp35 fall along it (correlation -0.71 left, -0.56
right). Which part of the visual field that end is, is not in this data. Pinned by section 7 of the gate.

**Not here:** what DNp35 does in behaviour (not read; this file says nothing about it), the eye's input to LC11,
and the other descending neurons LC11 reaches more weakly (DNp103, DNp09, DNp06 through relays).

### The dark-looming cells LC6 and LC16 (2026-11-22, same route; the routes found through Neuprint first)

`lc6-loom-circuit.json` -- `LC6` 124 (59 left, 65 right), `PVLP151` 4, `DNp103` 2: 130 neurons, 3,407 edges. `lc16-loom-circuit.json` -- `LC16` 182 (88 left,
94 right), `pIP1` 2: 184 neurons, 8,324 edges. Every cell predicted acetylcholine. Made by `tools/maleCnsFlatExtract.py` from the same three flat files.

**Chosen by LC11's rule**, stated before anything flies on them: the descending neuron taking the most of the type's output directly and through one relay -- DNp103
for LC6, pIP1 for LC16 -- and the central-brain relays taking at least 2,000 synapses from the type and giving at least 400 to that neuron: PVLP151 for LC6, none for LC16.

**What the data says, plainly (Keith asked about these as an escape or evade input):** in this release LC6 and LC16 are NOT a second route to the Giant Fiber. Their
direct output onto descending neurons is small -- LC6 2,215 synapses of 77,898, LC16 1,542 of 116,249 -- beside LC4's 33,190 of 144,613 and LPLC2's 24,519 of 186,652,
whose largest descending targets are DNp04 and DNp01 (the Giant Fiber) and DNp103 and DNp01. LC6 is 1.6% of DNp103's input, LC16 3.2% of pIP1's. Neither DNp01 nor the
other Giant Fiber partners appear among their top descending targets. PVLP151's synapses onto DNp103 mostly cross the midline (389 of 406), the first crossing relay in these files.
What DNp103 and pIP1 do in behaviour is not read here and not claimed. Pinned by `brain/maleCnsCircuits-selfcheck.mjs` section 8.

**The loom-response bench (registered, read once, 2026-11-22; `tools/ship/takeLoomBench.mjs`, `brain/loomBench.reading.json`):** over the LC10a/LC11 pathway model (a loom
at a bearing drives one eye's cells at their places; the connectome's signed weights, three steps), BOTH pathways tell the side of a loom IPSILATERALLY in both orientations
of the sheet (LC6 onto DNp103 +0.15 to +0.24, LC16 onto pIP1 +0.37 to +0.49 on the registered index), which the Giant Fiber input model (one bilateral potential) cannot.
PVLP151 does not decide LC6's side: cutting it makes LC6 more ipsilateral (+0.26 to +0.32) -- its crossing synapses pull the other way and lose. The side comes from which
eye a cell is in, not its place (flat arms tell it too); shuffling connections within type flips LC6 contralateral and leaves LC16 no side. A model, hand-set where the
fly's numbers are missing (the drive, sigma, three steps); not a behaviour. The baked modules: `brain/lc6Topology.mjs`, `lc6Synapses.mjs`, `lc6Places.mjs` and LC16's,
re-derived by `brain/maleCnsCircuits-selfcheck.mjs` section 10.

### The Giant Fiber's looming inputs, LC4 and LPLC2 (2026-11-22, same route; for the evade seat's draft registration)

`lc4-loom-circuit.json` -- `LC4` 126 (71 left, 55 right), `DNp04` 2: 128 neurons, 5,485 edges. `lplc2-loom-circuit.json` -- `LPLC2` 185 (94 left, 91 right), `PVLP151` 4,
`DNp01` (the Giant Fiber) 2: 191 neurons, 14,390 edges. Every cell predicted acetylcholine. Made by `tools/maleCnsFlatExtract.py` from the same three flat files.

**Chosen by LC11's rule**, as LC6's and LC16's were: the descending neuron taking the most of the type's output directly and through one relay; relays the central-brain types
taking at least 2,000 synapses from the type and giving at least 400 to it. **LC4: DNp04** (11,597 direct; the Giant Fiber second, 6,362 direct and 4,816 through relays); no
relay passes (PVLP024 takes 6,850 from LC4 but gives DNp04 152). **LPLC2: the Giant Fiber, DNp01, by 65 synapses** (4,862 direct and 2,393 through relays, 7,255, against
DNp103's 5,065 and 2,125, 7,190); relay PVLP151 (6,771 in, 603 out). Said plainly: the rule does NOT give LC4 the Giant Fiber, and gives it LPLC2 only narrowly. LC4 and LPLC2
are visual projection types, so neither is the other's relay, though each feeds the other's descending neuron heavily (LC4 gives DNp01 6,362; LPLC2 gives DNp04 2,552).
PVLP151's synapses onto the Giant Fiber mostly cross the midline (582 of 603), as its synapses onto DNp103 do. Pinned by `brain/maleCnsCircuits-selfcheck.mjs` section 11.
What the evade seat would do with them is a draft: `brain/EVADE_SEAT_REGISTRATION_DRAFT.md`.

**The second loom bench (registered, read once, 2026-11-22; `tools/ship/takeLoomBenchGF.mjs`, `brain/loomBenchGF.reading.json`):** the first bench's model and rules over these
two. Both tell a loom's side IPSILATERALLY in both orientations (LC4 onto DNp04 +0.43 to +0.45, LPLC2 onto the Giant Fiber +0.32 to +0.42); PVLP151 does not decide LPLC2's side
(cut, it is more ipsilateral, as for LC6); places do not matter to the side for either; shuffled, LC4 keeps its side and LPLC2 turns contralateral. All four looming pathways
pinned here tell a loom's side from its own side.

## Contents

- `giant-fiber-circuit.json`, `epg-compass-circuit.json`, `cx-steering-circuit.json`,
  `cx-steering-inputs-circuit.json`, `lc10-tracking-circuit.json`, `lc10-positions.json` — see the circuit sections above.
- `mushroom-body-circuit.json` — see the mushroom body section above (from the public release tables, not Neuprint).
- `ring-compass-circuit.json` — see the ring neurons section above (from the same public release tables).
- `pn-kc-circuit.json` — see the projection neurons section above (from the same public release tables).
- `PROVENANCE.md` — this file.

Re-running the fetch (e.g. for a different circuit, or a refreshed dataset version) uses the same fetch
script and `tools/maleCnsBake.mjs`; neither embeds a token, and both must keep it that way.

## Citation

Janelia FlyEM male-cns connectome, via Neuprint (neuprint.janelia.org), dataset `male-cns:v1.0`.

## The Giant Fiber's inputs, signed and typed -- giant-fiber-input-signs.json (2026-11-30)

`giant-fiber-input-signs.json` holds every input of the two Giant Fibers (DNp01) in the release's significant-only weights, typed, with each input cell's
predicted transmitter fields and proofreading label, and the readings of FOLLOW-UP 1 of `brain/FLY_VISUAL_INPUTS_WIP.md` (registered before any value was read).
**Fetched the way the steering circuit was**: from the public release bucket, no token and no Neuprint query (Neuprint answered 401 to a tokenless query on
2026-11-30, "authentication required ... including public datasets"), read over HTTPS from inside a Claude Code session on 2026-11-30:

| table | bytes | sha256 |
|---|---|---|
| `body-annotations-male-cns-v1.0-minconf-0.5.feather` | 14,483,314 | `2177e246113e4cfbf1e7772ec37c6da1955ff22e8063d0b1f833101f99a9a3b2` |
| `body-neurotransmitters-male-cns-v1.0.feather` | 43,282,834 | `95c9289220663abeb3409f3ad9e5a7f8a53f8093f5139d15502cd08da8879621` |
| `connectome-weights-male-cns-v1.0-minconf-0.5-significant-only.feather` | 502,169,298 | `5c536423a62a688e59e7b441f9c04d6272c9a1f017e35814cf561f8c275d9e9e` |

The annotations and weights tables are the same files (same sha256) as the steering circuit's and the mushroom body's. The tables are not in this repo.
`tools/maleCnsGfInputs.py` bakes them (needs pyarrow); run twice it gives the same bytes. Same licence and caution as the files above.

## What drives the Giant Fiber's inhibitory inputs -- giant-fiber-inhibition.json (2026-11-30)

`giant-fiber-inhibition.json` holds, for every GABAergic and glutamatergic input of the two Giant Fibers, what that cell receives (by type and superclass), and the
readings of FOLLOW-UP 2 of `brain/FLY_VISUAL_INPUTS_WIP.md` (registered before any of it was read). From the same three public tables as
giant-fiber-input-signs.json above (same files, same sha256), no new download; baked by `tools/maleCnsGfInhibition.py` (same bytes on a second run).

## The eye's column lattice and its DRA landmark -- eye-lattice-landmarks.json (2026-11-30)

`eye-lattice-landmarks.json` holds the male-cns side of the lattice calibration (Part 46 of `brain/FLY_RETINOTOPY_RF_WIP.md`, registered before this file was made):
for each side, every Mi1 cell's medulla column (`assignedOlHex1`, `assignedOlHex2`: 886 columns right from 887 cells, 875 left from the 875 of 886 left cells that
have one), and the dorsal rim area (DRA) landmark: for each R7d and R8d cell, the medulla column ROI `ME_<side>_col_x_y` with the most synapses (pre plus post),
its side from the ROI's name (157 cells: 42 columns right, 41 left; 1 cell with no medulla column ROI, listed by id and dropped). **Fetched from Neuprint**
(`POST /api/custom/custom`, dataset `male-cns:v1.0`) from inside a Claude Code session on 2026-11-30, the token supplied by the session's network proxy and never
seen, typed or stored. Made by `tools/maleCnsEyeLattice.py` (read-only). The hex indices are the server's own, NOT converted: Part 46 measured that male-cns's
third hex neighbour is (1, -1), where Zhao et al. 2025's is (1, 1), and the calibration converts. Same licence and caution as the files above.

**Not here:** Zhao et al. 2025's eye map (github.com/reiserlab/eyemap_T4, GPL-3) -- Keith decided 2026-11-30 that derived per-cell angles may be committed,
credited, and none of that repository's files or values. `tools/flyEyemapRead.py` reads it from a clone OUTSIDE this repository and refuses a path inside it.

## The LPLC2 cells' lobula-plate sub-fields, per site -- lplc2-lop-subfields.json (2026-11-30)

`lplc2-lop-subfields.json` holds, for each of the 91 right-side LPLC2 cells of `giant-fiber-visual-retinotopy.json`, every postsynaptic site in the right lobula plate counted
by its layer ROI (`LOP_R_layer_1` to `_4`) and its column ROI (`LOP_R_col_x_y`): 90,278 sites, every one with exactly one layer and one column. It is the data of Part 65 of
`brain/FLY_RETINOTOPY_RF_WIP.md` (registered before it was fetched): Part 1's per-synapse method for all 91 cells instead of 31. **Fetched from Neuprint** (`POST /api/custom/custom`,
dataset `male-cns:v1.0`) from inside a Claude Code session on 2026-11-30, the token supplied by the session's network proxy and never seen, typed or stored. Made by
`tools/maleCnsLplc2Subfields.py` (read-only). Column indices are the server's own, not degrees. Same licence and caution as the files above.

## The left LPLC2 cells' lobula-plate sub-fields, per site -- lplc2-lop-subfields-left.json (2026-12-01)

`lplc2-lop-subfields-left.json` holds, for each of the 94 left-side LPLC2 cells of `giant-fiber-visual-retinotopy.json`, every postsynaptic site in the left lobula plate counted
by its layer ROI (`LOP_L_layer_1` to `_4`) and its column ROI (`LOP_L_col_x_y`): 69,721 sites, every one with exactly one layer and one column. It is the data of Part 89 of
`brain/FLY_RETINOTOPY_RF_WIP.md` (registered before it was fetched): Part 65's rule, the left side. **Fetched from Neuprint** (`POST /api/custom/custom`, dataset `male-cns:v1.0`)
from inside a Claude Code session on 2026-12-01, the token supplied by the session's network proxy and never seen, typed or stored. Made by `tools/maleCnsLplc2Subfields.py --side L`
(read-only; the right file is its default and unchanged). Column indices are the left lobula plate's own, as the server gives them, not degrees. Same licence and caution as the files above.

## The LPi cells presynaptic to the left LPLC2 cells, and where they take input -- lplc2-lpi-inputs-left.json (2026-12-01)

`lplc2-lpi-inputs-left.json` holds, for the 94 left-side LPLC2 cells of `giant-fiber-visual-retinotopy.json`, every presynaptic cell whose type starts with "LPi" with its synapse count
(2,062 LPLC2-LPi pairs, 290 LPi cells), and, for each of those LPi cells, every postsynaptic site in the left lobula plate counted by layer ROI and column ROI (567,358 sites, every one with one
layer and one column). It is the data of Part 93 of `brain/FLY_RETINOTOPY_RF_WIP.md` (registered before it was fetched): Part 67's rule, the left side. **Fetched from Neuprint**
(`POST /api/custom/custom`, dataset `male-cns:v1.0`) from inside a Claude Code session on 2026-12-01, the token supplied by the session's network proxy and never seen, typed or stored. Made by
`tools/maleCnsLplc2LpiInputs.py --side L` (read-only; the right file is its default and unchanged). Column indices are the left lobula plate's own, not degrees. Same licence and caution as the files above.

## The LPi cells presynaptic to the right LPLC2 cells, and where they take input -- lplc2-lpi-inputs.json (2026-11-30)

`lplc2-lpi-inputs.json` holds, for the 91 right-side LPLC2 cells of `giant-fiber-visual-retinotopy.json`, every presynaptic cell whose type starts with "LPi" with its synapse count
(2,284 LPLC2-LPi pairs, 299 LPi cells of 15 types), and, for each of those LPi cells, every postsynaptic site in the right lobula plate counted by layer ROI and column ROI (689,944 sites,
every one with one layer and one column). It is the data of Part 67 of `brain/FLY_RETINOTOPY_RF_WIP.md` (registered before it was fetched). **Fetched from Neuprint** (`POST /api/custom/custom`,
dataset `male-cns:v1.0`) from inside a Claude Code session on 2026-11-30, the token supplied by the session's network proxy and never seen, typed or stored. Made by
`tools/maleCnsLplc2LpiInputs.py` (read-only). Column indices are the server's own, not degrees. Same licence and caution as the files above.

## The inhibition onto LPLC2 and LC4 themselves -- lc-inhibition.json (2026-12-05)

`lc-inhibition.json` holds, for every LPLC2 cell (185) and every LC4 cell (126) of both sides, every `ConnectsTo` row onto it: whole for the presynaptic cells whose `consensusNt` is GABA or
glutamate (the cell, its type and transmitter, the target, the weight, and the weight in the lobula, the lobula plate and elsewhere from the row's `roiInfo`), and summed by presynaptic type,
transmitter and superclass for the rest; and, for the inhibitory types FOLLOW-UP 3 asks about, every input they receive summed by presynaptic type and superclass. It is the data of FOLLOW-UP 3
of `brain/FLY_VISUAL_INPUTS_WIP.md` (registered before it was fetched). **Fetched from Neuprint** (`POST /api/custom/custom`, dataset `male-cns:v1.0`) from inside a Claude Code session on
2026-12-05, the token supplied by the session's network proxy and never seen, typed or stored. Made by `tools/maleCnsLcInhibition.py` (read-only). The first write kept every row whole (17 MB); it
was rewritten in this compact form by the tool's own `--compact-in-place`, a pure transform, before anything in it was read. sha256 c7fc755a59efb0af99d571ffba0c9bb0850b81240e3c8abbb9ddef62a391928e.
Same licence and caution as the files above.


## The two sides' LPLC2 input counts and proofreading, and a T4/T5 control -- lplc2-reconstruction.json (2026-12-08)

`lplc2-reconstruction.json` holds, for the 91 right and 94 left LPLC2 cells of the committed sub-field files (`lplc2-lop-subfields.json`, `lplc2-lop-subfields-left.json`), each cell's `post`,
`pre`, `upstream`, `size`, `status`, `statusLabel` and `somaSide`, and its `roiInfo` post in `LOP(R)`, `LOP(L)`, `LO(R)` and `LO(L)` (null where absent); for every T4a, T4b, T4c, T4d, T5a, T5b,
T5c and T5d cell (13,580), `[bodyId, type index, LOP(R) post, LOP(L) post]` (0 where absent); and the dataset's own `post` and `pre` totals for those four ROIs. It is the data of Part 127 of
`brain/FLY_RETINOTOPY_RF_WIP.md` (registered before it was fetched). **Fetched from Neuprint** (`POST /api/custom/custom`, dataset `male-cns:v1.0`) from inside a Claude Code session on
2026-12-08 (UTC), once, the token supplied by the session's network proxy and never seen, typed or stored. Made by `tools/maleCnsLplc2Reconstruction.py` (read-only), which printed only the counts
above; committed before anything in it was read. sha256 935162dd38aa21ce11fdd4c3c2699a7f16f696b8cd78b9587d5a7ca50c88c715. Same licence and caution as the files above.

## The T4 and T5 cells' proofreading status -- t4t5-status.json (2026-12-08)

`t4t5-status.json` holds, for every T4a to T5d control cell of `lplc2-reconstruction.json` (13,580, sorted by bodyId), its `status` and `statusLabel`, as indices into the file's own lists
(1 status value and 3 labels, null kept as a list entry). It is the data of Part 129 of `brain/FLY_RETINOTOPY_RF_WIP.md` (registered before it was fetched). **Fetched from Neuprint**
(`POST /api/custom/custom`, dataset `male-cns:v1.0`) from inside a Claude Code session on 2026-12-08 (UTC), once, the token supplied by the session's network proxy and never seen, typed or stored.
Made by `tools/maleCnsT4T5Status.py` (read-only), which printed only the counts above; committed before anything in it was read. sha256
daa64b0272e1929d456560e229bac7f55f95846159a82b9c5046a1d1008e53aa. Same licence and caution as the files above.

## The escape-direction circuit (LC4, DNp01, DNp02, DNp04, DNp11) -- fly day stage 7, 2026-12-22, the same route

`lc4-direction-circuit.json` was read off the same two public flat tables as `cx-steering-circuit.json` (above).
They were fetched by hand with `curl` into a new, empty directory outside the repository:
- `body-annotations-male-cns-v1.0-minconf-0.5.feather`: 14,483,314 bytes, sha256 `2177e246113e4cfbf1e7772ec37c6da1955ff22e8063d0b1f833101f99a9a3b2`, the same file as above
- `connectome-weights-male-cns-v1.0-minconf-0.5-significant-only.feather`: 502,169,298 bytes, sha256 `5c536423a62a688e59e7b441f9c04d6272c9a1f017e35814cf561f8c275d9e9e`, the same file as above

`tools/flyDayDirectionFetch.mjs` hashed both tables. It then ran `tools/maleCnsFlatExtract.py` twice (`python3 -I`, pyarrow 27.0.0) with the types `LC4`, `DNp01` (the Giant Fiber), `DNp02`, `DNp04` and `DNp11`. The two runs gave the same circuit but for their `fetchedAt`. Its record is `brain/flyDay-stage7.fetch.json`.

The extract's own line: 134 neurons (`LC4` 126, `DNp01` 2, `DNp02` 2, `DNp04` 2, `DNp11` 2), 5,938 edges among them, of 25,568,639 rows read.

It is the data that A Day in the Life's stage 7 tests (`brain/FLY_DAY_DEMO_WIP.md` section 15), and it was committed **UNREAD**. No synapse count between an LC4 cell and a descending neuron was read or summed before the registered run; the reader (`tools/flyDayStage7Agg.mjs`) reports them. Only the extract's own line above (its neurons by type and its edge count) was seen.

## The ear's first synapse (Johnston's organ, the song relay aPN1, the Giant Fiber) -- ear-circuit.json, fly day stage 12a, 2026-12-23, the same route

`ear-circuit.json` was read off three of the same public flat tables (above). Each was fetched by hand with `curl` into a new, empty directory outside the repository: the annotations before
section 21 was registered (for 21.1's count of cells), the other two after the build was committed (1d655271a):
- `body-annotations-male-cns-v1.0-minconf-0.5.feather`: 14,483,314 bytes, sha256 `2177e246113e4cfbf1e7772ec37c6da1955ff22e8063d0b1f833101f99a9a3b2`, the same file as above
- `connectome-weights-male-cns-v1.0-minconf-0.5-significant-only.feather`: 502,169,298 bytes, sha256 `5c536423a62a688e59e7b441f9c04d6272c9a1f017e35814cf561f8c275d9e9e`, the same file as above
- `body-neurotransmitters-male-cns-v1.0.feather`: 43,282,834 bytes, sha256 `95c9289220663abeb3409f3ad9e5a7f8a53f8093f5139d15502cd08da8879621`, the same file as above

`tools/flyEarFetch.mjs` hashed the three tables. It then ran `tools/maleCnsEarExtract.py` twice (`python3 -I`, Python 3.13.18, pyarrow 27.0.0) with the prefixes `JO-` and `pC1_` and the types
`CB1078`, `CB1542`, `SAD051_a` and `SAD051_b` (the song relay, aPN1), `DNp01` (the Giant Fiber), `AMMC-A1`, `AVLP761m`, `AVLP762m` and `AVLP763m` (vPN1), and `DNa02`. The two runs gave the same
circuit but for their `fetchedAt`. The circuit's sha256 is `ef3fe6370ebad6dab4c2f99a059f6f710331a5b2b79e0cc6c369efd5c2128e76`; its record is `brain/flyDay-stage12a.fetch.json`.

The extract's own line: 865 neurons (`JO-` 672, `pC1_` 148, `CB1078` 8, `CB1542` 2, `SAD051_a` 7, `SAD051_b` 7, `DNp01` 2, `AMMC-A1` 6, `AVLP761m` 4, `AVLP762m` 5, `AVLP763m` 2, `DNa02` 2),
10,483 edges among them, of 25,568,639 rows read. The song relay's four types have 24 cells there, where section 21 expected 17 (see its 21.8).

It is the data that A Day in the Life's stage 12a tests (`brain/FLY_DAY_DEMO_WIP.md` section 21), and it was committed **UNREAD**. No synapse count among its cells was read or summed before the
registered read; the reader (`tools/flyDayStage12aAgg.mjs`) was committed before the fetch. Only the extract's own line above was seen. Same licence and caution as the files above.

## Where the Johnston's organ cells' synapses go -- jo-outputs.json, fly day stage 12a′, 2026-12-23, the same route

`jo-outputs.json` was read off the same three public flat tables as `ear-circuit.json` (above), fetched by hand for stage 12a. They were not fetched again. `tools/flyJoOutFetch.mjs` hashed them, and all three were the files above:
- `body-annotations-male-cns-v1.0-minconf-0.5.feather`: 14,483,314 bytes, sha256 `2177e246113e4cfbf1e7772ec37c6da1955ff22e8063d0b1f833101f99a9a3b2`
- `connectome-weights-male-cns-v1.0-minconf-0.5-significant-only.feather`: 502,169,298 bytes, sha256 `5c536423a62a688e59e7b441f9c04d6272c9a1f017e35814cf561f8c275d9e9e`
- `body-neurotransmitters-male-cns-v1.0.feather`: 43,282,834 bytes, sha256 `95c9289220663abeb3409f3ad9e5a7f8a53f8093f5139d15502cd08da8879621`

The fetch then ran `tools/maleCnsJoOutExtract.py` twice (`python3 -I`, Python 3.13.18, pyarrow 27.0.0; 2.217 s and 2.275 s) with the prefix `JO-`. It keeps every row of the weights table whose presynaptic body is a JO cell, whatever the target, and writes each target with its annotation. The two runs gave the same file but for their `fetchedAt`. The file is 1,302,235 bytes, sha256 `b2237f203b556202571f85ac33f14a331f863e433491d042edff39b3d236a413`; its record is `brain/flyDay-stage12a-jo.fetch.json`.

The extract's own line: 672 cells (`JO-`), 51,059 edges out of them onto 3,282 targets (0 not in the annotations), of 25,568,639 rows read.

It is the data that A Day in the Life's stage 12a′ tests (`brain/FLY_DAY_DEMO_WIP.md` section 23), and it was committed **UNREAD**. No synapse count in it was read or summed before the registered read; the reader (`tools/flyDayStage12aJoAgg.mjs`) was committed before the fetch. Only the extract's own line above, the fetch's printed hashes, and the record's versions, hashes and times were seen. Same licence and caution as the files above.

## Every input row of the two Giant Fibers, with each input's own input -- gf-two-step.json, fly day stage 12a″, 2026-12-24, the same route

`gf-two-step.json` was read off the same three public flat tables as `ear-circuit.json` and `jo-outputs.json` (above), fetched by hand for stage 12a. They were not fetched again. `tools/flyGfTwoStepFetch.mjs` hashed them, and all three were the files above:
- `body-annotations-male-cns-v1.0-minconf-0.5.feather`: 14,483,314 bytes, sha256 `2177e246113e4cfbf1e7772ec37c6da1955ff22e8063d0b1f833101f99a9a3b2`
- `connectome-weights-male-cns-v1.0-minconf-0.5-significant-only.feather`: 502,169,298 bytes, sha256 `5c536423a62a688e59e7b441f9c04d6272c9a1f017e35814cf561f8c275d9e9e`
- `body-neurotransmitters-male-cns-v1.0.feather`: 43,282,834 bytes, sha256 `95c9289220663abeb3409f3ad9e5a7f8a53f8093f5139d15502cd08da8879621`

The fetch then ran `tools/maleCnsGfTwoStepExtract.py` twice (`python3 -I`, Python 3.13.18, pyarrow 27.0.0; 3.454 s and 3.552 s) with the type `DNp01`. It keeps every row of the weights table onto a Giant Fiber, writes each input with its annotation and transmitter, and sums each input's own input over the whole table (a second pass). The two runs gave the same file but for their `fetchedAt`. The file is 262,357 bytes, sha256 `fd1e6813c88e94749e332b7ace96e840e554d206276e803ec36905f142816460`; its record is `brain/flyDay-stage12a-two.fetch.json`.

The extract's own line: 2 Giant Fibers (`DNp01`), 1455 rows onto them from 1261 inputs (0 not in the annotations), each input's own input summed, of 25,568,639 rows read twice.

It is the data that A Day in the Life's stage 12a″ tests (`brain/FLY_DAY_DEMO_WIP.md` section 24), and it was committed **UNREAD**. No synapse count in it was read or summed before the registered read; the reader (`tools/flyDayStage12aTwoAgg.mjs`) was committed before the fetch (cc1f5f4a5). Only the extract's own line above, the fetch's printed hashes, and the record's versions, hashes and times were seen. Same licence and caution as the files above.

## Every output row of the two Giant Fibers, and of the PSI cells they reach -- gf-outputs.json, fly day stage 16, 2026-12-25, the same route

`gf-outputs.json` was read off the same three public flat tables as `ear-circuit.json`, `jo-outputs.json` and `gf-two-step.json` (above). **They were fetched again** for this stage: the copy stages 12a to 12a″ used was no longer on the machine (the note says so first, `brain/FLY_DAY_DEMO_WIP.md` 29.1), so about 560 MB was downloaded once more from the same bucket, with no token and no sign-in. `tools/flyGfJumpFetch.mjs` hashed all three, and each was byte for byte the file above:
- `body-annotations-male-cns-v1.0-minconf-0.5.feather`: 14,483,314 bytes, sha256 `2177e246113e4cfbf1e7772ec37c6da1955ff22e8063d0b1f833101f99a9a3b2`
- `connectome-weights-male-cns-v1.0-minconf-0.5-significant-only.feather`: 502,169,298 bytes, sha256 `5c536423a62a688e59e7b441f9c04d6272c9a1f017e35814cf561f8c275d9e9e`
- `body-neurotransmitters-male-cns-v1.0.feather`: 43,282,834 bytes, sha256 `95c9289220663abeb3409f3ad9e5a7f8a53f8093f5139d15502cd08da8879621`

The fetch then ran `tools/maleCnsGfOutputsExtract.py` twice (`python3 -I`, Python 3.13.18, pyarrow 27.0.0; 2.888 s and 3.282 s) with the type `DNp01` and the via key `PSI`. It keeps every row of the weights table OUT of a Giant Fiber (12a″'s file keeps the rows into them), writes each target with its annotation, the weights' `type_post`, its predicted transmitter and its own input summed over the whole table, and then every row out of the targets whose type matches the via key, with those targets' annotations -- three passes over the table, a record batch at a time. The two runs gave the same file but for their `fetchedAt`. The file is 161,940 bytes, sha256 `07f3e9e3b64861626163d728e549b5086fcac8611d51ec1be591ccd9842b1d6d`; its record is `brain/flyDay-stage16.fetch.json`.

The extract's own line: 2 Giant Fibers (`DNp01`), 655 rows out of them onto 548 targets (0 not in the annotations); 2 via cells (`PSI`) with 289 rows onto 258 targets, of 25,568,639 rows read three times.

It is the data that A Day in the Life's stage 16 tests (`brain/FLY_DAY_DEMO_WIP.md` section 29), and it was committed **UNREAD**. No synapse count in it was read or summed before the registered read; the reader (`tools/flyDayStage16Agg.mjs`) was committed before the fetch (c5e166eba). Only the extract's own line above, the fetch's printed hashes, and the record's versions, hashes and times were seen. Same licence and caution as the files above -- and one more: these weights are CHEMICAL synapses, while the classic Giant Fiber route to the jump muscle is a mixed synapse, so no count here can see its electrical half.

## Where the wind cells of the Johnston's organ send -- wind-outputs.json, fly day stage 17a, 2026-12-25, the same route

**This entry was left out when the file was committed (86b79b548, 2026-12-25) and written on 2026-12-26,** from the record that was committed with it. `wind-outputs.json` was read off the same three tables as `gf-outputs.json` (above), the copy fetched for stage 16. `tools/flyWindAntFetch.mjs` hashed them, and all three were the files above.

The fetch then ran `tools/maleCnsWindExtract.py` twice (`python3 -I`, Python 3.13.18, pyarrow 27.0.0; 4.296 s and 4.426 s) with the wind prefixes `JO-C` and `JO-E`, the hearing prefixes `JO-A` and `JO-B`, the target `DNa02` and the reported types `PFL3`, `hDeltaC`, `hDeltaK` and `WPN`. The two runs gave the same file but for their `fetchedAt`. The file is 496,972 bytes, sha256 `d6cd2f2d914740f1e1c49d2e0d91dc0c6d9d6607628427d6749edc5f4bf03fb3`; its record is `brain/flyDay-stage17.fetch.json`.

It is the data that A Day in the Life's stage 17a tests (`brain/FLY_DAY_DEMO_WIP.md` section 30). It was committed **UNREAD**, after its reader (`tools/flyDayStage17Agg.mjs`, 74fa076bb). Same licence and caution as the files above.

## The taste cells, the proboscis motor neuron MN9 and the scale of a synapse -- taste-circuit.json, fly day stage 19a, 2026-12-26, the same route

`taste-circuit.json` was read off the same three tables as `gf-outputs.json` and `wind-outputs.json` (above), the copy fetched for stage 16. They were not fetched again. `tools/flyTasteFetch.mjs` hashed all three, and each was byte for byte the file above:
- `body-annotations-male-cns-v1.0-minconf-0.5.feather`: 14,483,314 bytes, sha256 `2177e246113e4cfbf1e7772ec37c6da1955ff22e8063d0b1f833101f99a9a3b2`
- `connectome-weights-male-cns-v1.0-minconf-0.5-significant-only.feather`: 502,169,298 bytes, sha256 `5c536423a62a688e59e7b441f9c04d6272c9a1f017e35814cf561f8c275d9e9e`
- `body-neurotransmitters-male-cns-v1.0.feather`: 43,282,834 bytes, sha256 `95c9289220663abeb3409f3ad9e5a7f8a53f8093f5139d15502cd08da8879621`

**It also holds computed numbers of a second animal.** The scale and the comparison need the female's brain, so the fetch read three FlyWire files that are on this machine and are **not in this repository** (`brain/FLYSIM_REVIEW.md` says why):
- `Connectivity_783.parquet`: 100,804,642 bytes, sha256 `efeb23fb99098e9c390f6869969b2a121a2ee92c833cfc45ecb2c1d8e1af0347`
- `Completeness_783.csv`: 3,327,347 bytes, sha256 `bbb847a4cc2caaa7a16349722d220c087317b946d148d4d592d94d250617a311`
- `Supplemental_file1_neuron_annotations.tsv`: 31,720,298 bytes, sha256 `b214970b55d2fbe0853bba536fdcb9e28730f4eb7ab06f600491df795da683cd`

Of hers the file holds type names, counts and computed numbers only: not one neuron id and not one connection. Cite, for those: Shiu et al. 2024 (the first two files), and for FlyWire v783 and its annotations Dorkenwald et al. 2024, Schlegel et al. 2024, Matsliah et al. 2024, Berg et al. 2026 and Tastekin et al. 2026.

The fetch then ran `tools/maleCnsTasteExtract.py` twice, both at once (`python3 -I`, Python 3.13.18, numpy 2.5.3, pyarrow 27.0.0; 13.009 s and 13.35 s), with section 31.2's rules as `brain/flyTaste.mjs` states them. The two runs gave the same file but for their `fetchedAt`, and the same graph. The file is 264,601 bytes, sha256 `1f1db2333d7339fc5897f3e45ab497571cafb0ced43b4b08a4147bb48b268bb7`; its record is `brain/flyDay-stage19.fetch.json`. The graph (every edge between two of his bodies with a superclass, 206,647,752 bytes, sha256 `c3429a41188fc932a3e2efebb8081958ab9e23761654947dc267646bc69ec604`) is too big for the repository and stays outside it.

The extract's own line: 211577 bodies, 166700 with a superclass, 146271 of the brain; 25568639 weight rows read, 25560079 between two classed bodies, 21868526 in the brain; hers: 138639 neurons, 15091983 connections.

It is the data that A Day in the Life's stage 19 tests (`brain/FLY_DAY_DEMO_WIP.md` section 31), and it was committed **UNREAD**. No taste cell, motor neuron, sum or scale in it was read before the registered read; the reader (`tools/flyDayStage19aAgg.mjs`) was committed before the fetch (d696b805a). Only the extract's own line above, the fetch's printed hashes, and the record's versions, hashes and times were seen. Same licence and caution as the files above.

## What feeds LPLC2's inputs -- lplc2-drives.json (2027-01-01)

`lplc2-drives.json` holds, for the 185 LPLC2 cells, their input synapses by type, transmitter (`consensus_nt`) and superclass, and for each of the 41 optic-lobe types with at least 0.25 % of them, all its cells' input synapses by type. Built once by
`tools/maleCnsLplc2Drives.py` from the public flat tables (significant-only weights, annotations, transmitters; their sha256 are in the file and in the tool), which are not in the repository. Read by `brain/lplc2Drives.mjs` (Parts 207 and 208 of `brain/FLY_RETINOTOPY_RF_WIP.md`).
Transmitters are predictions and counts are not strengths. Same licence and citation as the files above (CC-BY-4.0, Janelia FlyEM male-cns:v1.0).

## The song cells, the wing motor neurons and the paired commands -- song-circuit.json, fly day stage 18, 2026-12-31, the same route

`song-circuit.json` (`tools/flySingCells.py`) holds names only: body numbers, types, sides and transmitters, off the same `body-annotations` and `body-neurotransmitters` tables as `taste-circuit.json` (their sha256 are in the file and equal that file's). It holds 32 song cells (pIP10, pMP2, dPR1, TN1a_a to TN1a_i, hg1 MN, ps1 MN), the 67 wing motor neurons (`vnc_motor`, subclass `wm`) and 384 `descending_neuron` types with one body on each side. Which synapses join them stays in the release: the run reads the graph `tools/flyTasteFetch.mjs` left, by its sha256. The names of the song types and motor neurons are the release's own. CC BY 4.0, as above.

## The cells of his song command -- song-cut.json, fly day stage 18b, 2026-12-31, cut from the taste round's graph

`song-cut.json` (`tools/flySingCut.mjs`) holds 310 bodies and the 14,736 pairs of synapse counts between them: every body that fired in any of 40 one-second trials of Shiu et al.'s model with pIP10 driven at 150 Hz (30 with nothing silenced, 10 with dPR1 silenced), and the pIP10, pMP2, dPR1, TN1A and wing motor neurons of `song-circuit.json` whether they fired or not. The counts carry the sign of the release's transmitter prediction, as in `taste-circuit.json`, and come from the graph `tools/flyTasteFetch.mjs` left (its sha256 is in the file). It is what fires in the model when that one command is driven, not a song circuit anybody has traced. CC BY 4.0, as above.
