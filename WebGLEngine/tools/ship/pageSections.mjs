// WebGLEngine/tools/ship/pageSections.mjs
//
// v3227 -- WHICH PAGES LIVE BEHIND WHICH CHIP, IN ONE PLACE.
//
// *** MEASURED, NOT ASSUMED: ARRIVING PAGES HELD 96 OF THE TREE'S 315 PAGES. *** Its own comment calls it "a
// curated front for recent work, not a second directory" and says "when a page stops being recent it drops off
// here" -- and nothing ever had. A flat row of 96 is the pile v2513 built the section to prevent, arriving from
// the other side: not an inbox nobody fills, an inbox nobody empties.
//
// THE MECHANISM WAS ALREADY GENERIC AND NOBODY HAD USED IT FOR THIS. server.html pairs any
// `<button class="gtab" data-tab="X">` in #gaugeTabBar with `<div class="gpanel" data-panel="X">` and toggles
// the pair, so a chip that opens a drawer of related pages needs NO new JavaScript -- only a registry saying
// which pages belong to which chip, and a slot to put them in.
//
// *** THE RENDERER MOVES THE EXISTING ANCHOR, IT DOES NOT REBUILD IT. *** Every page here already has an <a> in
// the Arriving row carrying its label and its hand-written title. Recreating those from this file would put the
// text in two places and guarantee they drift -- the defect this session has found in nine files (MODES), three
// (the gate-file walk) and four (a mesher's liveness). Moving the node means ONE ASSIGNMENT, TWO CONSEQUENCES,
// AND NO SECOND EDIT: it appears in the panel because it left Arriving, not because somebody deleted a line.
//
// v4778 -- A PAGE MAY BE CLAIMED BY MORE THAN ONE SECTION. Keith: "There can be duplicate links in folder buckets."
// The first section in SECTIONS order that claims a page still MOVES its anchor out of Arriving; every later one
// gets a runtime clone of that same node, so the text is still written once and drift is still impossible. What
// stays forbidden: a page claimed twice by ONE section, a claimed page with no Arriving anchor, a drawer over
// MAX_PER_PANEL, and a page both claimed and in UNPLACED. pageSections-selfcheck holds each of those.
//
// TEN PER PANEL IS KEITH'S LIMIT AND pageSections-selfcheck ENFORCES IT. A drawer of 25 is the flat row again
// with a lid on it.

