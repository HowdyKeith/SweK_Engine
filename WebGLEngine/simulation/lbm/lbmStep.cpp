// WebGLEngine/simulation/lbm/lbmStep.cpp -- UNNUMBERED (the version is chosen at ship time)
//
// ONE STEP OF THE LATTICE, TWO CELLS AT A TIME: what lbm2d.js's and lbm3d.js's (and with a temperature thermal2d.js's and thermal3d.js's) plain JavaScript step does, to the same bit, as WebAssembly (carried as text in lbmStep.mjs, which says how to build it).
// The JavaScript stays: it is the reading copy, what a browser without WebAssembly runs, and what tools/ship/sameSolvers-selfcheck.mjs holds this to.
//
// Same bit means: every sum in the same order, every product grouped the same way, nothing fused (-ffp-contract=off), nothing left out because it multiplies by nought (an infinity times nought is not nought,
// and a flow that blows up is a thing this tree measures). Two things are done differently, and neither can be seen:
//   the force     where there is none, Guo's term is a nought. It is left out only where it provably is one and adding it changes nothing: see still()
//   the walk      a row is collided into a strip of its own and streamed as soon as the rows it lands on have been collided, while it is still in the cache, instead of in a second trip through memory
// The weights and the lattice's constants come from the JavaScript in K, so they keep their one definition.
typedef double d2 __attribute__((vector_size(16)));
typedef long long l2 __attribute__((vector_size(16)));
template <class V> struct Of;
template <> struct Of<double> { static const int N = 1; typedef long long M;
    static inline double get(const double* p, int) { return *p; } static inline void put(double* p, double v) { *p = v; }
    static inline double pick(bool m, double a) { return m ? a : 0.0; } };
template <> struct Of<d2> { static const int N = 2; typedef l2 M;
    static inline d2 get(const double* p, int q) { return (d2){p[0], p[q]}; } static inline void put(double* p, d2 v) { __builtin_memcpy(p, &v, 16); }
    static inline d2 pick(l2 m, d2 a) { return (d2)(m & (l2)a); } };

static const int EX2[9] = {0, 1, 0, -1, 0, 1, -1, -1, 1}, EY2[9] = {0, 0, 1, 0, -1, 1, 1, -1, -1};
static const int EX3[19] = {0, 1, -1, 0, 0, 0, 0, 1, -1, 1, -1, 1, -1, 1, -1, 0, 0, 0, 0}, EY3[19] = {0, 0, 0, 1, -1, 0, 0, 1, -1, -1, 1, 0, 0, 0, 0, 1, -1, 1, -1}, EZ3[19] = {0, 0, 0, 0, 0, 1, -1, 0, 0, 0, 0, 1, -1, -1, 1, 1, -1, -1, 1};

// K, as the JavaScript lays it: tau, cf, 1/cs^2, 1/(2 cs^4), 1/(2 cs^2), the force (x, y, z), then the weights
struct Const { double tau, cf, c1, c2, c3, g[3], w[19]; };
// ...and after it, for a lattice with a temperature: the energy's tau, gravity times the thermal expansion, and what the floor and every other wall are held at
struct Heat { Const k; double tauG, lift, hot, cold; };

static const double BIG = 1e300;
static inline bool all(int m) { return m != 0; }
static inline bool all(l2 m) { return m[0] && m[1]; }
static inline bool none(long long m) { return m == 0; }
static inline bool none(l2 m) { return !(m[0] | m[1]); }
static inline long long minusNought(double x) { long long b; __builtin_memcpy(&b, &x, 8); return b == (long long)0x8000000000000000ull ? -1 : 0; }
static inline l2 minusNought(d2 x) { return (l2)x == (l2){(long long)0x8000000000000000ull, (long long)0x8000000000000000ull}; }

// Is the force's term a nought that changes nothing? With g nought, |cf| <= 1 and the density of an ordinary size every product in it is finite, so the term is +0 or -0; and x + (+-0) is x unless x is -0.
// What it is added to, f - (f - feq) / tau, is -0 only where f is: a - b with a not -0 never is. So: no -0 among the cell's populations. (A velocity so large that the term would overflow has made feq not a
// number already, and then both ways are not a number; it needs no test.)
template <class V> static inline bool still(V r, typename Of<V>::M minus) { return none(minus) && all((r < BIG) & (r > -BIG)); }

