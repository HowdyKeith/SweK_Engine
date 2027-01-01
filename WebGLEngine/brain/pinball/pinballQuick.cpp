// WebGLEngine/brain/pinball/pinballQuick.cpp -- UNNUMBERED (the version is chosen at ship time)
//
// A SIXTIETH OF A SECOND OF THE PINBALL TABLES OF ROUNDS 6 TO XR, to the same bit as brain/pinball/pinballVariant.mjs, pinballVariantX.mjs and pinballVariantXR.mjs (their substep, up to eight times).
// Every step that changes a number is theirs, in their order, in double precision and never fused (-ffp-contract=off). What is left out is work that changes nothing: a wall whose box the ball is not
// within reach of, a flipper it is too far from, a length that is plainly above or below what it is compared with. REACH holds those shortcuts a millionth away from the exact rule.
// The cosine and the sine are the caller's own; hypot is V8's (each divided by the larger, a Kahan sum, a root), and brain/pinball/pinballQuick.mjs uses this only where Math.hypot is that.
// It is built for, and carried in, brain/pinball/pinballQuick.mjs. S is the ball and the flippers, C the table's constants, W the walls (x1 y1 x2 y2), B the bumpers (x y r).
extern "C" __attribute__((import_module("js"), import_name("cos"))) double jsCos(double);
extern "C" __attribute__((import_module("js"), import_name("sin"))) double jsSin(double);
enum { X, Y, VX, VY, T, POINTS, HITS, LAUNCHES, STILL, PLAY, DONE, END, CAUGHT, F0, FIELDS = 5, UP0 = F0 + 2 * FIELDS, SN = UP0 + 2 };   // a flipper: ang, omega, held, locked, (spare)
enum { G_, OMEGA, CAP, RELAUNCH, BUMPERS_ON, CATCHING, NWALL, NBUMP, PLAYLIMIT, TIMELIMIT, F_X0, F_Y0, F_D0, F_X1, F_Y1, F_D1, XR, R_, WALL_E, BUMPER_E, KICK, PTS, FLIP_R, FLIP_E, FLIP_LEN, REST, UP, HOLD, LANE_X, STILL_L, STILL_S, GRACE, C_REACH, C_SPEED, C_UP, C_QUIET, DT, CN };
#define MAXW 128
#define MAXB 16
static double S[SN], C[CN], W[4 * MAXW], B[3 * MAXB], tipAng[2], tipX[2], tipY[2]; static int tipFor[2];
static inline double ab(double a) { return __builtin_fabs(a); }
static double hypot2(double a, double b) {
    a = ab(a); b = ab(b); const double m = a > b ? a : b; if (m == 0) return 0;
    double sum = 0, comp = 0; const double v[2] = {a, b};
    for (int i = 0; i < 2; i++) { const double n = v[i] / m, s = n * n - comp, p = sum + s; comp = (p - sum) - s; sum = p; }
    return __builtin_sqrt(sum) * m;
}
#define REACH 1e-6
/** hypot(a, b) < c, and the plain cases without the root. */
static inline bool shorter(double a, double b, double c) { const double q = a * a + b * b, r = c * c; if (q > r * (1 + REACH)) return false; if (q < r * (1 - REACH)) return true; return hypot2(a, b) < c; }
static inline void closest(double px, double py, double x1, double y1, double x2, double y2, double& cx, double& cy) {
    const double dx = x2 - x1, dy = y2 - y1, L2 = dx * dx + dy * dy; double t = L2 > 0 ? ((px - x1) * dx + (py - y1) * dy) / L2 : 0; t = t < 0 ? 0 : t > 1 ? 1 : t; cx = x1 + t * dx; cy = y1 + t * dy;
}
static void tip(int i, double ang) {
    if (tipFor[i] && tipAng[i] == ang) return;
    tipX[i] = C[F_X0 + 3 * i] + C[F_D0 + 3 * i] * C[FLIP_LEN] * jsCos(ang); tipY[i] = C[F_Y0 + 3 * i] + C[FLIP_LEN] * jsSin(ang); tipAng[i] = ang; tipFor[i] = 1;
}
static void flipper(int i) {
    const double fx = C[F_X0 + 3 * i], fy = C[F_Y0 + 3 * i], rad = C[R_] + C[FLIP_R], far = C[FLIP_LEN] + rad + REACH; if (ab(S[X] - fx) > far || ab(S[Y] - fy) > far) return;
    const double* s = S + F0 + FIELDS * i; tip(i, s[0]); double cx, cy; closest(S[X], S[Y], fx, fy, tipX[i], tipY[i], cx, cy);
    const double dx = S[X] - cx, dy = S[Y] - cy; if (dx * dx + dy * dy > rad * rad * (1 + REACH)) return; const double d = hypot2(dx, dy); if (d >= rad || d == 0) return;
    const double nx = dx / d, ny = dy / d; S[X] = cx + nx * rad; S[Y] = cy + ny * rad;
    const double w = s[1] * C[F_D0 + 3 * i], svx = -w * (cy - fy), svy = w * (cx - fx), rvx = S[VX] - svx, rvy = S[VY] - svy, vn = rvx * nx + rvy * ny;
    if (vn < 0) { S[VX] = svx + rvx - (1 + C[FLIP_E]) * vn * nx; S[VY] = svy + rvy - (1 + C[FLIP_E]) * vn * ny; }
}
static bool caughtOn(int i, double quiet) {
    const double fx = C[F_X0 + 3 * i], fy = C[F_Y0 + 3 * i]; if (!(S[Y] > fy) || ab(S[X] - fx) > C[C_REACH] + REACH || hypot2(S[X] - fx, S[Y] - fy) > C[C_REACH]) return false;
    tip(i, S[F0 + FIELDS * i]); double cx, cy; closest(S[X], S[Y], fx, fy, tipX[i], tipY[i], cx, cy); if (cx != fx || cy != fy) return false;
    return hypot2(S[VX], S[VY]) < C[C_SPEED] && quiet >= C[C_QUIET];
}
static double substep(const int* press) {
    double pts = 0; const double dt = C[DT], R = C[R_];
    for (int i = 0; i < 2; i++) { double* s = S + F0 + FIELDS * i;
        if (!press[i]) { s[2] = 0; s[3] = 0; } else { s[2] += dt; if (s[2] > C[HOLD]) s[3] = 1; }
        const double target = press[i] && s[3] == 0 ? C[UP] : C[REST], d = target - s[0], step = C[OMEGA] * dt;
        if (ab(d) <= step) { s[1] = d / dt; s[0] = target; } else { s[1] = (d > 0 ? 1.0 : -1.0) * C[OMEGA]; s[0] += s[1] * dt; }
        if (C[XR] != 0 && (s[0] - C[REST]) / (C[UP] - C[REST]) >= C[C_UP]) S[UP0 + i] = S[T]; }
    S[VY] -= C[G_] * dt; S[X] += S[VX] * dt; S[Y] += S[VY] * dt;
    const int nw = (int)C[NWALL], nb = (int)C[NBUMP]; const double e = C[WALL_E], near = R + REACH;
    for (int i = 0; i < nw; i++) { const double *w = W + 4 * i, x = S[X], y = S[Y];
        if ((x < w[0] - near && x < w[2] - near) || (x > w[0] + near && x > w[2] + near) || (y < w[1] - near && y < w[3] - near) || (y > w[1] + near && y > w[3] + near)) continue;
        double cx, cy; closest(x, y, w[0], w[1], w[2], w[3], cx, cy); const double dx = x - cx, dy = y - cy; if (dx * dx + dy * dy > R * R * (1 + REACH)) continue;
        const double d = hypot2(dx, dy); if (d >= R || d == 0) continue;
        const double nx = dx / d, ny = dy / d; S[X] = cx + nx * R; S[Y] = cy + ny * R; const double vn = S[VX] * nx + S[VY] * ny; if (vn < 0) { S[VX] -= (1 + e) * vn * nx; S[VY] -= (1 + e) * vn * ny; } }
    for (int i = 0; i < nb; i++) { const double *b = B + 3 * i, dx = S[X] - b[0], dy = S[Y] - b[1], rr = b[2] + R; if (dx * dx + dy * dy > rr * rr * (1 + REACH)) continue;
        const double d = hypot2(dx, dy); if (!(d < rr && d > 0)) continue;
        const double nx = dx / d, ny = dy / d; S[X] = b[0] + nx * rr; S[Y] = b[1] + ny * rr; const double vn = S[VX] * nx + S[VY] * ny, be = C[BUMPER_E];
        if (C[BUMPERS_ON] != 0) { const double back = -vn * be, out = back > C[KICK] ? back : C[KICK]; S[VX] += (out - vn) * nx; S[VY] += (out - vn) * ny; pts += C[PTS]; S[HITS]++; }
        else if (vn < 0) { S[VX] -= (1 + be) * vn * nx; S[VY] -= (1 + be) * vn * ny; } }
    for (int i = 0; i < 2; i++) { flipper(i); if (C[CATCHING] != 0 && S[CAUGHT] < 0 && !(S[X] > C[LANE_X]) && caughtOn(i, S[T] - S[UP0 + i])) S[CAUGHT] = i; }
    if (S[VX] * S[VX] + S[VY] * S[VY] > C[CAP] * C[CAP] * (1 - REACH)) { const double sp = hypot2(S[VX], S[VY]); if (sp > C[CAP]) { S[VX] *= C[CAP] / sp; S[VY] *= C[CAP] / sp; } }
    if (S[X] > C[LANE_X] && S[Y] < 1.5 + R + 0.2 && S[VY] <= 0 && S[T] > 0.05) { S[VY] = C[RELAUNCH]; S[VX] = 0; S[LAUNCHES]++; }
    S[T] += dt; S[POINTS] += pts; const bool lane = S[X] > C[LANE_X];
    if (!lane && shorter(S[VX], S[VY], C[STILL_S])) S[STILL] += dt; else S[STILL] = 0;
    if (S[CAUGHT] >= 0) { S[DONE] = 1; S[END] = 4; } else if (S[Y] < -R) { S[DONE] = 1; S[END] = 1; } else if (S[STILL] >= C[STILL_L]) { S[DONE] = 1; S[END] = 2; } else if (S[T] >= C[TIMELIMIT] - 1e-9) { S[DONE] = 1; S[END] = 3; }
    if (!lane) S[PLAY] += dt;
    if (S[DONE] == 0 && (S[PLAY] >= C[PLAYLIMIT] - 1e-9 || S[T] >= C[PLAYLIMIT] + C[GRACE] - 1e-9)) { S[DONE] = 1; S[END] = 3; }
    return pts;
}
extern "C" {
double* stateAt() { return S; } double* constAt() { return C; } double* wallsAt() { return W; } double* bumpersAt() { return B; }
double hypotOf(double a, double b) { return hypot2(a, b); }
void table() { tipFor[0] = tipFor[1] = 0; }   // after C has changed
double tick(int left, int right, int n) { const int press[2] = {left, right}; double p = 0; for (int k = 0; k < n && S[DONE] == 0; k++) p += substep(press); return p; }
}