export const SECTIONS = [
    // --- THE BIG PLAYERS. Keith: "roundhouse is part of the Physics Lab Roundhouse AI, a major component of the
    // main physics lab link, so they would be on the same panel together." One subject, one drawer.
    { id: "physicslab", tab: "physicslab", label: "Physics Lab", note: "the lab and the Roundhouse AI that drives it",
      // v3672 -- instrument-bench.html JOINS, and it is one of the THREE PAGES pageReach HAS NAMED AS INVISIBLE
      // FOR DOZENS OF ROUNDS. It belongs here by MECHANISM and not by name: it fetches /instruments/list and
      // /instruments/report, which is instruments.html's own pair, and it exists because 34 of 104 instruments
      // carried page: null -- runnable only by typing a selfcheck path. A FRONT DOOR THAT WAS ITSELF UNREACHABLE.
      // v4031 -- reactor.html JOINS, on the SAME PRECEDENT this section already records for
      // statistical-mechanics.html: an arc's FRONT DOOR belongs with the lab rather than in a drawer of its own.
      // Point reactor kinetics (reactivity, delayed precursors, xenon, scram) is the door onto the nuclear
      // modules, exactly as crystal-diffraction.html is the door onto the diffraction ones. cartpole.html joins
      // on the same reading: LQR/Riccati control, the door onto physics/control/cartPole.mjs, and NOT the GPU
      // Brain drawer the name suggests -- the page mentions no policy, no brain and no /ai/ route at all.
      pages: ["reactor.html", "cartpole.html",
              // v4585 -- lab-home.html is the lab's FRONT DOOR (task 71): one Initiate button, the live strip, the presets
              // with what the Physics AI pulls from; it belongs beside the lab it opens.
              "lab-home.html",
              // v4585 -- gates.html MOVED to System Tools: the gate register is "the record" that drawer's note names,
              // beside gate-plan.html and case-study.html, and lab-home.html took the lab drawer's fifteenth slot.
              "physics-lab.html", "roundhouse.html", "device.html", "models.html",
              "instruments.html", "instrument-bench.html", "catalog.html", "lab-export.html",
              "run-inspector.html", "frugon.html",
              // v3818 -- THE STATISTICAL-MECHANICS DOOR BELONGS WITH THE LAB, not in a thermal drawer of its
              // own. It exists because seven graded modules had no way in at all, which is a LAB problem
              // rather than a physics-topic problem -- the same reasoning that put instrument-bench.html here.
              "statistical-mechanics.html",
              // v3818's reasoning, arriving a second time. structureFactor.mjs and powder.mjs were graded and
              // reachable only by typing a selfcheck path -- A LAB PROBLEM rather than a physics-topic problem,
              // so the door goes with the lab and not into a crystallography drawer of one.
              "crystal-diffraction.html"] },
    // v3328 -- SAMPLING & METHODS, named by Keith. Eleven instruments that are ABOUT HOW YOU MEASURE rather
    // than about a physical system -- samplers, Langevin, HMC benches, consistency, Binder budgets. They filled
    // cosmic, matter and systools to their ten-page cap at v3324 and sat in Arriving with a reason recorded,
    // because A PANEL IS ABOUT SOMETHING and cramming them into "matter" would have made that label a lie.
    //
    // *** IT IS ALSO A SUB-MENU OF THE PHYSICS LAB, WHICH IS THE PART THAT MATTERS. *** Keith: "they would want
    // to be also a sub menu in the physics lab main pane." A method instrument is not a sibling of the lab, it
    // is a VIEW OF THE LAB'S OWN MACHINERY -- so the section declares parentTab, and the lab pane shows it as a
    // drawer within itself rather than a fourteenth panel competing beside it.
    // v3329 -- NO tab OF ITS OWN. v3328 gave this a top-level chip and panel and that was the thing Keith was
    // asking to avoid: a THIRTEENTH BUTTON on a row already carrying twelve, to hold pages that belong to the
    // lab. The section still exists so the mover knows where these pages go -- but its SLOT lives inside the
    // physicslab panel, so the links appear as a group WITHIN the lab and each still opens its own page.
    { id: "sampling", tab: null, parentTab: "physicslab", label: "Sampling & Methods",
      note: "how you measure, rather than what you measure -- samplers, estimators and their answer keys",
      // v3674 -- live-panel.html JOINS, and this drawer's own note is why: "how you measure, rather than what you
      // measure -- samplers, estimators and their ANSWER KEYS". Both panels on that page are estimators carrying a
      // key the estimator is never told -- an FFT peak against the chain's ANALYTIC mode frequency, and dips in
      // |zeta(1/2+it)| against the PUBLISHED zeros. It is not filed under the physics it happens to draw
      // (vibrations, zeta) because what the page is FOR is showing that a panel reads the real computation.
      pages: ["samplers.html", "langevin.html", "diffusion.html", "kuramoto.html",
              "bayes-fit.html", "binder-budget.html", "consistency.html", "floor-atlas.html",
              // v3689 -- external-linalg.html is filed HERE, not under Mac System: this drawer is "how you
              // measure ... and their ANSWER KEYS", and an outside LAPACK reference is exactly an answer key.
              // Mac System lists it too, as a view -- the ownership claim is the one that decides the anchor.
              // v3693 -- ssim-compare.html joins Sampling & Methods for the same reason external-linalg did:
              // this drawer is "how you measure ... and their ANSWER KEYS", and the page's whole subject is that
              // TWO WHOLE-IMAGE NUMBERS CANNOT SEE A LOCAL DEFECT while the map can.
              // v3705 -- curriculum.html joins Sampling & Methods: the drawer is "how you measure ... and their
              // ANSWER KEYS", and this page's entire content is subjects paired with the gate that would decide
              // each one.
              "live-panel.html", "external-linalg.html", "ssim-compare.html", "curriculum.html"] },

    // --- the instruments, split three ways because 25 in one drawer is the flat row with a lid on it
    { id: "optics", tab: "optics", label: "PL: Optics & Imaging", note: "diffraction, interferometry, tomography, reconstruction",
      // v4590 -- splat-probes.html JOINS, from registerResidue's residue sweep: an irradiance-volume/probe bake, a
      // direct sibling of splat-lab.html already here. blob-selfie.html fits the same note ("tomography,
      // reconstruction") but is NOT filed here -- see UNPLACED: it already has a live convenience anchor inside
      // the fluidgpu panel, and claiming it here would give it two anchors, which pageSectionsReport-selfcheck.mjs
      // correctly treats as the defect this whole registry exists to prevent.
      pages: ["fresnel.html", "fresnel-join.html", "diffraction.html", "interferometer.html", "ct.html", "fanbeam.html",
              "tomography.html", "sinogram-gpu.html", "kriging.html", "spatial-agreement.html", "splat-lab.html",
              "splat-probes.html"] },
    { id: "cosmic", tab: "cosmic", label: "PL: Cosmic & Relativity", note: "black holes, orbits, lensing, special functions",
      // v4031 -- lensing.html and stellar.html JOIN, both by SUBJECT rather than by name. Gravitational
      // MICROLENSING is general relativity, so it sits with kerr/geodesic/pulsar and NOT with optics, whose
      // fresnel/diffraction/tomography pages are wave and imaging optics -- a page called "lensing" filed by its
      // name would have landed in exactly the wrong drawer. Lane-Emden POLYTROPES are stellar structure, the
      // same arc as kepler and pulsar.
      // v4590 -- cosmic-web.html fits this drawer by subject (Zel'dovich large-scale structure, the same arc as
      // cosmic-map/warp-map) but is NOT filed here -- see UNPLACED: it already carries a live "Blast Wax"
      // convenience anchor elsewhere on the page, and claiming it here too would give it two anchors.
      pages: ["lensing.html", "stellar.html",
              "kerr.html", "geodesic.html", "cosmic-map.html", "warp-map.html", "pulsar.html",
              "kepler.html", "meijer-g.html", "elliptic.html", "rmt.html", "landau-zener.html", "hmc.html"] },
    // v3633: THE 15-PAGE RATCHET FIRED AND IT WAS RIGHT. Five electromagnetism pages had been filed under
    // "Cosmic & Relativity" one round at a time -- each defensible on its own, and the drawer reached 16 while
    // its own note still said "black holes, orbits, lensing, special functions". THE COUNT WAS REPORTING A
    // TAXONOMY DRIFT, not a shortage of room, and widening the cap would have hidden exactly that. They have
    // their own drawer now; cosmic falls to 11 and reads like its note again.
    { id: "em", tab: "em", label: "PL: Electromagnetism", note: "fields, grids, boundaries, and what discretising them costs",
      // v4590 -- waveguide.html JOINS: physics/em/waveguide.js, literally electromagnetism (waveguide cutoffs),
      // from registerResidue's residue sweep.
      pages: ["current-loop.html", "fdtd.html", "skin-depth.html", "grid-refinement.html", "regrid-cost.html",
              "waveguide.html"] },
    // v3644: THE 15-PAGE RATCHET FIRED AGAIN, AND AGAIN IT WAS REPORTING A TAXONOMY DRIFT RATHER THAN A SHORTAGE
    // OF ROOM -- the same thing it caught at v3633. Eleven pages about REMAPS, LIMITERS, GRADIENTS and MESH RANK
    // had accumulated in the Electromagnetism drawer one round at a time, each defensible because the arc started
    // in EM, while its own note still said "fields, grids, boundaries". NONE OF THEM IS ABOUT ELECTROMAGNETISM.
    // They have their own drawer; em falls to 5 and reads like its note again. SECOND TIME THIS RATCHET HAS
    // CAUGHT THE SAME DRIFT IN ELEVEN ROUNDS, WHICH IS THE ARGUMENT FOR KEEPING IT AT 15.
    { id: "discretise", tab: "discretise", label: "PL: Discretisation & Meshes", note: "remaps, limiters, and the gradients a mesh gives you",
      pages: ["remap-order.html", "remap-2d.html", "limiter-seam.html", "tri-limiter.html",
              "gradient-join.html", "node-gradient.html"] },
    // v3649: THE 15-PAGE RATCHET, THIRD TIME (v3633 EM out of Cosmic, v3644 meshes out of EM, now this). The
    // drawer reached sixteen and the split is a real subject boundary rather than a shelf being tidied: the six
    // above are about MOVING AND LIMITING DATA ON A MESH, and the ten below are about WHAT A BOUNDARY CAN AND
    // CANNOT TELL YOU -- rank, repairs, wall conditions, reconstruction order. THREE FIRES IN SEVENTEEN ROUNDS,
    // EACH ONE A DRIFT RATHER THAN A SHORTAGE OF ROOM, WHICH IS THE ARGUMENT FOR KEEPING THE CAP AT 15.
    { id: "boundaries", tab: "boundaries", label: "PL: Boundaries & Reconstruction", note: "what a boundary can and cannot determine, and what a row is worth",
      pages: ["boundary-rank.html", "tet-rank.html", "rank-repair.html", "rank-repair-3d.html",
              "discontinuity.html", "wall-condition.html", "curved-wall.html", "quadratic-recon.html",
              "quadratic-wall.html", "row-weight.html", "weight-scaling.html"] },
    // v3670 -- *** NEW SECTION, KEITH'S ASK: "anything ha/home assistant that is unsorted belongs under smart
    // home." MEMBERSHIP IS DERIVED BY MECHANISM, NOT BY NAME. *** A filename test would have taken ac.html and
    // wall.html (which never say "ha") and left out nothing useful; a STRING test for "homeassistant" took 28
    // pages including credits.html and ev.html, which merely LINK to one -- v3448's defect exactly, a prose
    // mention counting as a consumer. The test that holds is: DOES THE PAGE CALL A HOUSE ENDPOINT
    // (/ha, /doorbell, /arrival, /presence, /alexa, /shield, /nest, /solar). That is 25 unclaimed pages.
    //
    // THE SECOND CUT IS THE ONE THAT NEEDED JUDGEMENT AND IT IS REPORTED RATHER THAN HIDDEN: of those 25, the
    // share of each page's endpoints that are house endpoints separates them. phone.html reads 9 house
    // endpoints OUT OF 60 -- it is a dashboard that happens to show the house, not a house page -- and
    // index.html (2/5), hub.html (1/2), board.html (2/3), pipboy-models.html (3/28), clients.html, connect.html
    // and avatar-push.html are the same shape: they call /shield/exec or read a sensor while being about
    // something else. THOSE EIGHT ARE DELIBERATELY LEFT UNCLAIMED and the reason is here rather than in a
    // changelog nobody re-reads. The seventeen below are pages whose SUBJECT is the house.
    //
    // *** I TRIED TO SHIP THIS AT 17 OVER A CAP OF 15 AND THE GATE REFUSED, CORRECTLY, AND I HAD THE CAP WRONG.
    // *** I had it filed as a REVIEW TRIGGER that reports -- true of the over-cap CHIP on server.html, false of
    // this gate, which FAILS. Two things wearing one label, in my own notes. The seventeen came down to fifteen
    // by SUBJECT and not by convenience: shield-apps.html and shield-display.html are about the Nvidia Shield
    // as a DEVICE (install an APK, set a display) and are not Home Assistant, which is what Keith actually
    // asked for; they belong in System Tools if anywhere. THE CUT LANDING EXACTLY ON THE CAP IS WORTH
    // DISTRUSTING and is flagged rather than presented as a tidy result -- if the honest set is really 16, the
    // answer is a split or a raised cap WITH A MEASUREMENT, not a page quietly dropped to make this go green.
    //
    // AND THE DRAWER IS NOW FULL ON ITS FIRST DAY, so the next house page is a real decision rather than an
    // append. v3633/v3644/v3649 each found this cap reporting a SUBJECT DRIFT; this is the first time it has
    // reported a subject that is simply large.
    // v3689 -- *** "Mac System" IS A VIEW, NOT A SECOND CLAIM, AND THAT DISTINCTION IS THE WHOLE DESIGN. ***
    // Keith: a consolidated panel a Mac can go to, WITHOUT removing anything from where it already lives. Those
    // are different operations. The static `pages` list is an OWNERSHIP claim -- pageSections-selfcheck demands
    // an ANCHOR for the drawer to move, and an anchor can only be moved to one place, so listing raycast.html
    // here as well as in System Tools would fight over one element and one of the two drawers would lose it.
    // (v4778: no longer a fight -- a second claim now gets a clone, per Keith's "duplicate links in folder
    // buckets" -- but this drawer still carries no pages, because macPages() was the design and nothing asked
    // for it to change.)
    // The placement layer supports topics[] as an ARRAY and would render a second copy happily, but every page
    // below is ALREADY claimed by a static section, which is the layer that moves.
    //
    // SO THIS DRAWER CARRIES NO pages AT ALL. It is rendered from macPages() into its own slot, building its own
    // anchors the way the Unsorted drawer does -- nothing is moved, nothing is un-claimed, and the pages keep
    // their existing homes exactly as asked.
    //
    // MEMBERSHIP IS BY WHAT A PAGE CALLS, NOT BY WHAT IT MENTIONS. A text scan for "mac|macos|Apple Silicon"
    // returned TEN pages including server.html and predictions.html, which merely DISCUSS a Mac -- v3448's
    // prose-mention defect, and the third time this session a name test has been wrong. The list is pages that
    // drive a Mac-side route or a .command launcher IN THEIR OWN SCRIPT, plus external-linalg.html, which is
    // Mac-only by construction (it needs clang and Accelerate).
    { id: "macsystem", tab: "macsystem", label: "Mac System",
      note: "everything that needs a Mac: the .command launchers, the Raycast peer, the tunnel, and the LAPACK key",
      pages: [] },

    { id: "smarthome", tab: "smarthome", label: "Smart Home", note: "Home Assistant, the Android TV Device, announcements and the house sensors",
      pages: ["home.html", "ha-switches.html", "ha-capabilities.html", "ha-diagram.html", "presence.html",
              "arrival.html", "doorbell.html", "alexa.html", "echo-show.html", "agenda.html",
              "air-quality.html", "nest-protect.html", "solar.html", "ac.html", "wall.html"] },
    // v4127 -- label renamed with the gtab in server.html, at Keith's ask, so the two declarations of this
    // section's NAME cannot disagree. The id and tab are untouched: they are the wiring, not the wording.
    { id: "matter", tab: "matter", label: "PL: Matter & Chaos", note: "statistical mechanics, quantum, dynamics",
      // v3669 -- phase-change.html joins "matter": melting, freezing, gasification and crystallisation are
      // statistical/thermal physics and this drawer's own note already says so. Matter goes to 14 of 15 --
      // AT THE CAP'S EDGE, and the next arrival here should be read as the ratchet asking whether a
      // "Phase & Thermal" drawer has arrived rather than as a shortage of room (v3633, v3644, v3649).
      // v4031 -- ecology.html JOINS: Lotka-Volterra is the DIRECT SIBLING of logistic.html already in this
      // drawer, both being the nonlinear-dynamics half of "Matter & Chaos".
      // cartpole.html was placed here FIRST and moved to physicslab when the 15-page drawer cap caught it at
      // 16 -- and the cap was right about more than the count. Rereading it against reactor.html, both are an
      // ARC'S FRONT DOOR (physics/control/cartPole.mjs, physics/nuclear/reactorControl.mjs) and both carry an
      // instruments.mjs row, which is the statistical-mechanics precedent rather than a mechanics page.
      pages: ["ecology.html",
              "phase-change.html", "angle-of-repose.html", "ising.html", "schrodinger.html", "logistic.html", "md-demo.html", "probe-lab.html",
              "discovery-lab.html", "kinematic.html", "physics-showcase.html", "percolation.html",
              "gravity-waves.html", "normal-modes.html", "torsion-modes.html"] },

    // --- Keith: "rig is a SweK System Tool. i am pretty sure that tests like 400 things." Not a verify page.
    { id: "systools", tab: "systools", label: "System Tools", note: "the rig, the ship ritual, the record",
      // v3823 -- raycast.html AND ascii-video.html LEAVE THIS DRAWER, back to Unsorted, at Keith's request:
      // "Ascii video, and raycast need to be moved out of System Tools and moved to swek engine unsorted."
      // They were filed here by what they drive (v3672 raycast: Detect/Install/Run over a Mac peer; v3775
      // ascii-video: a player-and-validator, not a renderer) -- kept in this note so the reasoning is not lost
      // -- but the ask overrides the taxonomy. Dropping them from `pages` un-claims them, and the Unsorted
      // drawer builds its own anchors from every unclaimed page, so they land there with no other change. Their
      // hover-link <a>s already exist in server.html for the mover to find.
      // v4031 -- webgpu-llm.html JOINS. It is NOT a physics page despite living beside them: it asks whether
      // THIS MACHINE can run a generative model in the browser (WebGPU adapter, storage quota, persistent-storage
      // permission), which is a question about the box rather than about the world -- the same kind rig.html and
      // settings.html answer. Filed by what it MEASURES, not by what it is about.
      // v4115 -- voxtral.html JOINS, filed by the same rule that put webgpu-llm.html here: it answers "what can
      // THIS BOX do" rather than showing a phenomenon. It is the opt-in front door to a 2.5 GB third-party
      // speech model running as WASM + WebGPU in the tab, and like its neighbour it is built so the expensive
      // facts land BEFORE the decision -- it downloads nothing on load, and says the 14x-slower-than-real-time
      // cost on screen before any button works.
      // v4118 -- webrtx.html JOINS, same rule again: it answers what THIS BOX can do (is there a secure origin,
      // is there WebGPU, will an acceleration structure build) rather than showing a phenomenon.
      // v4124 -- galaxy-profile.html JOINS, filed beside webrtx.html and voxtral.html for the same reason: it is
      // an opt-in front door to somebody else's work (vinimlo/galaxy-profile, GPL-3.0), installed and run on
      // this machine rather than vendored into the tree, with the licence and attribution surfaced on the page.
      // v4125 -- ntfs-mounter.html JOINS, same rule again: an opt-in install button for zavierferodova/Mac-NTFS-
      // Mounter (no licence file at all). It ALSO appears in the Mac System view (pagePlacements.mjs's
      // macPages()) because diskutil/MacFUSE make it Mac-only by construction -- that is a VIEW, not a second
      // home, so this is still the one place it is actually filed.
      // v4138 -- grdpwasm.html JOINS the same shelf: an opt-in install button for nakagami/grdpwasm (GPL-3.0),
      // an in-browser RDP client. Filed here for the same reason as its three neighbours -- somebody else's
      // work, installed and run on this machine rather than vendored, with licence and attribution on the page.
      // Its page carries one thing the others do not: WHY it is started on loopback, because upstream's proxy
      // binds all interfaces, accepts any origin and dials any host:port a caller names.
      // v4143 -- vpi.html JOINS: an opt-in install button for schildep/verified-polygon-intersection (MIT), a
      // Lean4-formally-verified multipolygon intersection demo compiled to WASM. Lowest-risk of the shelf --
      // four static files fetched and served, no build, no subprocess, no port of its own, so its page carries
      // no bind-address warning; what it carries instead is why the WASM works without upstream's service
      // worker (this server sets the real COOP/COEP headers GitHub Pages can't).
      // *** v4138 -- FIVE OF THESE MOVED OUT, INTO THE SUB-DRAWER BELOW, AND THE COMMENTS ABOVE ARE WHY. ***
      // v4115, v4118, v4124 and v4125 each wrote "JOINS, same rule again" about a page that is an opt-in front
      // door to SOMEBODY ELSE'S work. Four notes saying one sentence is a category the file kept documenting
      // without ever creating. Adding grdpwasm made this drawer 17 -- but it was ALREADY 16 against its own cap
      // of 15 before that, so this is not a cap bent to fit a new page: it is a pre-existing overflow with an
      // obvious seam through it. webgpu-llm.html STAYS -- it asks what THIS BOX can do, which is rig.html's
      // question, not "shall I install somebody's repo".
      pages: ["webgpu-llm.html",
              "rig.html", "tools.html", "ship.html", "changelog.html", "module-history.html",
              "page-index.html", "case-study.html", "gate-plan.html", "gates.html", "method-lab.html",
              // v3813 -- settings.html JOINS, closing an issue open since v3809. Keith: "we need to add this
              // page to the sort list ... most of the settings are connected to other things." It had a TOOLBAR
              // link only -- above the Arriving header, so the mover could not take it and the drawer would have
              // rendered empty (the page-index.html toolbar trap this gate already records). An Arriving anchor
              // was added in server.html so there is an <a> to move. FILED BY WHAT IT DRIVES: its controls POST to
              // the engine, cloud, tunnel, brain and hosting subsystems -- operating the rig, which is this
              // drawer's note, not a physical subject of its own.
              "settings.html",
              // v3967 -- node-bun.html JOINS. Keith: "In System Tools on Server.html lets have a page called
              // 'Node / Bun' with the assessment." FILED BY WHAT IT DRIVES, which is this drawer's rule: it
              // reads /runtime, writes the use_bun.flag preference, and spawns tools/ship/bunSurface.mjs under
              // each runtime -- operating the rig, not a physical subject. runtimes.html stays where it is and
              // this page links to it; that one is the FLEET picker (every service, every box), this one is the
              // assessment of the two runtimes on THIS box, and merging them would make one page answer two
              // questions.
              "node-bun.html",
              // v4590 -- boot-sidecar.html, lab-census.html and three-probe.html JOIN, from registerResidue's
              // residue sweep: boot-sidecar is a boot/rig diagnostic report ("the rig, the ship ritual, the
              // record", this drawer's own note verbatim); lab-census is "THE RECORD" of lab coverage and
              // computes nothing itself, the same shape; three-probe is the vendored three.js/WebGPU compat
              // probe for the build box -- operating the rig, like webgpu-llm.html above. This drawer is now at
              // MAX_PER_PANEL.
              //
              // *** v4642 -- three-probe.html LEAVES, FOR Render TSL, AND THAT SENTENCE ABOVE IS WHY. *** "This
              // drawer is now at MAX_PER_PANEL" was written with SIXTEEN pages in it against a cap of fifteen:
              // an off-by-one, claimed in prose in the same edit that broke it, and it held both
              // pageSections-selfcheck and pagePlacements-selfcheck red for every round from v4590 to v4641.
              // Nothing re-counted the list because the comment said the answer.
              //
              // three-probe is the one of the three that has another true home rather than the one that was
              // easiest to move. Render TSL's own note is "three's node language as a SOURCE for gfx/device.js
              // -- the graphs, the pages that draw them, and the two that owe the rig a number", and a vendored
              // three.js/WebGPU compatibility probe is the second half of that sentence exactly; that drawer
              // already took ai-presence-orb.html at v4590 on the same reading. boot-sidecar and lab-census
              // have no such home -- both are records of the ship ritual, which is this drawer's subject and
              // nowhere else's -- so moving either would have been filing a page by where there was ROOM.
              "boot-sidecar.html", "lab-census.html"] },

    // v3229 -- sphere-impostor and raymarch-live MOVED HERE OUT OF THE RENDER QA DRAWER. They are not QA
    // TOOLING, they are two of the 315 SUBJECTS render-qa opens, and filing them beside the QA control surface
    // implied they were special when they were only the two I happened to be looking at. They belong beside
    // ray-march-demo and raymarch-gl-demo, which were already here.
    // codemap and wallpaper came OUT to make room: a code-city visualisation and a desktop wallpaper engine are
    // the weakest fits in a voxel/render PIPELINE drawer, and ten is the limit.
    // v4138 -- THE CATEGORY systools KEPT WRITING NOTES ABOUT. Every page here is a front door to a repo this
    // engine did not write, installed and run on the user's own machine rather than vendored into the tree --
    // which is a licensing position (voxtral Apache-2.0, galaxy-profile and grdpwasm GPL-3.0, Mac-NTFS-Mounter
    // no licence file at all) as much as a taxonomy. Grouping them puts the attribution in one place instead of
    // four, and takes System Tools back under the cap it had already outgrown.
    //
    // A SUB-DRAWER, NOT A TOP-LEVEL CHIP: these ARE System Tools, and a chip of their own would claim they are
    // a peer of the rig and the ship ritual. It also needs ONE data-panel-pages slot rather than a gtab, a
    // gpanel and a slot -- and v4127 is on record that gtab wiring is where this row breaks.
    { id: "thirdparty", tab: null, parentTab: "systools", label: "Opt-in: somebody else's work",
      note: "install buttons for repos this engine did not write -- cloned and run on your machine, never vendored",
      pages: ["voxtral.html", "webrtx.html", "galaxy-profile.html", "ntfs-mounter.html", "grdpwasm.html", "vpi.html",
              // v4144 -- ws-scrcpy.html JOINS: an opt-in install button for NetrisTV/ws-scrcpy (MIT), browser-
              // based Android screen mirroring and control. Filed here for the same reason as its neighbours.
              // *** IT IS THE ONE ON THIS SHELF WHOSE EXPOSURE CANNOT BE NARROWED FROM OUTSIDE: *** grdpwasm's
              // proxy took a -listen flag this engine could point at loopback using upstream's own mechanism;
              // ws-scrcpy calls server.listen(port, cb) with no host argument and ships no auth at all, so the
              // page states the exposure and confirms before every start instead of running a patched fork.
              "ws-scrcpy.html",
              // v4590 -- sunshine.html JOINS, from registerResidue's residue sweep: an opt-in install of Sunshine
              // (GPL-3.0), a game-stream host -- the exact pattern this shelf already holds seven of.
              "sunshine.html",
              // v4778 -- install-fsr-caches.html JOINS, and it is the one here that is NOT somebody else's work:
              // the FSR frame-generation caches this engine harvested itself, which left the release zip for
              // WebGLEngine/fsr-caches/ at Keith's ask ("access /install from there if the user chooses"). Filed by
              // the OTHER half of this shelf's note -- an opt-in install button, fetched onto your machine, never in
              // the zip -- because System Tools, where install and rig pages live, is at MAX_PER_PANEL (15 of 15)
              // and this shelf is its own sub-drawer. Nine of fifteen.
              "install-fsr-caches.html",
              // privatelm.html JOINS (2026-11-07, Keith: "add this to swek-engine, either use features, or at least have an install button"): an install page for orailnoor/cross-platform-llm-client (MIT), which this engine did not write; it also
              // talks to the OpenAI-compatible server the app can run on a phone. Ten of fifteen.
              "privatelm.html",
              // gputaskman.html JOINS (2026-11-08, Keith: "let's add a install link/page to swek engine that installs gputaskman. can we have swek also start the model, run gputaskman, save snapshot, and give me the json to send to you?"): an install page for shanselman/gputaskman (MIT), a GPU monitor this engine did not write, and a one-button session that loads an Ollama model, takes GPU snapshots and hands back one JSON file. Eleven of fifteen.
              "gputaskman.html",
              // vpinball.html JOINS (Keith: "on the topic of github repo: vpinball / vpinball , can we add a link on Server.html to install it?"): an install page for vpinball/vpinball
              // (GPL-3.0-or-later, moving from an older MAME-style licence), Visual Pinball X, which this engine did not write and does not talk to.
              "vpinball.html"] },

    // *** v4321 -- "Voxel & Render" IS TWO DRAWERS WEARING ONE NAME, AND THE AMPERSAND WAS THE TELL. ***
    // Keith: "let's separate Voxel & Render into a Voxels button and a Renders button." A label with an "&" in
    // it is a drawer that could not decide, and this one had been at 14 of 15 for rounds WHILE NINE PAGES
    // WAITED FOR A RENDER PANEL -- the last slot could place one of nine, chosen arbitrarily, which is why
    // nothing ever took it. Naming the panel is what places them.
    //
    // *** SPLIT BY MACHINERY READ FROM THE IMPORTS, NOT BY THE WORD IN THE FILENAME. *** All fourteen were
    // opened and their module imports listed before a single page was moved:
    //
    //   voxels   voxel-viewer (mesh/voxelMeshGreedy), rle-mesh-demo (voxel/rleMesh + rleRenderMesh +
    //            rleWorldBridge), ray-march-demo (voxel/voxelDDA), raymarch-live (voxel/rleRegionVolume +
    //            rleVolumeCache + rleWorldBridge), volume-cache (voxel/rleBrickMap + rleVolumeCache +
    //            rleWorldBridge + voxelRLE), raymarch-gl-demo (render/voxelRaymarchPass)
    //   renders  path-tracer (render/microfacetShader), pom-demo (render/parallaxOcclusion), krbn
    //            (render/gifRecorder + vendor/krbn), amplified-diff (tools/render-qa), sphere-impostor and
    //            backend-dom (no module imports -- an impostor technique and a DOM-vs-WebGL2 comparison)
    //
    // *** raymarch-gl-demo IS THE ONE THAT HAD TO BE ARGUED RATHER THAN READ. *** Its only import is a RENDER
    // pass -- and that pass is render/voxelRaymarchPass, whose entire subject is voxel data, shared with
    // raymarch-live and volume-cache which are voxel-heavy beyond doubt. Filed with the volume it marches
    // THROUGH rather than the technique it marches BY, and the reason is written down because the next reader
    // will wonder and would otherwise re-litigate it.
    { id: "voxels", tab: "voxels", label: "Voxels", note: "the DATA: storage, meshing and traversal of voxel volumes",
      // v4590 -- raymarch-options.html and sandbox-gpu.html JOIN, from registerResidue's residue sweep:
      // raymarch-options imports voxelRaymarchPass/rleRegionVolume/rleWorldBridge, the same machinery as
      // raymarch-gl-demo/raymarch-live above; sandbox-gpu is a VoxelWorld plus greedy chunk mesher
      // (chunkMesherCore), storage/meshing/traversal by this drawer's own note.
      pages: ["voxel-viewer.html", "rle-mesh-demo.html", "ray-march-demo.html",
              "raymarch-gl-demo.html", "raymarch-live.html", "volume-cache.html",
              "raymarch-options.html", "sandbox-gpu.html"] },
    // *** AND THE POINT OF THE SPLIT IS THE SEVEN PAGES THIS DRAWER CAN NOW HOLD. *** Six render/fx pages have
    // been UNPLACED since v4314 with the reason "Voxel & Render is at 14 of 15, so ONE could go in and five
    // could not, and picking which one would be arbitrary". That sentence is spent: they are in.
    // *** v4329 -- KEITH NAMED THE DRAWER, AND THAT IS WHAT THE ARGUMENT BELOW WAS WAITING FOR. *** The UNPLACED
    // register has carried a nine-page render group since v4315 with the note "naming a drawer decides what a panel
    // is ABOUT, and that is Keith's call". Six went into Renders at v4321. He named this one: "lets make a link
    // panel section for Render TSL and put all the related TSL links in there, including all the test links I
    // should and want to click on."
    //
    // IT IS A MACHINERY FILING, NOT A SUBJECT ONE, which is the rule this file keeps getting right by keeping it
    // explicit. orrery-gpu.html is here because it is the page that PAINTS FOUR RACES FROM GRAPHS (?tsl=1), not
    // because of the astronomy; gpu-rig-check.html is here because the transplanted pipelines run on the route it
    // measures, and because it and tsl-rig.html are the two pages in this tree that OWE A NUMBER ONLY REAL
    // HARDWARE CAN GIVE. universe-gpu.html stays in Arriving: it is gpuDriven and no part of it is TSL, and
    // sweeping it in because it is the third of an old trio would be the subject filing this file warns about.
    { id: "rendertsl", tab: "rendertsl", label: "Render TSL",
      note: "three's node language as a SOURCE for gfx/device.js -- the graphs, the pages that draw them, and the two that owe the rig a number",
      // v4590 -- ai-presence-orb.html JOINS, from registerResidue's second (judgement) pass: a TSL shader port
      // (three.tsl.js) is exactly this drawer's own subject, not a stretch reading.
      // v4642 -- three-probe.html JOINS, out of System Tools, which was one over MAX_PER_PANEL from v4590.
      // It is the vendored three.js/WebGPU compatibility probe: "the two that owe the rig a number" in this
      // drawer's own note, and the same reading that brought ai-presence-orb.html here.
      pages: ["hardware-session.html", "tsl-probe.html", "tsl-rig.html", "orrery-gpu.html", "gpu-rig-check.html", "ai-presence-orb.html",
              "three-probe.html"] },
    { id: "renders", tab: "renders", label: "Renders", note: "the TECHNIQUE: passes, effects, and how a frame is made",
      pages: ["path-tracer.html", "pom-demo.html", "sphere-impostor.html", "krbn.html", "amplified-diff.html",
              "backend-dom.html",
              // the six that were waiting -- every one render/* or fx/* by import, see UNPLACED's v4314 note
              "aquarelle.html", "camera-effects.html", "doom-fire.html", "mesh-line.html",
              "primitive-paint.html", "proc-brush.html",
              // and v4313's shader page, which is a render pass over a Krbn drawing
              "krbn-lyapunov.html",
              // v4590 -- heightfield-vs-volume.html and ssao-compare.html JOIN, from registerResidue's residue
              // sweep: heightfield-vs-volume is built directly on tools/render-qa/amplifiedDiff.mjs, the same
              // tool amplified-diff.html above already uses; ssao-compare is a two-implementation SSAO
              // comparison, the same "technique" shape as the rest of this drawer. This drawer is now at
              // MAX_PER_PANEL.
              "heightfield-vs-volume.html", "ssao-compare.html"] },
    // v3252 -- amplified-diff joins the render drawer and krbn-compare moves to Arriving: TEN IS THE LIMIT and
    // a comparison tool belongs beside the things it compares. krbn-compare is a SUBJECT comparison; this is the
    // instrument, and Keith can swap them back in one line if that reads wrong on the rig.

    // --- Keith: "ragdoll is box3d rigged character integration."
    { id: "box3d", tab: "box3d", label: "Box3D & Cross-Arch", note: "deterministic simulation, replay, and reproducing it on other machines",
      // v3434 -- Cross-Arch merges in at SEVEN. Both panels were about ONE question -- does the same input give
      // the same answer -- and they differed only in whether the second run is a replay or a different CPU.
      // Keith can split them again in one line if that reads wrong on the rig (v3252's precedent).
      // v3672 -- box3d-contacts.html JOINS, the third and last of pageReach's named invisible pages. It imports
      // physics/box3d/box3dLoader.js, so it is a box3d surface by MECHANISM; its own title says what it is for
      // ("the overlay, and what it may claim"), which is this drawer's question about a solver's own output.
      // v4590 -- ios-tools.html JOINS, from registerResidue's residue sweep: the companion device tool
      // (adb-for-iOS) to ios-peer.html's cross-arch peer grading. backend-physics-check.html fits this drawer's
      // own subject even better ("does the same input give the same answer", the box3d-vs-Jolt adjudicator) but
      // is NOT filed here -- see UNPLACED: it already has a live "GPU adjudicator" convenience anchor inside
      // another panel, and claiming it here would give it two anchors, exactly the defect this registry exists
      // to prevent. android-peer.html, ios-peer.html and steamdeck-peer.html belong to the SAME peer-grading
      // cluster by subject but also stay in Arriving: their only anchor is the peer-picker toolbar button, not
      // an Arriving link, so the mover has nothing to move (see UNPLACED).
      pages: ["box3d-replay.html", "box3d-info.html", "box3d-contacts.html", "ragdoll.html",
              "magmap-android.html", "fingerprint.html", "benchmarks.html", "fleet-bench.html",
              "ios-tools.html"] },

    { id: "blobs", tab: "blobs", label: "Blobs", note: "the authoring surface and the aquarium",
      // v4590 -- blob-shock.html ("metaballs hit by a shockwave") fits this drawer by subject but is NOT filed
      // here -- see UNPLACED: it already carries a live "Tomograph" convenience anchor elsewhere on the page,
      // and claiming it here too would give it two anchors.
      pages: ["blob-studio.html", "blobarium.html", "blobulator.html"] },

    { id: "face", tab: "face", label: "Face & Population", note: "landmarks, the mirror, the GPU population field",
      // v4110 -- cat-reactions.html joins the drawer that already holds face-mirror.html. It is the front door
      // for ui/faceExpressionSet.js (the named-expression classifier), and the mirror is the OTHER consumer of
      // the same camera and the same blendshapes -- filing it anywhere else would put two readings of one face
      // behind different chips.
      // v4111 -- gesture-vfx.html joins the same drawer. It reads the HAND tracker rather than the face one,
      // but MediaPipeHandTracker.js is explicitly "the hand sibling of MediaPipeFaceTracker" and mirrors its
      // API exactly -- so this is the landmark-tracking drawer, and filing the hand reading away from the face
      // readings would split one subject across two chips for no reason a reader would guess.
      pages: ["face-mirror.html", "population.html", "cat-reactions.html", "gesture-vfx.html"] },

    // v3230 -- PetFBI: a real project inside the engine with three pages and no drawer. It is also the example
    // Keith reached for when describing a TAILORED FRONT DOOR -- "a PetFBI person who posts lost pets on
    // Facebook would go to their server.html and only see the petfbi options".
    { id: "petfbi", tab: "petfbi", label: "PetFBI", note: "lost-pet boards, setup, and the posting flow",
      pages: ["petfbi.html", "petfbi-board.html", "petfbi-setup.html"] },

    // --- appended to panels that ALREADY EXIST. Keith offered to rename a chip if appending were impossible;
    // it is not impossible, so the live gauges and the related pages share one drawer instead of two chips that
    // both mean the same thing.
    { id: "brain", tab: "brain", label: "GPU Brain", note: "appended to the existing panel",
      pages: ["panel-brain.html", "brain-bench.html", "brain-replay.html", "agent-arena.html", "fleet-arena.html",
              "policy-mass.html",
              // v4314 -- drive-brain.html, and it is the ONLY one of the twelve born-invisible pages placed in
              // a drawer, because it is the only one MACHINERY settles without a judgement: it imports
              // brain/rl/dockPolicy.js and brain/rl/driveEnv.js and nothing else. This drawer is now at
              // MAX_PER_PANEL, which is why primitive-paint.html is NOT here -- its commit was titled "the GPU
              // Brain paints" and it imports fx/primitiveFit.mjs and no brain module at all. THE TITLE WOULD
              // HAVE PUT IT IN THIS DRAWER AND THE IMPORTS SAY OTHERWISE, which is this file's own rule
              // (group by machinery, not by subject -- "the keyword probe that has misled this project three
              // times") arriving as a live case rather than as a warning.
              "drive-brain.html",
              // *** v3927 -- EIGHT BRAIN PAGES WERE LINKED FROM server.html AND FILED NOWHERE. ***
              // registerResidue has been red since before v3904, saying 52 pages are linked but appear in
              // neither a section nor UNPLACED -- and nobody saw it, because that gate had never been timed and
              // so nothing ran it. UNPLACED's own rule is that "an unplaced page and a page nobody has got to
              // look identical, and the second one gets placed by a guess", so these were CHECKED BY TITLE
              // rather than by filename: "AI Brain (VBA bridge)", "GPU Brain 3D", "GPU Brain Fleet - Training
              // Pool", "Brain Lab", "Brain Maze (the GPU Brain solves an obstacle room)", "Brain Quadrants (one
              // GPU pass, many regions)", "Brain Room - a clean 3D test world", "GPU Brain: Learn to Dock".
              // Every one is the GPU Brain doing something; none needed a guess. Six plus eight is fourteen,
              // inside MAX_PER_PANEL.
              "aibrain.html", "brain-3d.html", "brain-fleet.html", "brain-lab.html", "brain-maze.html",
              "brain-quadrants.html", "brain-room.html", "dock-brain.html"] },
    // v3434 -- "Policy Mass" was one page and RL policy work IS brain work; it joins GPU Brain at six.
    // Keith: "celltrack is a big button item, it is it's own very large science project." NOTHING ELSE IN HERE.
    { id: "celltrack", tab: "celltrack", label: "Cell Tracking", note: "appended -- its own project, on purpose",
      pages: ["celltrack.html"] },
    // v4127 -- renamed with its gtab, same reason as "matter" above.
    { id: "fluidgpu", tab: "fluidgpu", label: "PL: Fluids", note: "appended",
      // v3927 -- three more lattice-Boltzmann pages join, same round and same reason as the brain eight:
      // "Lattice Boltzmann", "Duct" and "GPU adjudicator". lbm3d-gpu.html was ALREADY here and
      // lbm3d-gpu-check.html is the *-gpu-check pattern this drawer already holds twice (euler, mpm), so the
      // subject is not in doubt. Nine plus three is twelve, inside MAX_PER_PANEL.
      pages: ["lbm-fluid.html", "lbm3d-flow.html", "lbm3d-gpu-check.html",
              "lbm3d-gpu.html", "euler-gpu-check.html", "fluid-selfie.html", "wind-tunnel.html",
              "multigrid.html", "couple.html",
              // v3795 -- mpm.html JOINS. Filed with the other solvers rather than in a physics-lab drawer
              // because it is A SOLVER RUNNING, not an instrument reporting: it draws the same loop
              // physics/mpm/step.mjs runs and the gates grade, and re-implements none of it.
              "mpm.html",
              // v3809 -- THE GPU PAIR JOINS THE SAME DRAWER AS THE CPU PAGE, not a GPU drawer of its own.
              // mpm-gpu.html runs the SAME graded loop mpm.html runs, and mpm-gpu-check.html is to it what
              // euler-gpu-check.html (already here) is to its kernel. Filing the kernel away from the loop it
              // reimplements would put the two halves of one claim behind different chips.
              "mpm-gpu.html", "mpm-gpu-check.html",
              // v4590 -- mpm3d.html, thermal-flow.html and thermal3d-cells.html JOIN, from registerResidue's
              // residue sweep: mpm3d is the 3D extension of the mpm/mpm-gpu family already here (step3d.mjs);
              // thermal-flow and thermal3d-cells are LBM thermal solvers, siblings of lbm-fluid/lbm3d-flow and
              // lbm3d-gpu already here. This drawer is now at MAX_PER_PANEL.
              "mpm3d.html", "thermal-flow.html", "thermal3d-cells.html"] },
    // v3434 -- "Cross-Arch" merged into Box3D above.
    // v4109 -- label renamed to "File Transfer Utils" (id/tab stay "nearshare" -- see server.html's tab button
    // for why). Keith: "NearShare is an app, that button could rename to File Transfer Utils, and both could
    // be in there" -- referring to pairlane.html, added to pages[] below in the same round.
    // v4211 -- RENAMED "Peer 2 Peer", and the two torrent pages JOIN. Keith: "I think we have a file transfer
    // button, and that would be better served as a 'Peer 2 Peer' button and we can put the p2p options in that
    // panel. nearshare maybe. We have a torrent re-skin app with voxels i think." He is right that it exists:
    // torrents.html is "Torrents -- Voxel View" ("each tower is a download, lit cubes are progress, color is
    // state, glow is speed"), driven by ai-bridge/biglybtBridge.js, and webtorrent.html is its browser-side
    // sibling on ai-bridge/webtorrentBridge.js.
    // *** BOTH WERE IN NO PANEL AT ALL. *** Measured: every other page named here resolves to this section,
    // and those two resolved to none -- present in the GENERATED indexes (launch-index.json, page-index.json)
    // and so not "orphans" by orphanScan's definition, but absent from the console's own grouping, which is
    // how a person actually finds a page. That is the v3011 defect one level up ("shipping a module nobody can
    // reach") in its subtler form: reachable by URL, unreachable by browsing.
    // The label is the honest one now. v4109 already conceded "this one's own header text is narrower than its
    // real membership" and deferred the regroup as "a bigger reorg ... that nobody has asked for yet"; the ask
    // has arrived, so the deferral ends. THE id AND tab STAY "nearshare" -- see server.html's tab button.
    { id: "nearshare", tab: "nearshare", label: "Peer 2 Peer", note: "appended",
      // v4109 -- pairlane.html JOINS. Keith: "pairlane should also show up under a File Transfer panel. or a
      // more general panel too, but i dont know which." There is no dedicated File Transfer panel -- this one's
      // own header text is narrower than its real membership (Quick Share / Nearby Sharing specifically), but
      // its PAGES are already the LAN-peer/transfer cluster (android-invite, remote-desktop, lan, sync-probe),
      // which is the closer match than any topic drawer. A dedicated panel is a bigger reorg (regrouping
      // webtorrent/copyparty/the trusted-peer transfer too) that nobody has asked for yet; this is the minimal,
      // honest placement today.
      pages: ["android-invite.html", "remote-desktop.html", "lan.html", "sync-probe.html", "pairlane.html",
              // v4211 -- the two BitTorrent front doors, which belonged to no panel before this round.
              "torrents.html", "webtorrent.html",
              "nectarlink.html", "duodesk.html"] },
    // v3434 -- the one-page "Terrain WASM" panel is GONE and biome-map-demo.html joined Voxel & Render.
    // Procedural terrain generation is meshing and rendering; a panel holding ONE page was a heading, not a group.

    // v4039 -- THREE MORE "appended to panels that ALREADY EXIST" entries, all from one round of Keith sorting
    // the alphabetical holding panels into real homes. "endlesssky" and "ev" are the SAME data-tab ids CHIP_GROUPS
    // already lifts into the Game Theory panel below -- exactly the systools/brain precedent above ("the systools
    // chip already exists and already holds the system-tool PAGES, so the group and the drawer are the same
    // chip"), applied to the two game-engine chips instead of one system-tool chip.
    { id: "endlesssky", tab: "endlesssky", label: "Game: Endless Sky", note: "appended to the existing chip -- renamed \"Game: Endless Sky\" per Keith's ask",
      pages: ["endless-sky.html", "es-away-mission.html", "es-box3d-3d.html", "es-box3d-fly3d.html", "es-box3d.html", "flight-gpu.html"] },
    { id: "ev", tab: "ev", label: "Game: Escape Velocity", note: "appended to the existing chip -- renamed \"Game: Escape Velocity\" per Keith's ask",
      pages: ["es-hull-combat.html", "ev-admin.html", "ev-loader.html", "ev-mission-creator.html", "ev-sprites.html", "ev.html"] },
    // Keith: "this W item on server.html should be in Game Theory" (the alphabetical holding panel these eleven
    // pages had fallen into) -- eleven pages that ARE game-adjacent (a game engine's companion tools, three
    // arcade demos, three Pip-Boy/Fallout surfaces, an EVE page, and the FPS bridge pair) but have no chip of
    // their own to be lifted by CHIP_GROUPS. Game Theory's own gpanel already carries BOTH a chip row
    // (data-group-chips) and, now, a plain page-mover row (data-panel-pages) for exactly this case -- pages that
    // belong under the subject without being a whole second panel each.
    { id: "gametheory", tab: "gametheory", label: "Game Theory", note: "appended -- pages with no chip of their own",
      pages: ["wadmap.html", "uvtt.html", "skyrim.html", "slotmachine.html", "pachinko.html", "pipboy-models.html",
              "fallout.html", "flight.html", "fpscontrol.html", "fpsmirror.html", "eve.html",
              // v4948 -- Keith filed both here when their week in Recent New Pages ran out: coin-pusher.html (the Jolt arcade coin pusher, beside pachinko.html)
              // and sleigh.html (Santa's Sleigh, the bomber flown over a village; Flight Simulation, where bomber.html lives, is full at 15 of 15).
              "coin-pusher.html", "sleigh.html",
              // 2026-12-23 -- Keith: "Put pinball-brain.html in the Game Theory drawer", its week in Recent New Pages being over. The original pinball table the SweK brain trains on.
              "pinball-brain.html"] },
    // v4590 -- bzflag.html, bzflag-info.html, bzflag-test.html and rocket-league.html are NOT filed here (or
    // anywhere), despite fitting this drawer by subject -- see UNPLACED. Each already has a hand-written
    // convenience anchor inside its OWN dedicated gpanel (the "bzflag"/"rocketleague" chips CHIP_GROUPS lifts
    // into this panel's chip row); claiming the page here as well would give it a second anchor, which
    // pageSectionsReport-selfcheck.mjs correctly treats as the defect this registry exists to prevent. A chip
    // lift moves a BUTTON; a SECTIONS claim moves a PAGE LINK, and these four already have their page link.
    // v4327 -- WEBGPU, at Keith's ask: a drawer of "any page it should and would want to click and test".
    //
    // *** THE MEMBERSHIP IS DERIVED, NOT REMEMBERED. *** A drawer named after a CAPABILITY cannot be filled by
    // reading filenames -- "gpu" in a name is not a WebGPU page (euler-gpu-check drives a CPU twin as often as
    // an adapter) and a WebGPU page need not say so (gauges3000, nebula, blackhole). The rule is the mechanism:
    // THE PAGE REACHES AN ADAPTER. 25 pages call navigator.gpu.requestAdapter directly.
    //
    // *** AND THE FIRST DRAFT OF THIS COMMENT STATED A RULE ITS OWN MEMBERSHIP BROKE. *** It said "reaches
    // navigator.gpu AND calls requestAdapter", and then listed gpu-rig-check and tsl-rig, which call
    // requestAdapter ZERO times -- they reach navigator.gpu through gfx/device.js, which requests the adapter
    // on their behalf. A rule written one line above a list that contradicts it is the prose-read-as-fact
    // failure this tree keeps finding in its own comments, and it would have read as true forever because the
    // list looks right. So the rule is stated as the two routes that exist: requestAdapter directly, or
    // gfx/device.js doing it for the page. Both are "open it and the adapter either answers or it does not".
    //
    // *** AND TWELVE OF THE 25 ARE DELIBERATELY NOT HERE. *** mpm-gpu, lbm3d-gpu, multigrid and euler-gpu-check
    // belong to PL: Fluids; flight-gpu to Endless Sky; brain-bench to GPU Brain; webgpu-llm to System Tools;
    // magmap-android to Box3D & Cross-Arch; webrtx to the opt-in drawer. The mover MOVES a node, so claiming
    // one here would EMPTY the subject drawer that owns it -- a capability drawer would eat the fluids panel to
    // fill itself. A page is filed by what it is ABOUT; this drawer takes only the ones nothing else had.
    // (That is also why the panel says so on its face: the pages here are the unfiled ones, not all of them.)
    //
    // hmc-bench and ising-bench pass the mechanism test and are still left out: they are SAMPLING benches whose
    // GPU is the method rather than the subject, and this file's own "Sampling & Methods" note already names
    // them as belonging there. They are the first two candidates if Keith wants the drawer wider -- 13 of 15.
    //
    // *** TWO PAGES COLLIDED WITH UNPLACED, AND THEY RESOLVE DIFFERENTLY BECAUSE THEIR REASONS DIFFER. *** The
    // gate refuses a page that is both deliberately unplaced and assigned -- two answers to one question -- and
    // it was right both times. gpu-rig-check's recorded reason was "part of the nine-page render group WITH NO
    // DRAWER": a page waiting on a drawer to exist. One exists now and it is the adapter instrument itself, so
    // it is placed and its UNPLACED line is removed rather than left to contradict this one. The render group
    // is EIGHT now, not nine, and the panel it is waiting for is still Keith's call -- placing the instrument
    // does not name a render panel, and the other eight are untouched.
    // magmap-bench goes the other way and STAYS unplaced: its reason is "OWES A DEVICE VERDICT ... needs one
    // real-GPU run", which is an owed measurement rather than a missing drawer. Filing it here would discharge
    // nothing and would quietly answer a question that is still open, so it keeps its line and loses its slot.
    { id: "webgpu", tab: "webgpu", label: "WebGPU",
      note: "the unfiled pages that call requestAdapter -- open one and the adapter either answers or it does not",
      pages: [
          // v4331 -- gpu-rig-check and tsl-rig are NOT here, and that is main's call rather than mine. v4328 put
          // both in this drawer while main independently built RENDER TSL for exactly them; a page lands in one
          // drawer, and main's is the better filing -- tsl-rig is the TSL rig, and that drawer was named for
          // these pages ("the graphs, the pages that draw them, and the two that owe the rig a number"). v4328's
          // own note said the render group was waiting on a drawer nobody had named. It has been named.
          // What is left here is the adapter's own benchmark.
          "webgpu-bench.html",
          // v4590 -- device-present.html JOINS, from registerResidue's residue sweep: it compares three WebGPU
          // canvas-presentation readbacks, an adapter/device gate exactly like this drawer's own benchmark, and
          // it fills the drawer's last slot exactly (14 of 15 -> 15 of 15).
          "device-present.html",
          // Compute: the pages where WebGPU is doing the arithmetic.
          "fluid-webgpu.html", "fluid-webgpu-3d.html", "blobulator-gpu.html", "celltrack-viewer-gpu.html",
          // v4329 -- TWO FLEET KERNEL BENCHES JOIN, at Keith's ask, and they are the "click and test" case in
          // its purest form: each one's whole purpose is to run a WGSL kernel on a real adapter and SUBMIT A
          // REPORT. THE THIRD (magmap-bench) IS THE SAME CLASS AND IS NOT HERE FOR ONE REASON ONLY -- this
          // drawer is at 15 of 15 and there is no slot. That is a cap, not a judgement, and its UNPLACED line
          // now says so instead of the wrong reason it used to give.
          "hmc-bench.html", "ising-bench.html", "magmap-bench.html",
          // Render: WGSL fragment work, where a wrong adapter shows as a wrong picture rather than a wrong number.
          "blackhole.html", "wormhole.html", "wormhole-jump.html", "nebula.html", "gauges3000.html",
          "anime4k.html",
      ] },
    // Racing city (rounds 0..7 of docs/TSL-ROADMAP.md item 12) -- its own drawer, because it is an ARC and not a render pass: Kenney's
    // kits vendored and drawn (kenney-kit), the seeded grid track with CityGen's blocks (race-track), the car on box3d with the
    // pursuit driver (race-car), and the rounds to come (the brain that drives, the lab scene and its replay, the ribbon roads over the
    // git terrain, the destructible buildings). Filed the round the Arriving row crossed pageReach's 15 % cap (70 links of 465 pages):
    // three racing anchors had gone into Arriving one per round, which is the pile that row exists to prevent.
    { id: "racing", tab: "racing", label: "Racing City", note: "Kenney's kits, the grid track, the car on box3d, and the brains that will drive it",
      // v4590 -- building-lab.html JOINS, from registerResidue's second (judgement) pass: a seeded building
      // grammar is exactly "the destructible buildings" this drawer's own note already names as a coming round.
      pages: ["kenney-kit.html", "race-track.html", "race-car.html", "race-brain.html", "race-replay.html", "race-terrain.html", "race-crash.html", "race-lockstep.html",
              "building-lab.html"] },

    // v4590 -- NEW DRAWER, FROM registerResidue's RESIDUE SWEEP. Eight pages -- slug-curved, slug-device,
    // slug-fire, slug-morph, slug-projective, slug-rig, slug-text, slug-ticker -- share ONE machinery
    // (text/slugFont.js, and all but slug-text.html render/slugDevice.mjs too) and had NO drawer at all, unlike
    // every other cluster this sweep found, which merely lacked room in an existing one. That is the strongest
    // possible case for naming a panel: not a judgement call about which subject owns them, a family with zero
    // current home.
    { id: "slugtext", tab: "slugtext", label: "Slug Text", note: "the Slug GPU text rasteriser -- curves, morphs, rigging, projective and device transplant",
      pages: ["slug-text.html", "slug-device.html", "slug-curved.html", "slug-projective.html",
              "slug-morph.html", "slug-rig.html", "slug-fire.html", "slug-ticker.html"] },

    // v4590 -- NEW DRAWER, FROM registerResidue's SECOND (JUDGEMENT) PASS, Keith's explicit yes. Six pages --
    // ascii-avatar, ascii-object, ascii-shape, krbn-avatar, krbn-rigged, heerich-avatar -- share real machinery
    // (tools/krbn/glbMesh.js, tools/render-qa/asciify.mjs) and had no drawer, the same shape as Slug Text
    // (a family with zero prior home) rather than a drift out of an existing one.
    { id: "avatars", tab: "avatars", label: "Avatars", note: "character rendering: the ASCII cluster and the Krbn/Heerich rig family",
      pages: ["ascii-avatar.html", "ascii-object.html", "ascii-shape.html",
              "krbn-avatar.html", "krbn-rigged.html", "heerich-avatar.html",
              // 2026-12-22 -- finger-layer.html: a rigged character playing a body clip while a hand motion takes over its fingers (vendor/emotes and vendor/handcraft, MIT).
              "finger-layer.html",
              // 2026-12-23 -- the avatar line's own pages, out of Recent New Pages, which was full: Visi, two avatars talking, rigging, a high five by webcam, painting.
              "visi-avatar.html", "rig-avatar.html", "avatar-duet.html", "paint-model.html", "avatar-touch.html", "make-avatar.html", "avatar-town.html",
              // 2026-12-23 -- fingerspell.html: the same character spelling words in the American manual alphabet.
              "fingerspell.html"] },

    // v4590 -- NEW DRAWER, FROM registerResidue's SECOND (JUDGEMENT) PASS, Keith's explicit yes. Three pages --
    // toroidal-wave, wear-field, fog-of-war -- are a literal sequential family (v3837 a wraparound-buffer wave
    // sim, v3838 persistent accumulation over it, v3839 fog-of-war memory built the same way) with no drawer.
    // Three pages is the same founding size as Blobs and PetFBI, both real panels today.
    { id: "toroidal", tab: "toroidal", label: "Toroidal Buffers", note: "a wraparound buffer, what accumulates on it, and what it remembers",
      pages: ["toroidal-wave.html", "wear-field.html", "fog-of-war.html"] },
    // v4778 -- RTX, KEITH'S CALL: "Rtx can have its own link bucket on server.html." The four pages the rtx line
    // (claude/shader-porting-swek-ozgvb0) brought sat in UNPLACED from the merge, each with a plausible drawer by
    // subject and none by decision -- rtx-viewer wanted WebGPU, which is at MAX_PER_PANEL; es-box3d-6dof and
    // es-aircraft are a physics substrate wearing an es- prefix; fly-connectome had no neuron drawer at all. They
    // are filed by the LINE that made them, which is the decision Keith made, and four is above the founding size
    // of Blobs, PetFBI and Toroidal Buffers.
    // UNNUMBERED -- YOUTUBES, KEITH'S CALL: "we can make a link bucket on server.html that says YouTubes." One page today (channel.html, the template channel's videos and the GitHub repos they name) and a bucket by
    // decision, as RTX was: SweK Engine's own channel will be a second entry in the same page's index, and any later channel page belongs here.
    { id: "youtubes", tab: "youtubes", label: "YouTubes", note: "YouTube channels as pages: their videos, and the GitHub repos the videos name",
      pages: ["channel.html"] },
    { id: "rtx", tab: "rtx", label: "RTX", note: "the rtx line: the path-traced viewer, 6DOF and aerodynamic flight, and the fly connectome",
      pages: ["rtx-viewer.html", "es-box3d-6dof.html", "es-aircraft.html", "es-flight6dof.html", "fly-connectome.html"] },
    // v4778 -- FRUIT FLY BRAIN, KEITH'S CALL, AND THE FIRST SECTION WHOSE EVERY PAGE IS ALSO SOMEWHERE ELSE. Keith:
    // "There can be duplicate links in folder buckets. So Fruit Fly Brain could have its own link bucket too." Until
    // this round a page lived in exactly one drawer because the mover MOVED its one anchor; it now moves the anchor
    // for the FIRST section (in this array's order) that claims a page and CLONES it into every later one, so the
    // three pages below keep their homes in rtx, racing and endlesssky and show here as well.
    //
    // FILED BY WHAT THEY IMPORT, NOT BY THEIR NAMES -- the keyword probe has misled this file three times:
    //   fly-connectome.html  fetches vendor/male-cns/giant-fiber-circuit.json (the connectome itself) and builds its
    //                        meshes with render/maleCnsLoader.mjs, and fetches brain/gunnerTraceDemo.json to replay
    //                        gunnerPolicy's hidden layer on those neurons (v4778 review: the PAGE does the fetch, the
    //                        loader only shapes what it is given -- checked by reading both)
    //   race-brain.html      brain/drivePolicy.mjs (E-PG-masked core, epgTopology.mjs) and brain/gunnerPolicy.mjs
    //                        (Giant Fiber core, gfcTopology.mjs), and it TRAINS both recurrent cores
    //   es-box3d-fly3d.html  brain/pilotPolicy.mjs (Giant Fiber core, gfcTopology.mjs) flies team A, by default the
    //                        shipped pre-trained brain/pilotWeightsDefault.json rather than the identity-core handWeights()
    // AND THE FOUR THAT REACH IT AND ARE NOT HERE, each for a measured reason rather than a hunch:
    //   race-replay.html, physics-lab.html  import drivePolicy but drive only handWeights(), whose recurrent core is
    //                        left at zero -- a provable identity, so the connectome contributes nothing they run.
    //                        race-replay with the bridge up plays the lab's recorded log instead, through
    //                        drivePolicy's replay() (zero weights on the log), and that log was driven by
    //                        physics/raceKnob.mjs's driverOf() -- handWeights() again -- so the reason holds there too
    //   race-crash.html, race-terrain.html  reach drivePolicy only through raceReplayBake.mjs for carMesh and
    //                        CAR_COLOURS (its replay() runs zero weights on a recorded input log); no policy runs
    // A text match followed through imports also finds index, orrery, orrery-gpu, instruments, lab-home, method-lab,
    // panel-brain, race-car, es-box3d-6dof and es-aircraft, and every one of those is a COMMENT or a catalogue string
    // naming the module (main.js, orreryFleet, instruments, brainTrail, raceCar, autopilot6dof), not an import.
    { id: "flybrain", tab: "flybrain", label: "Fruit Fly Brain", note: "pages built on Janelia's male-cns connectome: the connectome, and the brains that drive, shoot and fly through it (a helicopter and a quadrotor among them, beside their hand autopilots); and a whole brain run neuron by neuron, on FlyWire's wiring once its files are loaded and on made-up wiring of the same size until then",
      pages: ["fly-connectome.html", "race-brain.html", "es-box3d-fly3d.html", "es-flight6dof.html", "rotorcraft-demo.html", "rotor-league.html",
              // 2026-11-13 -- fly-portrait.html: one duel's record of the circuit's 34 neurons, drawn (brain/flyPortrait.mjs). Renders, where the brushes' own page is, was full (15)
              "fly-portrait.html",
              // 2026-11-14 -- voxel-home.html: a builder from the voxel-home rounds puts up a house a block at a time (brain/voxelHomeShow.mjs)
              "voxel-home.html",
              // 2026-11-15 -- fly-escape.html: a fly runs home from what looms, in 3D and through its own eye (brain/flyEscapeShow.mjs)
              "fly-escape.html",
              // 2026-12-25 -- fly-brain.html: the whole-brain model of Shiu et al. run live on the GPU; Keith filed it here, beside fly-escape.html, when its week in Recent New Pages was over. The one page here on
              // another connectome (FlyWire's, loaded by the visitor), so the drawer's note names both
              "fly-brain.html",
              // 2026-12-24 -- fly-day.html: a day in the life of a fly, its eye on the card and its circuits from the connectome (brain/flyDay*.mjs)
              "fly-day.html",
              // 2026-11-16 -- fly-ram.html: two 6-DOF craft joust, one with a collision reflex over its pilot (brain/flyRamShow.mjs)
              "fly-ram.html",
              // 2026-12-22 -- rain-garden.html: a fly in the rain, from outside and through its own eye (brain/flyRainLife.mjs)
              "rain-garden.html",
              // 2026-12-30 -- rain-garden-flight.html: the same garden flown, watched from behind the fly. It READS
              // vendor/male-cns/giant-fiber-visual-retinotopy.json, so it is a page built on the connectome this tab is
              // for, and it is the flying view of rain-garden.html two lines up. Placed here rather than excused: an
              // exemption would have to say why a male-cns page does not belong in the male-cns tab, and there is no
              // such reason. It arrived linked from server.html but in neither list, which is what registerResidue
              // reports as residue.
              "rain-garden-flight.html",
              // 2026-12-27 -- catch-the-fly.html, out of Recent New Pages: you are the strike and a trained fly tries to get away. Keith was shown it on 2026-12-25.
              "catch-the-fly.html"] },
    // FSR, KEITH'S CALL: "Let's separate fsr into a link bucket." fsr.html and fsr-three.html sat in UNPLACED since
    // v4623 waiting on exactly this: the temporal/FSR arc gave fsr.html an adapter path, so it belonged in the WebGPU
    // drawer, which is at MAX_PER_PANEL, as is the techniques drawer (Renders) it used to sit in -- "a drawer decision,
    // not a merge's". Filed by the arc that made them, as RTX was. install-fsr-caches.html is FSR's own data (the
    // frame-generation harvests off fsr.html) and keeps its home on the opt-in shelf: it is claimed there first, so
    // this bucket gets a clone of its anchor (Keith's "duplicate links in folder buckets", v4778).
    { id: "fsr", tab: "fsr", label: "FSR", note: "AMD FidelityFX Super Resolution, reimplemented: the upscaler, on a three.js scene, and the frame-generation caches it harvested",
      pages: ["fsr.html", "fsr-three.html", "install-fsr-caches.html"] },
    // DENOISER, KEITH'S CALL: "Give the denoiser its own link bucket." denoise.html -- the learned path-tracer denoiser,
    // render/learned-denoiser-preregistration.md -- waited in UNPLACED from round 12: its drawer by subject was Renders,
    // beside path-tracer.html, and Renders is at MAX_PER_PANEL. It is the one page that runs the denoiser (found by
    // what imports render/denoiseDevice.mjs; fsr-three.html's "denoise" is RCAS's own switch, not this), so the drawer
    // founds at one page and grows as the arc does.
    // 2026-12-27 -- tsnc-demo.html, out of Recent New Pages (its week ended today): Intel's texture bundles decoded by a small trained network, the nearest neighbour this page has. Keith was shown it on 2026-12-25.
    { id: "denoiser", tab: "denoiser", label: "Denoiser", note: "small trained networks on the graphics card: the learned path-tracer denoiser beside the filter it was tested against, and Intel's neural texture bundles, decoded",
      pages: ["denoise.html", "tsnc-demo.html"] },
    // UNNUMBERED -- FLIGHT SIMULATION, KEITH'S CALL: "is there more than 1 sub page? is there more than 1 flight, 6dof, free flight pages? they can all be in a 'Flight Simulation' link bucket on Server.html." Every page that flies a craft
    // under a physics model, FILED AFTER the drawers that already hold most of them so that those keep their homes and these show here as well (the mover moves the anchor for the first section that claims a page and CLONES it into every
    // later one): the aircraft (flight.html, flight-gpu.html, flight-coop.html, es-flight6dof.html, es-aircraft.html, es-box3d-fly3d.html), the 6DOF and dogfight pages (es-box3d-6dof.html, dogfight.html, bomber.html, space-battleship.html), the
    // submarine tank (sub-aquarium.html) and the ships on the sea (battleship3d.html). flight-coop.html and battleship3d.html had NO anchor on server.html at all (nothing linked them from it); they have one in Arriving now.
    { id: "flightsim", tab: "flightsim", label: "Flight Simulation", note: "every page that flies an aircraft, a spacecraft, a ship or a submarine under a physics model: free flight, 6DOF, dogfights, the tank of submarines",
      pages: ["flight.html", "flight-gpu.html", "flight-coop.html", "es-flight6dof.html", "es-aircraft.html", "es-box3d-fly3d.html", "es-box3d-6dof.html", "dogfight.html", "bomber.html", "space-battleship.html", "sub-aquarium.html", "sub-tournament.html", "switchboard.html", "sea-ogre.html", "battleship3d.html"] },
    // UNNUMBERED (2026-11-14) -- SPACE COMBAT, KEITH'S CALL. space-duel.html arrived with Flight Simulation at its fifteen; asked whether it should have a drawer of its own or stay a loose link, Keith: "'Space Combat' is good." The pages that FIGHT in vacuum: the 6DOF fleet fight
    // (es-box3d-6dof.html), the capital ship against fighters (space-battleship.html) and the capital ship against a capital ship (space-duel.html). FILED AFTER Flight Simulation, so the first two keep their homes there and are CLONED here, and Flight Simulation stays at fifteen; the duel page lives here.
    { id: "spacecombat", tab: "spacecombat", label: "Space Combat", note: "the pages that fight in vacuum: the 6DOF fleets, a capital ship against fighters, a capital ship against a capital ship",
      pages: ["es-box3d-6dof.html", "space-battleship.html", "space-duel.html"] },
    // UNNUMBERED (2026-12-27) -- SPRITE STACKING. sprite-stack.html's week in Recent New Pages ran out and six more pages of the same work were days behind it. Keith: "lets move the sprite stacking page"; the drawer and
    // its name are the ones he was shown on 2026-12-25 (backlog page-drawers-2026-12). The one-file build of the adapters page, which waited in UNPLACED, stands beside the page it is made from.
    { id: "spritestack", tab: "spritestack", label: "Sprite Stacking", note: "a voxel model drawn as a stack of flat slices, natively in three.js: the viewer, the lab, the table, the tight quads, the world, the adapter ladder and the flicker questions (docs/sprite-stacking.md)",
      pages: ["sprite-stack.html", "sprite-stack-lab.html", "sprite-stack-table.html", "sprite-stack-tight.html", "sprite-stack-world.html", "sprite-stack-adapters.html", "sprite-stack-ties.html", "sprite-stack-adapters-standalone.html"] },
    // UNNUMBERED (2026-11-23) -- RECENT NEW PAGES, KEITH'S DEFAULT. Four new pages (splat-gpu, gizmo-demo, lights-demo, lights-gpu) had no drawer: the WebGPU one was full at 15 of 15 and
    // the rest were drawer decisions, so they sat in UNPLACED -- an inbox that, by this file's own v3227 finding, nobody empties. Keith: "By default, if a new page cannot be placed anywhere, it can go
    // into the Recent New Pages section. New pages that are less than a week old could also be listed." and, asked how to date a page: "use the file's first commit date, one week."
    // SO THE DEFAULT HOME OF A PAGE WITH NO DRAWER IS THIS ONE, AND IT IS A LEASE, NOT A HOME: every page here carries `added`, the date of its file's FIRST commit (git log --follow
    // --diff-filter=A, earliest), and once it is more than RECENT_DAYS (7) old it is OVERDUE -- pageSections-selfcheck goes red naming it, and it must go into a drawer or back into UNPLACED
    // with a reason. THAT IS HOW A PAGE "STOPS BEING RECENT AND DROPS OFF", which the Arriving row promised for 900 versions and never did. The date is declared, not read at load, because the
    // page is static markup and a shallow clone cannot read history; the gate checks the declaration against git instead (never later than git's earliest, and equal when the clone is full).
    // A page claimed by an earlier section keeps its anchor there and gets a clone here, as every duplicate does (v4778), so a page may be listed here AND in its drawer.
    { id: "recentnew", tab: "recentnew", label: "Recent New Pages", note: "new pages with no drawer yet, for a week from the day their file was first committed",
      // 2026-12-02 (v4937): the first four's week ran out (added 2026-11-21 and 22); they wait in UNPLACED for a drawer, as the lease says. Three arrived with the publish
      // merge's link of the pages epic-cori added: lights-three.html, sub-vs-ship3d.html and gl-timer-check.html.
      // v4938: coin-pusher.html, this line's Jolt coin pusher, linked on server.html in the ship that published it; first committed 2026-12-03.
      // v4943: sleigh.html, Santa's Sleigh (merged from claude/code-review-nr3a0i), linked on server.html in the ship that published it; first committed 2026-12-08.
      // v4943: lights-three.html, sub-vs-ship3d.html and gl-timer-check.html left -- their week ran out (the lease), so they wait in UNPLACED for a drawer.
      // v4948: coin-pusher.html and sleigh.html left -- coin-pusher's week ran out (added 2026-12-03) and sleigh's ends today (added 2026-12-08); Keith filed both under
      // Game Theory. vpinball.html (first committed 2026-12-15) is listed here for its week as well as in its drawer (Opt-in: somebody else's work), as the rule above allows.
      // v4949: pinball-brain.html, the pinball round's original table (merged from claude/tier-2-keys-patch-4lwhzk), linked on server.html in the ship that published it;
      // first committed 2026-12-15. Here for its week, then it waits in UNPLACED for the drawer Keith picks.
      // v4950: fly-brain.html, the fly brain run live in the browser (merged from claude/wizardly-einstein-wr30pd), linked on server.html in this ship (pageReach found it unlinked on the merged tree);
      // first committed 2026-12-17. Here for its week, then it waits in UNPLACED for the drawer Keith picks. 2026-12-25: its week ran out and it left; Keith filed it under Fruit Fly Brain.
      // Round C: sprite-stack.html, sprite stacking built natively in three.js (docs/sprite-stacking.md), linked on server.html beside the voxel viewer; first committed 2026-12-19.
      // Recorded by me, not on Keith's direction, because pageReach and pageIndex name a new page. Here for its week, then it waits in UNPLACED for the drawer Keith picks.
      // 2026-12-20: tsnc-demo.html (decode an Intel TSNC texture bundle in WGSL and look at it), first committed today; ours, with Intel's MIT licence in vendor/tsnc/. No drawer decided yet.
      // v4951 (the ship): the six sprite-stack pages of Rounds K to P (lab, table, tight, world and adapters; the adapters page's one-file build is in UNPLACED, below), linked on server.html in this ship because pageReach
      // found them linked from nowhere; all first committed 2026-12-20. Recorded by me, not on Keith's direction. Here for their week, then they wait in UNPLACED for the drawer Keith picks.
      // v4951 (the ship): openultron-orb.html, OpenUltron's neural orb as a server.html avatar choice (merged from claude/code-review-nr3a0i, which linked it on server.html and placed it nowhere;
      // registerResidue named it on the merged tree). First committed 2026-12-21. Here for its week by Keith's default, then it waits in UNPLACED for the drawer Keith picks.
      // 2026-12-23: visi-avatar.html, joshkim456/visi's face as a server.html avatar choice; first committed today. Here for its week by Keith's default, then it waits in UNPLACED for the drawer Keith picks.
      // Round Q (2026-12-23): fly-avatar.html, the procedural fly as an avatar choice in server.html (docs/fly-avatar.md), linked beside the Heerich avatar; first committed 2026-12-23.
      // Recorded by me, not on Keith's direction, because registerResidue named it. Here for its week, then it waits in UNPLACED for the drawer Keith picks (the Avatars drawer is the nearest fit).
      // Round RB (2026-12-23): rainbow.html, linked beside the sprite-stack pages. Recorded by me, not on Keith's direction; here for its week, then it waits in UNPLACED for the drawer Keith picks (beside sky.html fits).
      // 2026-12-23: vpinball.html and pinball-brain.html left -- their week ran out (both added 2026-12-15). vpinball.html stays in its drawer (Opt-in) and Keith filed pinball-brain.html under Game Theory.
      // 2026-12-23: avatar-duet.html and rig-avatar.html too, by the same default, and then avatar-touch.html and paint-model.html; that made 17, so all five of the avatar line's pages are in Avatars.
      // 2026-12-24: fly-brain.html left -- its week ran out (added 2026-12-17). Keith picked its drawer on 2026-12-25: Fruit Fly Brain (above).
      // 2026-12-25: catch-the-fly.html (you are the strike and a trained fly tries to get away), linked beside fly-escape.html; first committed today. Here for its week, then it waits in UNPLACED for the drawer Keith picks (Fruit Fly Brain fits).
      // 2026-12-24: fly-real.html, the published fruit fly model as an avatar choice and as a page with a larger view (docs/fly-real.md), linked beside the painted fly; first committed 2026-12-24.
      // Recorded by me, not on Keith's direction, because registerResidue names a new page. Here for its week, then it waits in UNPLACED for the drawer Keith picks (beside fly-avatar.html fits).
      // 2026-12-27: the seven sprite-stack pages left -- sprite-stack.html's week had run out (added 2026-12-19); they have a drawer of their own (Sprite Stacking, above).
      // 2026-12-27: tsnc-demo.html and catch-the-fly.html left for the drawers Keith was shown on 2026-12-25 (Denoiser, Fruit Fly Brain). openultron-orb.html and fly-avatar.html were to go to Avatars, which has filled up to its 15 since.
      // 2026-12-29: bomber-city.html, the bomber's fight over a real city (a test page, linked beside bomber.html); first committed today. Here for its week, then it waits in UNPLACED for the drawer Keith picks (beside bomber.html fits).
      added: { "fly-avatar.html": "2026-12-23", "rainbow.html": "2026-12-23", "fly-real.html": "2026-12-24", "bomber-city.html": "2026-12-29" },
      pages: ["fly-avatar.html", "rainbow.html", "fly-real.html", "bomber-city.html"] },
];

