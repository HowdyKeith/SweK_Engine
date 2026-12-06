#!/usr/bin/env python3
# WebGLEngine/tools/flyLatticeCalibration.py -- UNNUMBERED (the version is chosen at ship time)
#
# THE MALE-CNS COLUMN LATTICE CALIBRATED TO THE EYE: Part 46 of brain/FLY_RETINOTOPY_RF_WIP.md (registered before any direction or angle of the eye map was read).
# Zhao et al. 2025's eye map (github.com/reiserlab/eyemap_T4, GPL-3; files read as data, its code never run) carried onto male-cns's hex lattice by the
# registered DRA-anchored alignment, and every LC4 and LPLC2 cell of vendor/male-cns/giant-fiber-visual-retinotopy.json given an azimuth and an elevation.
# Derived angles only: none of the repository's files is written. The readings are the registration's rules, computed here and not judged by hand.
#
#   python3 tools/flyLatticeCalibration.py --eyemap-dir <eyemap_T4/data> --retinotopy vendor/male-cns/giant-fiber-visual-retinotopy.json --out brain/flyLatticeCalibration.json
#
# Needs numpy and rdata. Reads male-cns's Mi1 columns and R7d/R8d terminals through Neuprint (the environment supplies the token; none is read here).
# Prints only what it wrote: the file is committed before it is read.
import argparse, hashlib, json, math, sys, urllib.request, re
import numpy as np

SERVER, DATASET = "https://neuprint.janelia.org/api/custom/custom", "male-cns:v1.0"
NB = [(1, 0), (1, 1), (0, 1), (-1, 0), (-1, -1), (0, -1)]
A_, B_ = np.array([1.0, 0.0]), np.array([-0.5, math.sqrt(3) / 2])
T_MAX, EDGE, LOOM = 60, 1.0, (50.0, 11.0)   # registered: offsets |t| <= 60; EDGE beyond 1.0 unit; Ache's loom at 50 deg to the cell's own side, 11 deg up

def sha256(p):
    h = hashlib.sha256()
    with open(p, "rb") as f:
        for c in iter(lambda: f.read(1 << 20), b""): h.update(c)
    return h.hexdigest()
def q(cy):
    r = urllib.request.Request(SERVER, data=json.dumps({"dataset": DATASET, "cypher": cy}).encode(), headers={"Content-Type": "application/json"})
    return json.load(urllib.request.urlopen(r, timeout=900))["data"]
def arr(v): return np.asarray(getattr(v, "values", v), dtype=float)
def emb(c): c = np.asarray(c, float).reshape(-1, 2); return c[:, :1] * A_ + c[:, 1:2] * B_
def azel(v): return float(math.degrees(math.atan2(v[1], v[0]))), float(90.0 - math.degrees(math.acos(max(-1.0, min(1.0, v[2])))))
def unit(az, el):
    a, e = math.radians(az), math.radians(el); return np.array([math.cos(e) * math.cos(a), math.cos(e) * math.sin(a), math.sin(e)])
def ang(u, v): return float(math.degrees(math.acos(max(-1.0, min(1.0, float(np.dot(u, v)))))))
def r3(x): return None if x is None else round(float(x), 3)

def symmetries():
    out, S = [], set(NB)
    for a in (-1, 0, 1):
        for b in (-1, 0, 1):
            for c in (-1, 0, 1):
                for d in (-1, 0, 1):
                    M = np.array([[a, b], [c, d]])
                    if abs(round(np.linalg.det(M))) == 1 and {tuple(int(x) for x in M @ np.array(n)) for n in NB} == S: out.append(M)
    if len(out) != 12: sys.exit(f"expected the hex lattice's 12 symmetries, found {len(out)}")
    return out

def sqrtm(C):
    w, V = np.linalg.eigh(C); return V @ np.diag(np.sqrt(w)) @ V.T