// One cell, or two side by side. f: the cell's populations, one after another; out: a strip for each direction, `wide` apart
template <class V, int Q, bool D3> static inline void collide(const Const& K, bool quiet, const double* f, double* out, int wide, double* rho, double* ux, double* uy, double* uz, bool keep) {
    const int* X = D3 ? EX3 : EX2; const int* Y = D3 ? EY3 : EY2; typedef Of<V> O;
    V r = V{}, mx = V{}, my = V{}, mz = V{}, a[Q]; typename O::M minus = typename O::M{};
#pragma unroll
    for (int i = 0; i < Q; i++) { const V fi = a[i] = O::get(f + i, Q); minus |= minusNought(fi); r += fi; mx += fi * (double)X[i]; my += fi * (double)Y[i]; if (D3) mz += fi * (double)EZ3[i]; }
    const auto some = r > 0.0;
    const V vx = O::pick(some, mx / r + K.g[0] * 0.5), vy = O::pick(some, my / r + K.g[1] * 0.5), vz = D3 ? O::pick(some, mz / r + K.g[2] * 0.5) : V{};
    if (keep) { O::put(rho, r); O::put(ux, vx); O::put(uy, vy); if (D3) O::put(uz, vz); }
    V u2 = vx * vx + vy * vy; if (D3) u2 = u2 + vz * vz;
    const V c3u2 = K.c3 * u2; const bool skip = quiet && still<V>(r, minus);
#pragma unroll
    for (int i = 0; i < Q; i++) {
        const double ex = X[i], ey = Y[i], ez = D3 ? EZ3[i] : 0;
        V eu = ex * vx + ey * vy; if (D3) eu = eu + ez * vz;
        const V feq = K.w[i] * r * (1.0 + K.c1 * eu + K.c2 * eu * eu - c3u2);
        V to = a[i] - (a[i] - feq) / K.tau;
        if (!skip) {
            if (D3) to += K.w[i] * K.cf * r * (K.c1 * ((ex - vx) * K.g[0] + (ey - vy) * K.g[1] + (ez - vz) * K.g[2]) + K.c2 * 2.0 * eu * (ex * K.g[0] + ey * K.g[1] + ez * K.g[2]));
            else to += K.w[i] * K.cf * r * (3.0 * ((ex - vx) * K.g[0] + (ey - vy) * K.g[1]) + 9.0 * eu * (ex * K.g[0] + ey * K.g[1]));
        }
        O::put(out + i * wide, to);
    }
}

// A row of cells into its strips. back: which population a wall sends back in each direction
template <int Q, bool D3> static void collideRow(const Const& K, bool quiet, int nx, const double* f, const unsigned char* solid, const int* back, double* out, double* rho, double* ux, double* uy, double* uz, bool keep) {
    for (int x = 0; x < nx;) {
        if (solid[x]) { for (int i = 0; i < Q; i++) out[i * nx + x] = f[x * Q + back[i]]; x++; continue; }
        if (x + 1 < nx && !solid[x + 1]) { collide<d2, Q, D3>(K, quiet, f + x * Q, out + x, nx, rho + x, ux + x, uy + x, uz + x, keep); x += 2; continue; }
        collide<double, Q, D3>(K, quiet, f + x * Q, out + x, nx, rho + x, ux + x, uy + x, uz + x, keep); x++;
    }
}
// One direction's strip to the row it lands on, periodic along x
static inline void land(const double* from, double* row, int nx, int ex, int i, int Q) {
    if (ex == 0) { for (int x = 0; x < nx; x++) row[x * Q + i] = from[x]; }
    else if (ex > 0) { for (int x = 0; x + 1 < nx; x++) row[(x + 1) * Q + i] = from[x]; row[i] = from[nx - 1]; }
    else { for (int x = 1; x < nx; x++) row[(x - 1) * Q + i] = from[x]; row[(nx - 1) * Q + i] = from[0]; }
}

static void stream2(int nx, int ny, int y, bool periodicY, const double* strip, double* f) {
    for (int i = 0; i < 9; i++) { int ty = y + EY2[i]; if (periodicY) ty = (ty + ny) % ny; if (ty < 0 || ty >= ny) continue;   // off the grid: dropped, and what was there stays, as in the JavaScript
        land(strip + i * nx, f + (long)ty * nx * 9, nx, EX2[i], i, 9); }
}
template <class V> static inline void macro2(const Const& K, const double* f, double* rho, double* ux, double* uy) {
    typedef Of<V> O; V r = V{}, mx = V{}, my = V{};
#pragma unroll
    for (int i = 0; i < 9; i++) { const V fi = O::get(f + i, 9); r += fi; mx += fi * (double)EX2[i]; my += fi * (double)EY2[i]; }
    const auto some = r > 0.0; O::put(rho, r); O::put(ux, O::pick(some, mx / r + K.g[0] * 0.5)); O::put(uy, O::pick(some, my / r + K.g[1] * 0.5));
}

