# WebGLEngine/tools/flyDayCourtPipSum.py -- UNNUMBERED. Forecast arithmetic for FLY_DAY_DEMO_WIP.md 25.1 (stage 13a's registration); it reads no data and runs no model.
# A mean-field sum on Shiu et al.'s equations (dv/dt = (g - (v - v0))/t_mbr, dg/dt = -g/tau, a kick of w_syn = 0.275 mV a synapse event): N synapses from cells that
# each fire at 150 Hz x a pip's Hann window (two cycles at 225 Hz, one pip every 34 ms). It prints the steady-state peak of v - v0, with no threshold, reset or noise.
# Run: python3 -I tools/flyDayCourtPipSum.py
import math
tau, tm, w, dt = 5.0, 20.0, 0.275, 0.01
pip, period = 2 / 225 * 1000, 34.0
def peak(N, pips=12):
    v = g = 0.0; best = 0.0; t = 0.0
    while t < pips * period:
        ph = t % period
        rate = 150e-3 * (0.5 - 0.5 * math.cos(2 * math.pi * ph / pip)) if ph < pip else 0.0   # events per ms per synapse
        g += w * N * rate * dt
        v += dt * (g - v) / tm
        g -= dt * g / tau
        if t > (pips - 2) * period: best = max(best, v)
        t += dt
    return best

for N in (1, 226, 320, 674, 666):   # one synapse; SAD109 and SAD096 from JO-A, SAD103 from JO-A and JO-B (12a″'s read); the left GF from JO-B (21.11)
    print(f"N {N:7.1f}: peak {peak(N):6.2f} mV")
print("spikes per pip per presynaptic cell:", round(150e-3 * pip * 0.5, 3))
