// WebGLEngine/tools/ship/headToHead106-selfcheck.mjs -- NeDO's self-contact port (physics/xpbd/clothSelfContact.mjs),
// held to NeDO's own kernels (tools/ship/nedo-contact-fixtures.json) and to H106's recorded result.
//
// The registered result is NOT PORTED on check 3 (the 'nedo' gradient misses 1e-6 of NeDO's float32 on the folded
// case at 9.8e-6); this gate pins that verdict as recorded, and pins what does hold, so a change in either direction
// is seen. It never relabels the result.
//
// SABOTAGE LOG (each in an isolated copy, never the live tree):
//   filterKeys one ring short (rings - 2) -> rows 1, 2, 3, 6, 7 red by name.
//   the grid skipping each edge's next edge (b > a + 1) -> 0 red: a NULL sabotage, not a gap. Edges sorted by vertex
//     put mesh neighbours next to each other, and every such pair is already dropped by the 2-ring filter, so the
//     change never reached a kept pair. Replaced by: the grid binning edges without the radius pad in x -> rows 1, 2, 3, 7 red by name.
//   the edge-edge weight -t -> t -> rows 2, 3, 4, 7 red by name.
//   'exact' also adding the lagged friction gradient -> rows 4, 7 red by name.
//   the complex step returning zeros -> rows 4, 7 red by name.
//   difference() leaving the cloth terms out -> rows 4, 5b, 7 red by name.
//   the complex friction taking the linear branch only (d < 0) -> rows 4, 7 red by name.
import fs from "node:fs";
import * as H from "./headToHead106.mjs";
import * as IP from "../../physics/xpbd/incrementalPotential.mjs";
import * as SC from "../../physics/xpbd/clothSelfContact.mjs";

let fails = 0;
const ok = (name, c, d = "") => { console.log((c ? "  PASS  " : "  FAIL  ") + name + (d ? "   " + d : "")); if (!c) fails++; };
const FX = JSON.parse(fs.readFileSync(new URL("./nedo-contact-fixtures.json", import.meta.url), "utf8"));
const rows = FX.contact.map(H.caseOf), by = Object.fromEntries(rows.map((r) => [r.case, r]));

ok("1 NeDO's filter keys and edges, exactly, on all three cases; the grid search returns the brute-force pair set",
   rows.length === 3 && rows.every((r) => r.edges && r.vtFilter && r.eeFilter && r.gridIsBrute), JSON.stringify(rows.map((r) => r.pairs)));
ok("2 cloth_contact and cloth_friction within 1e-5 of NeDO's on every case; CLEAR is exactly zero",
   rows.every((r) => r.contact.ok && r.friction.ok) && by.clear.contact.port === 0 && by.clear.friction.port === 0 && by.folded.contact.port > 0 && by.crossed.friction.port > 0);
ok("3 the 'nedo' gradient: without pairs within 1e-7 on the two contact cases; the self-contact part within 1e-5 (NeDO's float32 on near-parallel edges)",
   by.folded.grad.withoutPairs < 1e-7 && by.crossed.grad.withoutPairs < 1e-7 && rows.every((r) => r.grad.clothPart < 1e-5) && by.clear.grad.clothPart === 0,
   rows.map((r) => r.grad.clothPart.toExponential(2)).join(","));
ok("4 the 'exact' gradient against central differences within 1e-6 on folded and crossed", by.folded.exact < 1e-6 && by.crossed.exact < 1e-6,
   `${by.folded.exact.toExponential(2)}, ${by.crossed.exact.toExponential(2)}`);

{ const c = FX.contact[0], n = c.rest.length / 3, m = IP.buildClothModel(c.rest, c.faces, c.pinned.map(Boolean), IP.NEDO_MATERIAL), x = Float64Array.from(c.x);
  const base = { inertial: Float64Array.from(c.inertial), current: Float64Array.from(c.current), planes: null };
  const a = IP.evaluate(m, x, base, { gradient: "exact" }), b = IP.evaluate(m, x, { ...base, clothPairs: { vt: [], ee: [] } }, { gradient: "exact" });
  ok("5 no pairs, or an empty pair list, leaves every term and the gradient bit-identical and the cloth terms zero",
     a.terms.cloth_contact === 0 && a.terms.cloth_friction === 0 && Object.is(a.total, b.total) && a.grad.every((g, i) => Object.is(g, b.grad[i])));
  const P = SC.detect(x, m.faces, m.edges, SC.filterKeys(m.faces, m.edges, n)), ctx = { ...base, clothPairs: P }, y = Float64Array.from(x);
  for (let i = 0; i < y.length; i++) y[i] += 1e-5 * Math.sin(7 * i);
  const d = IP.difference(m, y, x, ctx), e = IP.evaluate(m, y, ctx).total - IP.evaluate(m, x, ctx).total;
  ok("5b difference() includes the cloth terms: it agrees with the difference of totals", Math.abs(d - e) < 1e-12 * Math.max(1, Math.abs(e)) && Math.abs(d) > 0, `${d} vs ${e}`); }

ok("6 the filter at rings 1 drops only pairs sharing a vertex; at rings 2 it drops more (NeDO's default)",
   (() => { const f = new Int32Array([0, 1, 2, 1, 3, 2]), e = new Int32Array([0, 1, 0, 2, 1, 2, 1, 3, 2, 3]);
            const r1 = SC.filterKeys(f, e, 4, 1), r2 = SC.filterKeys(f, e, 4, 2);
            return r1.vt.has(0 * 2 + 0) && !r1.vt.has(0 * 2 + 1) && r2.vt.has(0 * 2 + 1) && !r1.ee.has(0 * 5 + 4) && r2.ee.has(0 * 5 + 4); })());

{ const r = JSON.parse(fs.readFileSync(new URL("../../brain/rig-results/head-to-head106.json", import.meta.url), "utf8"));
  ok("7 the recorded result reads NOT PORTED on check 3 alone, and this tree reproduces it", r.report[0] === "STAGE A: NOT PORTED -- check 3" &&
     H.report(rows, r.identity)[0] === r.report[0] && r.identity.fixtures && r.identity.hang, r.report[0]); }

console.log("headToHead106-selfcheck: " + (fails ? fails + " FAILED" : "all checks pass"));
process.exitCode = fails ? 1 : 0;