/** Keith: "use the file's first commit date, one week." A page in the recentnew section stays while it is at most this many whole days old. */
export const RECENT_DAYS = 7;
export const RECENT_ID = "recentnew";
/** Whole days from `added` (YYYY-MM-DD) to `now` (a Date or ISO string); NaN for a date that is not YYYY-MM-DD. */
export function ageDays(added, now) {
    if (typeof added !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(added)) return NaN;
    const a = Date.parse(added + "T00:00:00Z"), b = new Date(now).getTime();
    return Number.isFinite(a) && Number.isFinite(b) ? Math.floor((b - a) / 86400000) : NaN;
}
/** The pages of `section` that are OVERDUE at `now`: no valid `added`, or older than RECENT_DAYS. [{ page, added, age }] */
export function overdue(section, now, days = RECENT_DAYS) {
    const out = [];
    for (const page of section.pages) { const added = (section.added || {})[page], age = ageDays(added, now); if (!(age <= days)) out.push({ page, added, age }); }
    return out;
}

/** Keith's rule. A drawer of 25 is the flat row again with a lid on it. */
// v3434 -- KEITH'S RULE, RAISED FROM TEN: "allow the panel to grow past 10, but when it reaches the 15th item,
// that is when we need to consider a new panel." TEN WAS TOO TIGHT AND THE EVIDENCE WAS EIGHTEEN PANELS, FIVE OF
// THEM HOLDING THREE PAGES OR FEWER -- a cap that forces a new drawer per stray page trades one flat row for a
// flat row of drawers. Fifteen is the point at which a panel stops being readable at a glance, and the rule is
// RETROACTIVE: panels that fit under another heading and stay at or under fourteen when merged should merge.
export const MAX_PER_PANEL = 15;

