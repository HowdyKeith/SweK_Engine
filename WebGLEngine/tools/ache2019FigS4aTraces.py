#!/usr/bin/env python3
# WebGLEngine/tools/ache2019FigS4aTraces.py -- UNNUMBERED (the version is chosen at ship time), NOT GATED (it reads a PDF this tree does not carry; the file it writes is pinned
# LINE B: written on branch claude/epic-cori-2hm1my; its "Part N of brain/FLY_RETINOTOPY_RF_WIP.md" is line B's Part N, now in brain/FLY_PVLP011_LINE_B_WIP.md (see there).
# by brain/lplc2Population-selfcheck.mjs section 53 -- Part 143: no column's trace reaches the registered window, so no model run was made)
#
# THE FLY'S GIANT FIBRE TRACES ON ACHE ET AL. 2019's FIGURE S4A (LC11 x Kir controls, N = 6), FOR PART 142's HELD LEVEL (brain/FLY_RETINOTOPY_RF_WIP.md, registered before
# this was written). Ache, Polsky, Alghailani, Parekh, Breads, Peek, Bock, von Reyn and Card 2019, Current Biology 29:1073-1081.e4, doi 10.1016/j.cub.2019.01.079,
# Supplemental Information (mmc1.pdf), Figure S4A; CC BY 4.0.
#
# As registered:
#   the picture  page 5's one raster composited over white through its soft mask (as tools/ache2019FigS4aStim.py)
#   time         each column's own stimulus ramp, fitted between its 0 and 90 flats over its middle 70 percent; t = 0 where it leaves 0, its end at t = 90 / v (v the
#                column's label, 100 / 500 / 1000 / 2000 deg/s; Part 132's tool found factor 1 on column 1 against its 200 ms bar). Pixel time is linear in x.
#   voltage      the 4 mV bar (the one long dark vertical bar left of the trace row): mV per px = 4 / its length; levels relative to each trace's own mean over t < 0
#   the trace    the uncovered black row, tracked pixel column by pixel column from the stimulus row's left end (the lowest near-black run there), keeping at each
#                column the near-black runs touching the previous column's run (6 px either side); the trace's row is their rows' mean. The label "LC11 x Kir, N=6"
#                (black) is never touched: it is not joined to the trace. A break of more than 3 pixel columns before the stimulus row's right end stops the tool.
#   per column   the trace (t ms, mV), the baseline row, sigma (SD of the samples over t < 0 about the baseline, mV), the held window [ramp end + 100, + 150 ms)'s mean F
#                and its sample count, and whether the trace reaches the window's end (a column whose trace does not is NOT USABLE)
# Anything ambiguous stops the tool with a message: nothing is guessed.
#
#   python3 -I tools/ache2019FigS4aTraces.py --pdf <the supplement, mmc1.pdf> --out brain/ache2019FigS4aTraces.json
import argparse, hashlib, json, math, sys
import pdfplumber
from PIL import Image

VELOCITIES = [100, 500, 1000, 2000]
COLS = [(0, 950), (950, 1530), (1530, 2120), (2120, None)]      # Part 132's tool's column split
WINDOW_MS = (100, 150)
BAND = (880, 1145)                                               # the uncovered trace row: under the grey V_i2 row, over the stimulus row (checked empty at its edges)

def stop(msg): sys.exit("[ache2019FigS4aTraces] STOPPED: " + msg)
def ink(c): return sum(c) < 200
def near_black(c): return sum(c) < 150
def dark(c): return 30 <= c[0] <= 70 and max(c) - min(c) <= 6
def runs(flags, start=0, minlen=1):
    out, s = [], None
    for i, v in enumerate(list(flags) + [False]):
        if v and s is None: s = i
        if not v and s is not None:
            if i - s >= minlen: out.append((start + s, start + i - 1))
            s = None
    return out
def lsq(xs, ys):
    n = len(xs); mx = sum(xs) / n; my = sum(ys) / n
    b = sum((x - mx) * (y - my) for x, y in zip(xs, ys)) / sum((x - mx) ** 2 for x in xs); a = my - b * mx
    return a, b, max(abs(a + b * x - y) for x, y in zip(xs, ys))