def main():
    ap = argparse.ArgumentParser()
    for k in ("--eyemap-dir", "--retinotopy", "--out"): ap.add_argument(k, required=True)
    a = ap.parse_args()
    import rdata
    D = a.eyemap_dir.rstrip("/")
    files = ["eyemap.RData", "med_ixy.RData", "hexnb_ind_dist.RData", "Mi1_ind.RData"]
    R = {f: rdata.read_rda(D + "/" + f) for f in files}
    eyemap = arr(R["eyemap.RData"]["eyemap"]).astype(int); ucl = arr(R["eyemap.RData"]["ucl_rot_sm"])
    med = arr(R["med_ixy.RData"]["med_ixy"]); nbd = arr(R["hexnb_ind_dist.RData"]["nb_dist_ucl"]); nbco = arr(R["hexnb_ind_dist.RData"]["nbco"]).astype(int)
    dra_mi1 = arr(R["Mi1_ind.RData"]["Mi1_ind_DRA"]).astype(int)
    if {tuple(x) for x in nbco.tolist()} != set(NB): sys.exit("Zhao's nbco is not the registered neighbour set")
    hexof = {int(m): (int(x), int(y)) for m, x, y in med.tolist()}
    zhex = np.array([hexof[int(m)] for m in eyemap[:, 0]])
    zdir = ucl / np.linalg.norm(ucl, axis=1, keepdims=True)
    zloc = np.array([np.nanmean(np.degrees(r[1:])) for r in nbd])
    rowof = {int(m): i for i, m in enumerate(eyemap[:, 0])}
    missing = [int(m) for m in dra_mi1 if int(m) not in rowof]
    if missing: sys.exit(f"{len(missing)} of {len(dra_mi1)} DRA indices do not resolve to a mapped column: stop (registered)")
    zset = {tuple(h) for h in zhex.tolist()}; zdra = {tuple(zhex[rowof[int(m)]]) for m in dra_mi1}
    ZE = emb(zhex)

    # male-cns columns and DRA through Neuprint
    cols = {"R": set(), "L": set()}
    for side, h1, h2 in q('MATCH (n:Neuron) WHERE n.type = "Mi1" AND n.assignedOlHex1 IS NOT NULL RETURN n.somaSide, n.assignedOlHex1, n.assignedOlHex2'):
        if side in cols: cols[side].add((int(h1), int(h2)))
    COL = re.compile(r"^ME_([RL])_col_(\d+)_(\d+)$"); dra = {"R": set(), "L": set()}
    for b, t, ri in q('MATCH (n:Neuron) WHERE n.type IN ["R7d", "R8d"] RETURN n.bodyId, n.type, n.roiInfo'):
        info = json.loads(ri) if isinstance(ri, str) else (ri or {})
        c = sorted([(v.get("pre", 0) + v.get("post", 0), m.group(1), int(m.group(2)), int(m.group(3))) for k, v in info.items() for m in [COL.match(k)] if m], reverse=True)
        if c: dra[c[0][1]].add((c[0][2], c[0][3]))

    syms, align = symmetries(), {}
    for side in ("R", "L"):
        mc = np.array(sorted(cols[side])); md = np.array(sorted(dra[side])) if dra[side] else np.zeros((0, 2), int)
        best = None
        for si, M in enumerate(syms):
            def counts(P, Zs):
                Z = np.array(sorted(Zs)); TP = P @ M.T
                d = (Z[None, :, :] - TP[:, None, :]).reshape(-1, 2)
                keep = (np.abs(d) <= T_MAX).all(1); d = d[keep] + T_MAX
                g = np.zeros((2 * T_MAX + 1, 2 * T_MAX + 1), int); np.add.at(g, (d[:, 0], d[:, 1]), 1); return g
            gd = counts(md, zdra) if len(md) else np.zeros((2 * T_MAX + 1,) * 2, int); go = counts(mc, zset)
            for tx in range(-T_MAX, T_MAX + 1):
                for ty in range(-T_MAX, T_MAX + 1):
                    key = (int(gd[tx + T_MAX, ty + T_MAX]), int(go[tx + T_MAX, ty + T_MAX]), -(abs(tx) + abs(ty)), -si)
                    if best is None or key > best[0]: best = (key, si, (tx, ty))
        (dh, ov, _, _), si, t = best; M = syms[si]
        ME = emb(mc @ M.T); mu_m, mu_z = ME.mean(0), ZE.mean(0)
        Aff = sqrtm(np.cov(ZE.T)) @ np.linalg.inv(sqrtm(np.cov(ME.T)))
        align[side] = {"M": M, "t": np.array(t), "Aff": Aff, "mu_m": mu_m, "mu_z": mu_z,
                       "report": {"symmetry": M.tolist(), "offset": list(t), "maleColumns": len(mc), "maleDraColumns": len(md), "zhaoColumns": len(zset), "zhaoDraColumns": len(zdra),
                                  "draHits": dh, "h": r3(dh / len(md)) if len(md) else None, "overlap": ov, "o": r3(ov / len(zset))}}

    def direction(p, side):
        dd = np.linalg.norm(ZE - p, axis=1); idx = np.argsort(dd)[:3]; w = 1.0 / np.maximum(dd[idx], 1e-9)
        v = (zdir[idx] * w[:, None]).sum(0); v = v / np.linalg.norm(v)
        if side == "L": v = v * np.array([1.0, -1.0, 1.0])
        return v, float(dd[idx[0]]), int(idx[0])
    ret = json.load(open(a.retinotopy)); cells = []
    for c in ret["cells"]:
        s = c["side"]; g = align[s]; xy = np.array([c["lo"]["x"], c["lo"]["y"]])
        pA = emb(g["M"] @ xy + g["t"])[0]; pB = g["mu_z"] + g["Aff"] @ (emb(g["M"] @ xy)[0] - g["mu_m"])
        vA, dA, iA = direction(pA, s); vB, _, _ = direction(pB, s)
        azA, elA = azel(vA); azB, elB = azel(vB)
        loom = unit((-1 if s == "R" else 1) * LOOM[0], LOOM[1])
        cells.append({"bodyId": c["bodyId"], "type": c["type"], "side": s, "lo": [c["lo"]["x"], c["lo"]["y"]], "azimuth": r3(azA), "elevation": r3(elA), "azimuthB": r3(azB), "elevationB": r3(elB),
                      "methodsDiffer": r3(ang(vA, vB)), "edge": dA > EDGE, "nearestDistance": r3(dA), "localAngle": r3(zloc[iA]), "fromAcheLoom": r3(ang(vA, loom))})
    h_ok = lambda th: all(align[s]["report"]["h"] is not None and align[s]["report"]["h"] >= th for s in ("R", "L"))
    interior = sum(not c["edge"] for c in cells) / len(cells); med_diff = float(np.median([c["methodsDiffer"] for c in cells]))
    if h_ok(0.5) and interior >= 0.9 and med_diff <= 10: q2 = "THE LATTICE IS CALIBRATED"
    elif h_ok(0.3) and med_diff <= 20: q2 = "THE LATTICE IS CALIBRATED ROUGHLY"
    else: q2 = "THE LATTICE IS NOT CALIBRATED"
    dpc = float(np.median([c["localAngle"] for c in cells]))
    q3 = "5 DEGREES A COLUMN HOLDS" if 4 <= dpc <= 6 else f"{round(dpc, 2)} DEGREES A COLUMN, NOT 5"
    q4 = {}
    for t in ("LC4", "LPLC2"):
        for s in ("R", "L"):
            cs = [c for c in cells if c["type"] == t and c["side"] == s]
            if not cs: continue
            az = np.array([c["azimuth"] for c in cs]); el = np.array([c["elevation"] for c in cs])
            q4[f"{t}_{s}"] = {"cells": len(cs), "azimuth": {"p5": r3(np.percentile(az, 5)), "median": r3(np.median(az)), "p95": r3(np.percentile(az, 95))},
                              "elevation": {"p5": r3(np.percentile(el, 5)), "median": r3(np.median(el)), "p95": r3(np.percentile(el, 95))}, "within20OfAcheLoom": sum(c["fromAcheLoom"] <= 20 for c in cs)}
    out = {"schema": 1, "registered": "brain/FLY_RETINOTOPY_RF_WIP.md Part 46", "eyemap": {"source": "github.com/reiserlab/eyemap_T4", "commit": "99d2a43", "licence": "GPL-3 (derived angles only; credit Zhao et al. 2025, Nature, doi 10.1038/s41586-025-09276-5)",
           "files": {f: sha256(D + "/" + f) for f in files}, "frame": "z up (equatorial normal), x front, y the fly's left; azimuth positive to the left; the map is the right eye, the left its mirror"},
           "maleCns": {"dataset": DATASET, "via": "Neuprint (environment token)", "retinotopy": a.retinotopy, "retinotopySha256": sha256(a.retinotopy)},
           "rules": {"tMax": T_MAX, "edge": EDGE, "acheLoom": {"azimuthToOwnSide": LOOM[0], "elevation": LOOM[1]}},
           "readings": {"Q2": q2, "Q3": q3}, "Q1": {s: align[s]["report"] for s in ("R", "L")},
           "Q2": {"interiorShare": r3(interior), "medianMethodsDiffer": r3(med_diff), "p90MethodsDiffer": r3(np.percentile([c["methodsDiffer"] for c in cells], 90))},
           "Q3": {"medianLocalAngle": r3(dpc), "p10": r3(np.percentile([c["localAngle"] for c in cells], 10)), "p90": r3(np.percentile([c["localAngle"] for c in cells], 90))},
           "Q4": q4, "cells": cells}
    with open(a.out, "w") as f: f.write(json.dumps(out, indent=1) + "\n")
    print(f"[flyLatticeCalibration] wrote {a.out} -- commit it before reading it")

if __name__ == "__main__": main()