/**
 * Pages DELIBERATELY LEFT IN ARRIVING, with the reason -- because an unplaced page and a page nobody has got to
 * look identical, and the second one gets placed by a guess.
 */
export const UNPLACED = new Map([
    ["room-scan.html", "the page a phone opens to send a video of a room to Avatar Town (2026-12-27); reached by a code on the town's page. Which drawer, if any, is Keith's call."],
    ["move-film.html", "the page a phone opens to send a film of you moving to Avatar Town (2026-12-27); reached by a code on the town's page. Which drawer, if any, is Keith's call."],
    // 2026-12-30 -- the three room pages of Avatar Town's measuring round (2026-12-28), linked from server.html in this
    // same change: pageReach reported them as BORN INVISIBLE, and linking them made them residue, so each needs a
    // judgement here. They are the same kind as room-scan.html and move-film.html two lines up -- companion pages a
    // phone or a headset opens from the town, not destinations of their own -- so they take the same shape of reason,
    // and WHICH DRAWER IS NOT MINE TO CHOOSE. Not excused to get a gate green: the alternative was to invent a drawer
    // for another chat's pages while its own round is still open.
    ["room-corners.html", "the page a phone opens to tap a room's corners and measure it for Avatar Town (2026-12-28, ui/roomPages.mjs); reached from the town. Which drawer, if any, is Keith's call."],
    ["room-headset.html", "the page a headset opens to measure the room it is in for Avatar Town (2026-12-28, ui/roomPages.mjs); reached from the town. Which drawer, if any, is Keith's call."],
    ["room-fly.html", "the headset page that puts a fly on your real walls (2026-12-28, ui/roomFlyHere.mjs); takes only roomNow and is reached from the town. Which drawer, if any, is Keith's call."],
    ["openultron-orb.html", "its week in Recent New Pages ran out (added 2026-12-21, moved here 2026-12-29) with no drawer chosen; which drawer is Keith's call (the Avatars drawer is the nearest fit)."],
    ["town-pinball.html", "Avatar Town as a table for Visual Pinball (2026-12-24). On the Play shelf (pageShelves.mjs); the drawer is Keith's call."],
    ["town-brain.html", "A guest's page for Avatar Town (2026-12-24): opened from the town's Invite friends on another computer. On the Avatars shelf (pageShelves.mjs); the drawer is Keith's call."],
    ["lights-three.html", "its week in Recent New Pages ran out (added 2026-11-28, moved here at v4943) with no drawer chosen; which drawer is Keith's call (clustered lights on three.js)."],
    ["sub-vs-ship3d.html", "its week in Recent New Pages ran out (added 2026-11-28, moved here at v4943) with no drawer chosen; which drawer is Keith's call (the sub against the ship in 3D)."],
    ["gl-timer-check.html", "its week in Recent New Pages ran out (added 2026-12-01, moved here at v4943) with no drawer chosen; which drawer is Keith's call (the GPU timer query check)."],
    ["splat-gpu.html", "its week in Recent New Pages ran out on 2026-12-02 (v4937) with no drawer chosen; the WebGPU drawer is full at 15 of 15, and which drawer is Keith's call (Gaussian splats on the card)."],
    ["gizmo-demo.html", "its week in Recent New Pages ran out on 2026-12-02 (v4937) with no drawer chosen; the WebGPU drawer is full at 15 of 15, and which drawer is Keith's call (the gizmos, view cube and grid)."],
    ["lights-demo.html", "its week in Recent New Pages ran out on 2026-12-02 (v4937) with no drawer chosen; the WebGPU drawer is full at 15 of 15, and which drawer is Keith's call (clustered lights on WebGL2)."],
    ["lights-gpu.html", "its week in Recent New Pages ran out on 2026-12-02 (v4937) with no drawer chosen; the WebGPU drawer is full at 15 of 15, and which drawer is Keith's call (clustered lights on WebGPU)."],
    // v4778-merge -- the four rtx-line pages that waited here (rtx-viewer, es-box3d-6dof, es-aircraft,
    // fly-connectome) were filed by Keith into their own RTX drawer above -- see that section's note.
    // fsr.html and fsr-three.html, which waited here from v4623 and v4776 for a drawer decision (the note below), were
    // given their own FSR drawer by Keith -- see that section's note. The note is kept for its history.
    // *** v4623-merge -- fsr.html, AND THE SENTENCE THIS FILE USED TO CARRY FOR IT IS NOW FALSE. ***
    //
    // It was placed in the techniques drawer with the reason "It is NOT in the WebGPU drawer beside anime4k
    // because it has no adapter path: it is CPU arithmetic end to end". THE TEMPORAL/FSR ARC MADE THAT
    // UNTRUE while it sat on another branch: fx/fsr/fsrGPU.js (v4588), render/temporalGPU.mjs (v4590),
    // render/motionVectorsGPU.mjs (v4592) and render/temporalRejectGPU.mjs (v4593) give the page EASU+RCAS,
    // resolve+accumulate and the motion vectors on an adapter, chained on one encoder.
    //
    // So the WebGPU drawer is where it now belongs on this file's own criterion -- and that drawer is at
    // 15 of 15, as is the techniques drawer once main's heightfield-vs-volume and ssao-compare land. Both
    // doors are shut, and which page leaves to make room is a judgement about the drawers, not about this
    // page. Filed here rather than guessed at, because a page in neither a section nor this map is RESIDUE
    // and would be placed by a guess -- which is the thing this map exists to prevent.
    // v4776-merge -- its three.js sibling arrived from the same line, linked from server.html beside it and in
    // neither list. It is a WebGPURenderer page, so it wants the same full drawer for the same reason; filed with
    // fsr.html so that whichever drawer decision places one can place both.
    // the denoiser arc -- denoise.html waited here from round 12 (Renders, its drawer by subject, at MAX_PER_PANEL) until
    // Keith gave it its own Denoiser drawer -- see that section's note.
    // *** v4314 -- ELEVEN OF THE TWELVE PAGES pageReach CALLED BORN-INVISIBLE, PLUS ONE OF MY OWN. ***
    //
    // They are linked from server.html now, which is what pageReach was asking for. They are ALSO here,
    // because registerResidue asks a second question pageReach does not: a page that is linked but in neither
    // a section nor this map is RESIDUE -- "an unplaced page and a page nobody got to look identical, and the
    // second one gets placed by a guess". Linking twelve pages and filing none would have moved that gate from
    // 46 to 58 while turning pageReach green, which is trading one register against another.
    //
    // *** THEY DO NOT LACK A HOME BECAUSE NOBODY LOOKED. THEY LACK A DRAWER THAT EXISTS. *** Read by
    // machinery rather than by title, the twelve fall into four groups:
    //
    //     render / fx passes   6   *** PLACED AT v4321 INTO THE NEW "Renders" DRAWER. *** This entry read
    //                          "Voxel & Render holds 14 of 15, so ONE could go in and five could not, and
    //                          picking which one would be arbitrary." That was true, and it was a description
    //                          of a MISSING PANEL rather than of six awkward pages. Splitting the drawer
    //                          placed all six at once.
    //     audio                sfx, spellbook -- audio/sfxModel.mjs and audio/sfxPlay.js. THERE IS NO AUDIO
    //                          DRAWER. This tree has 24 sections and not one of them is about sound.
    //     ui                   odometer -- ui/odometer.js. No UI drawer either.
    //     geometry / scene     destructible (physics/mesh/meshCSG.mjs), scene-view (three GLTFLoader)
    //
    // Naming a drawer decides what a panel is ABOUT rather than merely where things go, and this file already
    // records that as Keith's call ("THE RATCHET IS SUPPOSED TO GO DOWN AGAIN when a new section is named --
    // and naming it is Keith's call"). So the twelve are linked, findable, and each says what it is waiting
    // for, which is a different state from unexamined.
     ["ocean-default.html", "the default water drawn from the CPU Gerstner surface the physics stands on (slice 2 of ocean-optin-surface), with buoys; whether it joins a water drawer, a graphics drawer or the physics bench is Keith's, and waits for the opt-in sea (slice 4) so the two ocean pages can be placed together"],
     ["sea-host.html", "v4895 -- the same-origin host for the patched vendored sea (world/ocean/seaMain.mjs) that publishes window.seaApi; battleship3d and the sub-aquarium draw it. A host page, linked from server.html beside the other snow and sea pages and not yet filed in a drawer."],
     ["atlantis-host.html", "2026-12-05 -- the same-origin host for the vendored Atlantis (noniv/atlantis, MIT; generated by tools/ship/takeAtlantisPatch.mjs): alone it is upstream's page, with ?host the bomber page's scenery behind its main view (window.atlantisApi). Needs WebGPU. Linked from server.html beside the sea host since the v4939 publish; a host page, not yet filed in a drawer."],
     ["garden-host.html", "2026-12-05 -- the same-origin host for the vendored Abyssal Garden (noniv/abyssal-garden, MIT; generated by tools/ship/takeGardenPatch.mjs): alone it is upstream's page, with ?host the sub aquarium's underwater backdrop (window.gardenApi). Needs WebGPU. Linked from server.html beside the sea host since the v4939 publish; a host page, not yet filed in a drawer."],
     ["snow-deform.html", "v4895 -- the toroidal deformation field on the GPU (the snowflow lift, step 1): a drawing page for the read side. Linked from server.html and not yet filed in a drawer."],
     ["snow-gpu.html", "v4895 -- the snow frame on the GPU: clipmap, three shadow cascades, aerial perspective, glints, sastrugi and SSS, TAA. Linked from server.html and not yet filed in a drawer; Keith decides which drawer."],
     ["ocean-readings.html", "the rig's HUD readings of the vendored sea as a table, bars and a computed pixel-cost line, per adapter (slice 5 of ocean-optin-surface); it sits beside ocean-sea.html, ocean-default.html and ocean-spike.html and is placed with them, which is Keith's call"],
     ["ocean-sea.html", "the opt-in GPU sea (slice 4 of ocean-optin-surface): the vendored web-ocean sea behind the tier switch, timed from its own HUD and kept only if it holds the frame budget, with a computed table of where it differs from the physics surface; it sits beside ocean-default.html and ocean-spike.html and is placed with them, which is Keith's call"],
     ["ocean-spike.html", "a level-1 SPIKE of noniv/web-ocean in a frame, unnumbered and awaiting its first rig reading; whether it becomes a water drawer page, a graphics page or is dropped is the level-2 decision, which is Keith's and waits on that reading"],
    ["sfx.html", "audio/sfxModel.mjs -- THERE IS NO AUDIO DRAWER IN THIS TREE. Twenty-four sections and none of them is about sound, which is a gap a placement cannot close"],
    ["spellbook.html", "world/spellBook.mjs over physics/voxel/fracture.js and audio/sfxPlay.js -- it spans world, physics and audio, so any single drawer would be a third of the answer"],
    ["odometer.html", "ui/odometer.js -- a DOM/CSS widget, not a canvas page. There is no UI drawer, and it is the only page of its kind so far, which is not yet a panel"],
    ["destructible.html", "physics/mesh/meshCSG.mjs. csg.html sits in Voxel & Render and this would join it, but that drawer is at 14 of 15 and five other v4314 pages have an equal claim on the last slot"],
    ["scene-view.html", "three's GLTFLoader and OrbitControls -- a scene VIEWER rather than a render technique. Voxel & Render is the near fit and it has one slot; see the note above about why nothing took it"],
    // *** AND ONE THAT IS MINE. *** krbn-lyapunov.html was linked at v4313 and filed nowhere, so it entered
    // registerResidue's list in the same round it left pageReach's. THE GATE THAT WOULD HAVE CAUGHT IT WAS
    // ALREADY RED, which is how a red gate stops being a gate: nothing distinguishes 45 from 46.
    // *** v4321 -- TWO PAGES CAME OUT OF THE SPLIT DRAWER, AND SAYING WHY IS THE POINT OF SAYING ANYTHING. ***
    // csg and biome-map-demo were in "Voxel & Render" and are neither: csg imports physics/mesh (BSP mesh
    // booleans) and biome-map-demo imports world/worleyBiomes (procedural world generation). THE AMPERSAND WAS
    // CARRYING THEM -- a label broad enough to hold anything hides what it is holding -- and splitting the
    // drawer is what exposed them. Filing them into whichever half had room would have been the same evasion
    // in a narrower drawer, and the drawer count would have looked better for it.
    //
    // *** AND csg IS NOT ALONE: destructible.html HAS BEEN WAITING SINCE v4314 ON THE IDENTICAL IMPORT. ***
    // Two pages, one machinery (physics/mesh/meshCSG.mjs), no drawer -- which is now a costed argument for a
    // Geometry panel rather than a shrug, exactly as the render group's six were before this round.
    ["csg.html", "BSP mesh booleans (physics/mesh) -- came OUT of Voxel & Render at the v4321 split because it is neither half. destructible.html waits on the SAME import: two pages, one machinery, and the drawer that would hold both does not exist"],
    ["biome-map-demo.html", "world/worleyBiomes -- procedural world generation, not a voxel format and not a render technique. Came OUT of Voxel & Render at the v4321 split rather than being filed in whichever half happened to have room"],
    // *** v4315 -- THREE MORE FROM main's v4299-v4300, AND THEY MAKE THE RENDER-PANEL CASE CONCRETE. ***
    // All three import render/gpuDriven.mjs and gfx/device.js: they are the GPU-driven rendering path, one
    // coherent group of work. Voxel & Render still holds 14 of 15, so ONE of the three could go in and two
    // could not -- the identical arithmetic that left v4314's six render/fx pages here.
    //
    // WHICH IS NOW A NUMBER RATHER THAN A COMPLAINT: 6 render/fx + 3 GPU-driven = NINE PAGES waiting on one
    // decision. Naming a render panel would place nine; the last slot in Voxel & Render places one, chosen
    // arbitrarily from nine. That is the whole argument, and it is Keith's call because naming a drawer
    // decides what a panel is ABOUT.
    //
    // orrery-gpu is the one that would tempt a subject-based filing -- PL: Cosmic & Relativity has room for
    // two. ITS MACHINERY IS THE COMPUTE PASS, NOT THE ASTRONOMY: it is in the tree to show orbits placed by
    // three dispatches, and its own title says "on the GPU". Filed by machinery, like primitive-paint.
    // v4331 -- magmap-bench LEAVES THIS LIST TOO, and the merge is what made room. v4329 kept it out at 15 of
    // 15 and said so; main's Render TSL drawer then took gpu-rig-check and tsl-rig, which frees two slots, so
    // the third fleet bench joins the other two. The cap was the only thing holding it out, and it moved.
    // *** v4329 -- TWO BENCHES LEAVE THIS LIST, AND THE REASON ALL THREE WERE IN IT WAS WRONG. *** hmc-bench,
    // ising-bench and magmap-bench each carried "OWES A DEVICE VERDICT ... needs one real-GPU run" as their
    // reason for having no drawer. THAT CONFLATES TWO THINGS tools/render-qa/deviceOwed.mjs EXISTS TO KEEP
    // APART -- its own header says these pages "appear only as links in a pageSections drawer, which records
    // WHERE a page lives and not WHETHER IT HAS EVER SAID ANYTHING", so being in a drawer was always expected
    // and never implied a verdict. The register is the accountability; the drawer is the address.
    // THE TREE ALREADY PROVED IT: floor-atlas.html is in Sampling & Methods AND in OWES_VERDICT, both at once.
    // And the old reading was self-defeating -- it kept the page that would settle the debt out of every drawer,
    // so the only way to open one was to type its filename, which is why "no verdict has ever arrived" sat
    // inside the reason itself. All three are in the WebGPU drawer now, the third
    // arriving once the Render TSL merge freed its slot; deviceOwed.mjs still owes exactly what it owed.
    // v4329 -- gpu-rig-check.html and orrery-gpu.html LEFT for the Render TSL drawer Keith named; the nine-page
    // group that waited here since v4315 is down to this one. It is not a remainder: universe-gpu is gpuDriven
    // with no TSL in it at all, and following the other two into a TSL drawer because they used to be a trio
    // would be exactly the subject filing this register exists to refuse.
    ["universe-gpu.html", "render/gpuHaul.mjs over 694 systems and 300 haulers -- a flight integrated on the GPU because a still world makes position a function of the clock alone. The other two of its v4315 trio went to Render TSL at v4329 and this one has no TSL in it; it waits for a gpu-driven drawer, or for Keith to say it belongs in one that exists"],

    // *** v3358 -- PARKED IN ARRIVING DELIBERATELY, BECAUSE THEY OWE A MEASUREMENT NOBODY BUT KEITH CAN GIVE. ***
    // These four were filed in drawers, which is where a page goes when it is FINISHED. They are not finished:
    // each exists to produce a report from real hardware and none ever has (deviceOwed.mjs: received kinds NONE).
    // A drawer is where a page goes to be found once; Arriving is where it stays until somebody acts on it, and
    // that is the correct shelf for a page holding an open obligation. Each moves to a drawer the day its verdict
    // lands, and `node tools/render-qa/deviceOwed.mjs` prints which are still outstanding.
    // v4329 -- REASON CORRECTED, PLACEMENT UNCHANGED. This line used to say the owed verdict was why the page
    // was unfiled, which is the same conflation the three benches above were freed from: owing a measurement is
    // tracked by tools/render-qa/deviceOwed.mjs and says nothing about which drawer a page belongs in. This one
    // stays unplaced for the ordinary reason -- a consistency-board pair run across two peers is not a subject
    // any existing drawer is about, and naming that drawer is a decision nobody has made yet.
    ["consistency-fleet.html", "one side of a consistency-board pair, run across two peers -- no existing drawer is about that, and naming one is an open decision. It ALSO owes a device verdict (swek-consistency-route), which deviceOwed.mjs tracks and which is not a filing reason"],

    ["predict.html", "Keith: 'i assume predictions are physics labs items, if we are not sure they can stay in Arriving Pages and I will move those later.' NOT SURE -- these read as project-record pages rather than instruments"],
    ["predictions.html", "same: an open-predictions record, which is a different kind of thing from a lab device"],
    ["mc-flesh.html", "pulled OUT of celltrack: Keith says celltrack is its own large project and nothing else belongs in it. Grouping by subject rather than by machinery would have been a guess"],
    ["flesh.html", "pulled out of celltrack for the same reason -- Keith: 'i forget the other too right now', so placing it would be my guess and not his"],
    ["paramecium.html", "pulled out of celltrack for the same reason: a single-celled organism is celltrack's SUBJECT, not its machinery, and the gate rejected 'same' as a reason because a one-word note is how a decision becomes a shrug"],
    ["economy.html", "the spaceprojectsim economy probe: it belongs with a simulator that is not part of this tree"],
    ["join.html", "the fleet invite page -- it is a DOOR for somebody else, not a page of this project's own"],
    ["panel-gauge.html", "a panel fragment rather than a destination"],
    ["krbn-compare.html", "displaced from Voxel & Render at v3252 to keep that drawer at ten when amplified-diff.html joined it -- a subject comparison rather than an instrument, and Keith can swap them back in one line"],
    ["verify.html", "Keith: 'i am betting those last 3 pages are probably physics... i will look at those visually'. I had filed it under Rig Verify by NAME, and rig.html -- the system tool that runs about four hundred tests -- is in System Tools, so the chip and the page were never the same subject"],
    ["trace-truth.html", "same trio: probably a physics page rather than a rig-verification surface, and Keith will judge it on sight now that moving one is a one-line edit"],
    ["physics-verified.html", "same trio -- and the name says physics louder than it says verify"],
    ["codemap.html", "came OUT of Voxel & Render to make room: a code-city visualisation is not part of a voxel/render pipeline, and ten is the limit"],
    ["wallpaper.html", "came OUT of Voxel & Render for the same reason: a desktop wallpaper engine shares a renderer with that drawer and not a subject"],

    // *** v4590 -- registerResidue's RESIDUE SWEEP, FIRST PASS: THE PLACEMENTS THAT NEEDED NO JUDGEMENT AND ONE
    // THAT NEEDED CORRECTING. *** A background research pass read all 62 residue pages and proposed a section or
    // an exemption for each; the confident placements moved into SECTIONS above, and what is here is the pages
    // that stay unplaced for an honest, checkable reason rather than a guess. The remaining ~20 "needs Keith's
    // judgement" pages from that same pass are NOT here yet -- they are still residue, on purpose, pending his
    // review.
    ["bands.html", "physics/quantum/kronigPenney.js fits PL: Matter & Chaos exactly by subject, but that drawer is at MAX_PER_PANEL (15 of 15) with no slot to give it"],
    ["turing.html", "Brusselator reaction-diffusion fits PL: Matter & Chaos by subject, same as bands.html -- and the same full drawer"],
    ["office-floor.html", "the Roundhouse office manager is a textbook Physics Lab fit (an arc's front door, this file's own physicslab precedent), but physicslab is at MAX_PER_PANEL (15 of 15)"],
    ["excel.html", "the Excel half of the VBA bridge, companion to aibrain.html -- but GPU Brain is at MAX_PER_PANEL (15 of 15)"],
    ["orbs.html", "ui/stateOrb.js -- a DOM/CSS widget, not a canvas page. Same precedent as odometer.html above: there is no UI drawer in this tree"],
    ["report.html", "a fleet-version/ledger record page -- the same 'project-record, not an instrument' shape as predict.html and predictions.html above"],
    ["raycast.html", "v3823 -- Keith explicitly moved this OUT of System Tools back to Unsorted: 'raycast need to be moved out of System Tools and moved to swek engine unsorted.' It left systools' pages[] that round but never got an UNPLACED line of its own, so it read as drifted residue rather than as the deliberate move it was -- correcting that now, not re-litigating it"],
    ["ascii-video.html", "v3823 -- the SAME request, same round, same page missing its UNPLACED line: 'Ascii video ... need to be moved out of System Tools and moved to swek engine unsorted'"],
    ["android-peer.html", "box3d's Cross-Arch cluster is the right SUBJECT (peer grading across architectures), but its only anchor is the peer-picker TOOLBAR button (id=\"androidPeerBtn\"), above the Arriving header -- the mover can only move an anchor OUT OF Arriving (v3259's rule, the page-index.html toolbar trap), and there is none to take"],
    ["ios-peer.html", "same toolbar-only anchor as android-peer.html (id=\"iosPeerBtn\") -- no Arriving anchor exists for box3d to claim, though it is the right subject"],
    ["steamdeck-peer.html", "same toolbar-only anchor as its two peer siblings (id=\"steamdeckPeerBtn\") -- no Arriving anchor for box3d to claim"],
    // v4590 -- registerResidue's SECOND (JUDGEMENT) PASS. Nine pages that fit a real drawer by subject but have
    // no room in it this round, or fit no drawer at all -- reported rather than guessed at.
    ["beam.html", "elasticity/buckling is matter-shaped (\"dynamics\") but PL: Matter & Chaos is at MAX_PER_PANEL (15 of 15) and, unlike cosmic-web.html, has no cleaner second subject home to try instead"],
    ["euler-blast.html", "the same euler2d machinery PL: Fluids already holds several pipelines of, but that drawer reached MAX_PER_PANEL (15 of 15) this same round -- a capacity shortfall, not a taxonomy question"],
    ["little-planet.html", "a stereographic render pass over procPlanet.js -- a clean Renders fit, but Renders reached MAX_PER_PANEL (15 of 15) this same round"],
    ["render-review.html", "a render-batch review/publish tool -- no existing drawer is about curating and shipping what the engine already produced, and two pages is not yet a family (see youtube-export.html)"],
    ["skillbook.html", "a deterministic-mock trial/critic/verdict harness -- re-examined on this second pass and still no clean subject fit: not GPU Brain (no policy, no /ai/ route), not PetFBI (no lost-pet workflow)"],
    ["svg-forge.html", "an SVG-extrude-plus-holofoil shader technique -- a clean Renders fit, but Renders reached MAX_PER_PANEL (15 of 15) this same round"],
    ["water-2d.html", "a parallax water shader technique -- a clean Renders fit, but Renders reached MAX_PER_PANEL (15 of 15) this same round"],
    ["youtube-export.html", "a cross-subsystem showcase/export compositor -- no single drawer owns it, and paired with render-review.html it is still only two pages, not yet a family worth naming a drawer for"],
    ["zoom-blur.html", "a post-fx render pass over procPlanet.js -- a clean Renders fit, but Renders reached MAX_PER_PANEL (15 of 15) this same round"],
    ["cosmic-web.html", "fits PL: Cosmic & Relativity by subject (Zel'dovich large-scale structure), but already has a hand-written 'Blast Wax' convenience anchor elsewhere on the page -- the same two-anchor conflict pageSectionsReport-selfcheck.mjs caught for blob-selfie.html and backend-physics-check.html earlier this round"],
    ["blob-shock.html", "fits Blobs by subject ('metaballs hit by a shockwave'), but already has a hand-written 'Tomograph' convenience anchor elsewhere on the page -- same two-anchor conflict as cosmic-web.html"],
    ["blob-selfie.html", "fits PL: Optics & Imaging by subject (tomography/reconstruction over the blobulator), but already has a hand-written convenience anchor inside the fluidgpu panel -- claiming it in optics too would give it two anchors, which pageSectionsReport-selfcheck.mjs measures and correctly refuses"],
    ["backend-physics-check.html", "fits Box3D & Cross-Arch by subject (the box3d-vs-Jolt adjudicator), but already has a hand-written 'GPU adjudicator' convenience anchor inside another panel -- same two-anchor conflict as blob-selfie.html"],
    ["bzflag.html", "fits Game Theory by subject (its own chip is already lifted into this panel's chip row via CHIP_GROUPS), but its Arriving anchor would be a SECOND anchor alongside the 'Drive it' link already inside its own bzflag gpanel -- pageSectionsReport-selfcheck.mjs measures this and refuses it"],
    ["bzflag-info.html", "same bzflag cluster, same two-anchor conflict: an 'Open BZFlag page' link already sits inside the bzflag gpanel"],
    ["bzflag-test.html", "same bzflag cluster, same two-anchor conflict: a 'Network test' link already sits inside the bzflag gpanel"],
    ["rocket-league.html", "fits Game Theory the same way bzflag.html does, and fails the same way: an 'Open full page' link already sits inside its own rocketleague gpanel"],
    // UNNUMBERED (the v4874 ship; the four combat and submarine entries that stood here were REMOVED when Keith's Flight Simulation drawer claimed them) -- the three pages of the guns line, linked from server.html's Arriving area so that pageReach can see them (it caught all three
    // as born invisible at the first verdict). WHICH DRAWER IS KEITH'S CALL, as it was for the rtx pages: the fruit-fly drawer already holds es-flight6dof.html, whose pilots
    // these pages fly, but a combat page is not obviously a brain page, and the choice is one he makes with the three side by side.
    // UNNUMBERED -- the sub aquarium (WIP, the submarine line). Linked from Arriving so it is reachable, and it is the FISH BRAIN chip's click-through; the drawer is Keith's call: it is a brain page (the GFC pilots) AND a fleet page (peers send subs).
    // v4933 -- FOUR PAGES OF THE PLAYCANVAS LINE, linked from server.html (beside blackhole.html) at the ship so pageReach could see them. Which drawer is Keith's call:
    // the WebGPU drawer they would join is full at 15 of 15, and gizmo-demo and lights-demo are WebGL2. Waiting here, said, until he files them.
]);