// WITH A TEMPERATURE: a second set of populations, g, carries it, and the warmth of a cell pushes on its momentum, up (y in two dimensions, z in three). Nothing is left out here, so there is nothing to prove.
template <class V, int Q, bool D3> static inline void collideHeat(const Heat& H, const double* f, const double* g, double* out, double* outG, int wide, double* rho, double* ux, double* uy, double* uz) {
    const Const& K = H.k; const int* X = D3 ? EX3 : EX2; const int* Y = D3 ? EY3 : EY2; const int* U = D3 ? EZ3 : EY2; typedef Of<V> O;
    V r = V{}, mx = V{}, my = V{}, mz = V{}, t = V{}, a[Q], b[Q];
#pragma unroll
    for (int i = 0; i < Q; i++) { const V fi = a[i] = O::get(f + i, Q); r += fi; mx += fi * (double)X[i]; my += fi * (double)Y[i]; if (D3) mz += fi * (double)EZ3[i]; t += b[i] = O::get(g + i, Q); }
    const auto some = r > 0.0; const V up = H.lift * t;
    const V vx = O::pick(some, mx / r), vy = D3 ? O::pick(some, my / r) : O::pick(some, my / r + up * 0.5), vz = D3 ? O::pick(some, mz / r + up * 0.5) : V{}, vu = D3 ? vz : vy;
    O::put(rho, r); O::put(ux, vx); O::put(uy, vy); if (D3) O::put(uz, vz);
    V u2 = vx * vx + vy * vy; if (D3) u2 = u2 + vz * vz;
    const V c3u2 = K.c3 * u2; const double push = D3 ? K.c1 : 3.0, turn = D3 ? K.c2 * 2.0 : 9.0;
#pragma unroll
    for (int i = 0; i < Q; i++) {
        V eu = (double)X[i] * vx + (double)Y[i] * vy; if (D3) eu = eu + (double)EZ3[i] * vz;
        const V shape = 1.0 + K.c1 * eu + K.c2 * eu * eu - c3u2; const double e = U[i];
        O::put(out + i * wide, a[i] - (a[i] - K.w[i] * r * shape) / K.tau + K.w[i] * K.cf * r * (push * (e - vu) * up + turn * eu * e * up));
        O::put(outG + i * wide, b[i] - (b[i] - K.w[i] * t * shape) / H.tauG);
    }
}
// Collide and stream both, then the temperature of every cell that is not a wall. A lattice of two dimensions is layers of one row, and its layers go up in y. back: the wall's for f, then the wall's for g
template <int Q, bool D3> static void heat(const Heat& H, int nx, int ny, int layers, bool round, bool adiabatic, double* f, double* g, const unsigned char* solid, const int* back, double* strips, double* rho, double* ux, double* uy, double* uz, double* T) {
    const long cells = (long)nx * ny, row = (long)nx * Q, half = row * ny, n = cells * layers; const int* IN = D3 ? EY3 : 0; const int* UP = D3 ? EZ3 : EY2;
    auto strip = [&](int l) { return l == 0 ? strips : strips + 2 * half * (1 + (l & 1)); };
    auto stream = [&](int l) { const double* from = strip(l);
        for (int i = 0; i < Q; i++) { int tl = l + UP[i]; if (round) tl = (tl + layers) % layers; if (tl < 0 || tl >= layers) continue;   // off the grid: dropped
            for (int y = 0; y < ny; y++) { const long to = (tl * (long)ny + (D3 ? (y + IN[i] + ny) % ny : 0)) * row, at = y * row + (long)i * nx; land(from + at, f + to, nx, D3 ? EX3[i] : EX2[i], i, Q); land(from + half + at, g + to, nx, D3 ? EX3[i] : EX2[i], i, Q); } } };
    for (int l = 0; l < layers; l++) {
        const double held = l == 0 ? H.hot : H.cold; double* to = strip(l);
        for (int y = 0; y < ny; y++) { const long at = l * cells + (long)y * nx; const double *F = f + at * Q, *G = g + at * Q; double *o = to + y * row, *q = o + half; const unsigned char* s = solid + at;
            for (int x = 0; x < nx;) {
                if (s[x]) { for (int i = 0; i < Q; i++) { o[i * nx + x] = F[x * Q + back[i]]; const double b = G[x * Q + back[Q + i]]; q[i * nx + x] = adiabatic ? b : -b + 2.0 * H.k.w[i] * held; } x++; continue; }
                if (x + 1 < nx && !s[x + 1]) { collideHeat<d2, Q, D3>(H, F + x * Q, G + x * Q, o + x, q + x, nx, rho + at + x, ux + at + x, uy + at + x, uz + at + x); x += 2; continue; }
                collideHeat<double, Q, D3>(H, F + x * Q, G + x * Q, o + x, q + x, nx, rho + at + x, ux + at + x, uy + at + x, uz + at + x); x++;
            } }
        if (l > 1) stream(l - 1);
    }
    if (layers > 1) stream(layers - 1);
    stream(0);
    for (long k = 0; k < n;) {
        if (solid[k]) { k++; continue; }
        if (k + 1 < n && !solid[k + 1]) { d2 t = d2{}; for (int i = 0; i < Q; i++) t += Of<d2>::get(g + k * Q + i, Q); Of<d2>::put(T + k, t); k += 2; }
        else { double t = 0; for (int i = 0; i < Q; i++) t += g[k * Q + i]; T[k] = t; k++; }
    }
}