def main():
    ap = argparse.ArgumentParser(); ap.add_argument("--pdf", required=True); ap.add_argument("--out", required=True); a = ap.parse_args()
    raw = open(a.pdf, "rb").read(); sha = hashlib.sha256(raw).hexdigest()
    page = pdfplumber.open(a.pdf).pages[4]; cap = " ".join((page.extract_text() or "").split())
    if "Figure S4" not in cap or "constant edge velocity" not in cap or "LC11 x" not in cap: stop("PDF page 5 does not carry Figure S4's caption (constant edge velocity, LC11 x Kir controls)")
    if len(page.images) != 1: stop(f"{len(page.images)} images on page 5 (one expected)")
    st = page.images[0]["stream"]; W, H = int(st.attrs["Width"]), int(st.attrs["Height"])
    if "SMask" not in st.attrs: stop("the image carries no soft mask")
    im = Image.composite(Image.frombytes("RGB", (W, H), st.get_data()), Image.new("RGB", (W, H), (255, 255, 255)), Image.frombytes("L", (W, H), st.attrs["SMask"].resolve().get_data())); px = im.load()

    # the 4 mV bar: the one long dark vertical run left of the traces in the band
    bars = [(x, r) for x in range(0, 260) for r in runs([dark(px[x, y]) for y in range(BAND[0], BAND[1])], BAND[0], 80)]
    xs_bar = sorted({b[0] for b in bars})
    if not xs_bar or xs_bar[-1] - xs_bar[0] > 8 or len({b[1] for b in bars}) != 1: stop(f"the 4 mV bar: {len(xs_bar)} columns of long dark vertical runs left of the traces, not one bar")
    (bt, bb) = bars[0][1]; bar_px = bb - bt + 1; mv_px = 4.0 / bar_px
    for y in (BAND[0], BAND[1] - 1):
        if any(near_black(px[x, y]) for x in range(260, W)): stop(f"near-black ink on the trace band's edge row {y}: the band does not hold the traces alone")

    cols = []
    for i, ((l, r), v) in enumerate(zip(COLS, VELOCITIES)):
        r = r or W
        # the stimulus: bands of rows with ink runs of 40 px or more in this column, between rows 1150 and 1420; three expected (the 90 flat, the 0 flat, the bar or axis under).
        # 40, not Part 132's 20: measured on the first run, which stopped -- column 1's shallow ramp breaks into ~20 px horizontal pieces and column 4's '2000 deg/s' label
        # makes a 25 px band, while every flat is 53 px or longer
        rows = {y: runs([ink(px[x, y]) for x in range(l, r)], l, 40) for y in range(1150, 1420)}
        bands = runs([bool(rows[y]) for y in range(1150, 1420)], 1150)
        if len(bands) != 3: stop(f"column {i + 1}'s stimulus row: {len(bands)} bands of long ink runs (3 expected)")
        (t0, t1), (b0, b1) = bands[0], bands[1]
        y90, y0 = (t0 + t1) / 2, (b0 + b1) / 2
        top_l = min(q[0] for y in range(t0, t1 + 1) for q in rows[y]); top_r = max(q[1] for y in range(t0, t1 + 1) for q in rows[y])
        bot_l = min(q[0] for y in range(b0, b1 + 1) for q in rows[y]); bot_r = max(q[1] for y in range(b0, b1 + 1) for q in rows[y])
        span = top_l - bot_r
        if span < 30: stop(f"column {i + 1}'s ramp spans {span} px (too short to fit)")
        fx, fy = [], []
        for x in range(int(bot_r + 0.15 * span), int(top_l - 0.15 * span) + 1):
            q = runs([ink(px[x, y]) for y in range(int(y90) - 5, int(y0) + 6)], int(y90) - 5)
            if len(q) != 1: continue
            fx.append(x); fy.append((q[0][0] + q[0][1]) / 2)
        if len(fx) < 0.5 * 0.7 * span: stop(f"column {i + 1}: only {len(fx)} clean ramp columns of {span}")
        ia, ib, res = lsq(fx, fy)
        xs0, xs90 = (y0 - ia) / ib, (y90 - ia) / ib
        ramp_ms = 90 / v * 1000; ms_px = ramp_ms / (xs90 - xs0)
        tms = lambda x: (x - xs0) * ms_px
        # the trace: tracked from the stimulus row's left end, on the lowest near-black run there
        x = bot_l
        q = runs([near_black(px[x, y]) for y in range(BAND[0], BAND[1])], BAND[0])
        if not q: stop(f"column {i + 1}: no near-black run at the stimulus row's left end (x {x})")
        prev = q[-1]; samples, gap = [], 0
        while x <= top_r:
            q = [s for s in runs([near_black(px[x, y]) for y in range(BAND[0], BAND[1])], BAND[0]) if s[0] <= prev[1] + 6 and s[1] >= prev[0] - 6]
            if q:
                rs = [y for s in q for y in range(s[0], s[1] + 1)]
                samples.append((x, sum(rs) / len(rs))); prev = (min(s[0] for s in q), max(s[1] for s in q)); gap = 0
            else:
                gap += 1
                if gap > 3: break
            x += 1
        last_x = samples[-1][0]
        pre = [y for (x, y) in samples if tms(x) < 0]
        if len(pre) < 20: stop(f"column {i + 1}: {len(pre)} samples before the ramp (20 or more needed for a baseline)")
        base = sum(pre) / len(pre); mv = lambda y: (base - y) * mv_px
        sigma = math.sqrt(sum((mv(y)) ** 2 for y in pre) / len(pre))
        lo, hi = ramp_ms + WINDOW_MS[0], ramp_ms + WINDOW_MS[1]
        win = [mv(y) for (x, y) in samples if lo <= tms(x) < hi]
        usable = tms(last_x) >= hi
        cols.append({"velocityDegPerS": v, "rampStartCol": round(xs0, 2), "rampEndCol": round(xs90, 2), "rampMs": ramp_ms, "msPerPx": round(ms_px, 5), "rampFitColumns": len(fx),
                     "rampFitMaxResidualPx": round(res, 3), "traceFromCol": samples[0][0], "traceToCol": last_x, "traceEndMs": round(tms(last_x), 2), "stoppedOnGap": last_x < top_r,
                     "baselineRow": round(base, 3), "preSamples": len(pre), "sigmaMv": round(sigma, 4), "windowMs": [lo, hi], "windowSamples": len(win),
                     "heldMv": round(sum(win) / len(win), 4) if win else None, "usable": bool(usable and win),
                     "trace": [[round(tms(x), 2), round(mv(y), 4)] for (x, y) in samples]})
    doc = {"schema": 1, "registered": "brain/FLY_RETINOTOPY_RF_WIP.md Part 142",
           "citation": "Ache, Polsky, Alghailani, Parekh, Breads, Peek, Bock, von Reyn and Card 2019, Current Biology 29:1073-1081.e4, doi 10.1016/j.cub.2019.01.079, Supplemental Figure S4A (mmc1.pdf page 5), LC11 x Kir controls (black), N = 6; CC BY 4.0",
           "pdfSha256": sha, "page": 5,
           "picture": f"the page's one {W} x {H} RGB image composited over white through its soft mask",
           "scaleBar": {"mV": 4, "px": bar_px, "mvPerPx": round(mv_px, 6), "columnPx": xs_bar, "rows": [bt, bb]},
           "band": list(BAND), "windowAfterRampMs": list(WINDOW_MS), "columns": cols}
    json.dump(doc, open(a.out, "w"), indent=1); open(a.out, "a").write("\n")
    print(f"[ache2019FigS4aTraces] wrote {a.out}  (pdf sha256 {sha[:16]}..., 4 mV = {bar_px} px)")
    for c in cols:
        print(f"  {c['velocityDegPerS']:>4} deg/s: ramp {c['rampMs']:.0f} ms over {c['rampEndCol'] - c['rampStartCol']:.1f} px (fit {c['rampFitColumns']} cols, resid {c['rampFitMaxResidualPx']} px); trace to {c['traceEndMs']} ms"
              f"{' (stopped on a gap)' if c['stoppedOnGap'] else ''}; {c['preSamples']} pre samples, sigma {c['sigmaMv']} mV; window {c['windowSamples']} samples, held {c['heldMv']} mV; usable {c['usable']}")

if __name__ == "__main__":
    main()