/** Every page claimed by a section, flat. Arriving keeps what is NOT in here. */
export function claimedPages() {
    const out = new Set();
    for (const s of SECTIONS) for (const p of s.pages) out.add(p);
    return out;
}

/** The shape an export hands back: flat, readable, and editable by a person in a text box. */
export function toJSON() {
    return { version: 1, maxPerPanel: MAX_PER_PANEL,
             sections: SECTIONS.map((s) => ({ id: s.id, tab: s.tab, label: s.label, note: s.note, pages: s.pages.slice(), ...(s.added ? { added: { ...s.added } } : {}) })) };
}

/**
 * v3230 -- PROFILES: A TAILORED FRONT DOOR.
 *
 * Keith: "we shipped a version that only showed a certain set... a PetFBI person who posts lost pets on
 * Facebook would go to their server.html and only see the petfbi options. we have all the rest of the pages
 * complete and their functions already in the SweK Engine."
 *
 * A profile NAMES SECTIONS. It does not copy them, and it does not carry pages of its own -- a profile that
 * listed pages would be a third declaration of which page lives where, after the drawers and the page index,
 * and this session has watched that go wrong in nine files, three, four, and 59 of 82.
 *
 * *** A PROFILE IS A FILTER, NOT A PERMISSION, AND SAYING SO IS LOAD-BEARING. *** Hiding a chip does not remove
 * the page from the build, unlink the route, or stop anybody typing the URL. Every page still ships and still
 * works. If somebody ever needs a front door that genuinely WITHHOLDS something, that is a different mechanism
 * with a different name -- and the moment this one is mistaken for it is the moment it becomes dangerous.
 *
 * THE DEFAULT IS EVERY SECTION. An absent or unknown profile shows the whole engine, because a typo in a config
 * file must not silently hide two thirds of the front door.
 */