extern "C" {
// strips: room for three rows (layers) of both
void heat2(const Heat* H, int nx, int ny, int periodicY, int adiabatic, double* f, double* g, const unsigned char* solid, const int* back, double* strips, double* rho, double* ux, double* uy, double* T) {
    heat<9, false>(*H, nx, 1, ny, periodicY, adiabatic, f, g, solid, back, strips, rho, ux, uy, ux, T);
}
void heat3(const Heat* H, int nx, int ny, int nz, int periodicZ, int adiabatic, double* f, double* g, const unsigned char* solid, const int* back, double* strips, double* rho, double* ux, double* uy, double* uz, double* T) {
    heat<19, true>(*H, nx, ny, nz, periodicZ, adiabatic, f, g, solid, back, strips, rho, ux, uy, uz, T);
}
// rho, ux and uy of every cell that is not a wall
void macros2(const Const* K, int nx, int ny, const double* f, const unsigned char* solid, double* rho, double* ux, double* uy) {
    const int n = nx * ny;
    for (int k = 0; k < n;) {
        if (solid[k]) { k++; continue; }
        if (k + 1 < n && !solid[k + 1]) { macro2<d2>(*K, f + (long)k * 9, rho + k, ux + k, uy + k); k += 2; }
        else { macro2<double>(*K, f + (long)k * 9, rho + k, ux + k, uy + k); k++; }
    }
}
// Collide and stream. strips: room for three rows. keep: write rho, ux and uy of before the step, which only an inflow that looks at them can see
void step2(const Const* K, int nx, int ny, int periodicY, int keep, double* f, const unsigned char* solid, const int* back, double* strips, double* rho, double* ux, double* uy) {
    const double acf = K->cf < 0 ? -K->cf : K->cf; const bool quiet = K->g[0] == 0 && K->g[1] == 0 && acf <= 1; const long one = (long)nx * 9;
    // Row 0 is held to the end: under periodicY it lands on the last row, which is not collided before then. The others take turns in two strips.
    auto strip = [&](int y) { return y == 0 ? strips : strips + one * (1 + (y & 1)); };
    for (int y = 0; y < ny; y++) {
        const long at = (long)y * nx;
        collideRow<9, false>(*K, quiet, nx, f + at * 9, solid + at, back, strip(y), rho + at, ux + at, uy + at, ux + at, keep);
        if (y > 1) stream2(nx, ny, y - 1, periodicY, strip(y - 1), f);
    }
    if (ny > 1) stream2(nx, ny, ny - 1, periodicY, strip(ny - 1), f);
    stream2(nx, ny, 0, periodicY, strips, f);
}
// The same in three dimensions, a layer where the other has a row. Periodic in all three; rho, ux, uy and uz are those of before the step, as in the JavaScript. strips: room for three layers
void step3(const Const* K, int nx, int ny, int nz, double* f, const unsigned char* solid, const int* back, double* strips, double* rho, double* ux, double* uy, double* uz) {
    const double acf = K->cf < 0 ? -K->cf : K->cf; const bool quiet = K->g[0] == 0 && K->g[1] == 0 && K->g[2] == 0 && acf <= 1; const long row = (long)nx * 19, one = row * ny;
    auto strip = [&](int z) { return z == 0 ? strips : strips + one * (1 + (z & 1)); };
    auto stream = [&](int z) { const double* from = strip(z);
        for (int y = 0; y < ny; y++) for (int i = 0; i < 19; i++) { const int ty = (y + EY3[i] + ny) % ny, tz = (z + EZ3[i] + nz) % nz; land(from + y * row + i * nx, f + ((long)tz * ny + ty) * row, nx, EX3[i], i, 19); } };
    for (int z = 0; z < nz; z++) {
        for (int y = 0; y < ny; y++) { const long at = ((long)z * ny + y) * nx; collideRow<19, true>(*K, quiet, nx, f + at * 19, solid + at, back, strip(z) + y * row, rho + at, ux + at, uy + at, uz + at, true); }
        if (z > 1) stream(z - 1);
    }
    if (nz > 1) stream(nz - 1);
    stream(0);
}
}