export const PROFILES = new Map([
    ["petfbi", { label: "PetFBI", sections: ["petfbi", "systools"],
                 note: "the lost-pet workflow plus the system tools needed to run the box it lives on" }],
    ["physics", { label: "Physics", sections: ["physicslab", "optics", "cosmic", "matter", "fluidgpu", "box3d"],
                  note: "the lab, the instruments and the solvers -- nothing about peers, ships or desktops" }],
    ["fleet", { label: "Fleet", sections: ["box3d", "nearshare", "systools", "brain"],
                note: "the machines and what runs on them" }],
]);

/** The sections a profile shows. An unknown or absent profile shows EVERYTHING, deliberately. */
export function sectionsFor(profile) {
    const p = PROFILES.get(String(profile || ""));
    if (!p) return SECTIONS.slice();
    return SECTIONS.filter((s) => p.sections.includes(s.id));
}

/**
 * v3231 -- CHIP GROUPS: THE SAME IDEA ONE LEVEL UP.
 *
 * The drawers fixed a row of 96 PAGE links. The CHIP row then had 32 buttons of its own, which is the same
 * problem wearing the mechanism that solved it. Keith named the first two groupings: the four game chips belong
 * together under "Game Theory", and "Rig Verify" is part of "System Tools".
 *
 * *** THE MEMBER CHIP IS MOVED INTO THE GROUP'S PANEL, NOT RECREATED THERE. *** Each of those buttons already
 * carries a click listener wired at load, a live status span the bridges write into, and a data-tab that pairs
 * it with its own panel. Rebuilding one would mean re-registering all three, and the status span would go quiet
 * in a way nobody would notice until they wanted it. appendChild MOVES the node with its listener attached --
 * the same move the page drawers use, for the same reason.
 *
 * THE MEMBER'S OWN PANEL IS UNTOUCHED and still opens where it always did. A group is a place to FIND the chip,
 * not a new home for what the chip does.
 */
/**
 * v3960 -- CHIP_PINNED: THE CHIPS THAT KEEP A HAND-SET ORDER. EVERY OTHER CHIP IS SORTED BY NAME.
 *
 * Keith, reading the topic row: "I know that the first items in SweK Engine Topics are defined to show in
 * order, but the rest of the category topics should be alphabetized if not set to show in order."
 *
 * *** THEY WERE NOT DEFINED TO SHOW IN ORDER. THERE WAS NO ORDER AT ALL. *** The row is static markup and the
 * chips sit in the sequence they were WRITTEN IN, one round at a time over nine hundred versions -- Email rules
 * and Asset Pipeline at the front because they are the oldest, Rocket League at the back because it is the
 * newest. It reads as deliberate from the front (the operational drawers really are first) and as nothing from
 * the middle onward, which is exactly how an accident looks when its first few entries happen to be right.
 *
 * SO THE INTENT IS WRITTEN DOWN RATHER THAN INFERRED FROM A FILE'S HISTORY. These are the SERVICE drawers --
 * the ones with live state you check rather than subjects you browse: is the mail rule armed, is the pipeline
 * draining, is RustDesk configured, how far has render-qa got. They are worth a fixed place because you look
 * for them by position, and a row that reshuffles them when somebody adds a topic is a row you have to re-read.
 *
 * EVERYTHING NOT NAMED HERE IS ALPHABETISED, which means a new subject drawer needs no edit to this list and
 * lands where its name says it should. That is the whole point: the default is the rule, not the exception.
 * (The pin list is by data-tab, not by label, so renaming a chip -- as v3960 renames three -- cannot silently
 * unpin it.)
 */
// v4039 -- "cloud" REMOVED, at Keith's request: "this button on the right of server.html needs to be
// completely removed." Its gtab/gpanel is gone (see server.html's own v4039 note), so a pin naming it would be
// exactly the "config line that does nothing" chipOrder-selfcheck.mjs already checks for on every OTHER pin.
// v4127 -- SEVEN PINS DROPPED, AND FOR TWO DIFFERENT REASONS. Keith: "these items do not get their own button
// on Server.html and can go in the alphabetized section" (roundhouse, terrain, crossarch, policymass) -- they
// keep their chip, they just stop being PINNED, which is exactly what this list is for: unpinning is how a chip
// joins the alphabetised run. Nothing is hidden and no panel is touched.
// The other three LEAVE the row entirely, into a group slot: renderqa and rigjob to System Tools ("this goes in
// System Tools") and brew to Mac System ("'Homebrew formula' goes in Mac System") -- see CHIP_GROUPS below.
// A chip that CHIP_GROUPS lifts out of the row must not also be pinned in it: the pin would be a config line
// that does nothing, which is the exact fault chipOrder-selfcheck.mjs checks for and v4039 removed "cloud" for.
export const CHIP_PINNED = [
    "rules", "render", "github", "rustdesk", "crossdesk", "nearshare", "celltrack",
];

export const CHIP_GROUPS = [
    { id: "gametheory", tab: "gametheory", label: "Game Theory",
      note: "the agents that play games, and the games they play",
      chips: ["endlesssky", "bzflag", "rocketleague", "ev"] },
    // Keith: "'Rig Verify' should be part of System Tools on Server.html". The systools chip already exists and
    // already holds the system-tool PAGES, so the group and the drawer are the same chip -- which is right:
    // rig.html and the Rig Verify surface are the same subject seen from two sides.
    // v4127 -- renderqa and rigjob JOIN, at Keith's ask ("this goes in System Tools"), by the same reasoning
    // that put "verify" here: they are rig surfaces seen from another side. Both are pure service panels that
    // claim no page in SECTIONS, so this moves a chip and strands nothing.
    { id: "systools", tab: "systools", label: "System Tools",
      note: "the rig, the ship ritual, the record -- and the live verify surface",
      chips: ["verify", "renderqa", "rigjob", "peerjobs", "idletraining"] },
    // v4127 -- Keith: "'Homebrew formula' goes in Mac System". `brew install swek-engine` is macOS-only by
    // construction, so it belongs with the other things that need a Mac rather than in the top row. The slot
    // it moves into is added to the macsystem gpanel in server.html the same round -- a group with no slot is
    // reported by the mover's own "NO SLOT" line rather than failing silently.
    { id: "macsystem", tab: "macsystem", label: "Mac System",
      note: "the Homebrew formula, filed with everything else that needs a Mac",
      chips: ["brew"] },
];
