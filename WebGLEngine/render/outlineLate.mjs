// WebGLEngine/render/outlineLate.mjs -- 2027-01-02 -- the outlines, drawn after the upscale.
//
// render/bloomPass.js's composite draws a dark line on both sides of every step in the scene's depth, one pixel of its own picture wide on each side. Under FSR 1 and FSR 2 that picture is smaller than
// the display, and a line of two of its pixels came out three wide and soft. With an upscaler on, main.js has the composite leave them out (`bloomPass.outlineLater`), and the upscaler's last step draws
// them here, one DISPLAY pixel on each side.
//
// WHETHER there is a line is asked as the composite asks it, of the same depth and by the same numbers: LINE_AT_GLSL has its Sobel, its bend and its thresholds, and its eye for grass. WHERE is new: the step
// lies somewhere between two pixels of the scene, and where four of them meet it is taken to run as the halfway line of a bilinear blend of "this side" and "the other", so a slanting edge gets a slanting
// line and not a staircase of scene pixels. Where the depth bends and does not step, two neighbours share the bend, and their shares say where
// between them it is; the line is as wide as the composite would draw it in pixels as small as the display's.
//
// THE COLOR goes on before the composite's tone mapping, corner shading and tint; here those have been done. INK_GLSL undoes them, mixes, and does them again, so a line over snow is as dark as it was.
// Gate: tools/ship/outlineLate-selfcheck.mjs.

/** float lineAt(vec2 p, float scale): how much of a line there is at `p`, and -1 where the depth is so even that none can be near: in scene pixels from the middle of the first; `scale` display pixels to a scene pixel. Wants uDepth, and uPicture, whose alpha marks grass. */
export const LINE_AT_GLSL = `
float lineDepth(float z) { float ndc = z * 2.0 - 1.0; return 100.0 / (500.1 - ndc * 499.9); }      // the composite's linearizeDepth, 2 n f / (f + n - ndc (f - n))
float lineAt(vec2 p, float scale) {
  ivec2 top = textureSize(uDepth, 0) - 1, at = clamp(ivec2(floor(p + 0.5)), ivec2(0), top);
  float z[9], l[9], lo = 2.0, hi = 0.0;
  for (int i = 0; i < 9; i++) { z[i] = texelFetch(uDepth, clamp(at + ivec2(i % 3, i / 3) - 1, ivec2(0), top), 0).r; lo = min(lo, z[i]); hi = max(hi, z[i]); }
  if (lo >= 0.999 || lo == hi) return -1.0;
  bool sky = z[4] >= 0.999;
  for (int i = 0; i < 9; i++) l[i] = lineDepth(z[i]);
  float gx = -l[0] - 2.0 * l[3] - l[6] + l[2] + 2.0 * l[5] + l[8], gy = -l[0] - 2.0 * l[1] - l[2] + l[6] + 2.0 * l[7] + l[8];
  float bend = max(max(abs(z[3] + z[5] - 2.0 * z[4]), abs(z[1] + z[7] - 2.0 * z[4])), max(abs(z[0] + z[8] - 2.0 * z[4]), abs(z[2] + z[6] - 2.0 * z[4])));
  float grad = min(length(vec2(gx, gy)), 4.0 * bend * l[4] * l[4] * 10.0), threshold = l[4] * 0.015 + 0.04, edge = smoothstep(threshold, threshold * 2.0, grad);
  if (edge <= 0.0 && !sky) return grad < 0.25 * threshold ? -1.0 : 0.0;
  float keep = 1.0;
  for (int i = 0; i < 9; i++) keep = min(keep, texelFetch(uPicture, clamp(at + ivec2(i % 3, i / 3) - 1, ivec2(0), top), 0).a);
  if (keep < 0.02) return 0.0;
  // How sharply the depth turns at this pixel and at the next one on each side, across and up. At a crease two neighbours share the turn, the nearer one having the more of it: that says where between them it
  // is. At a step they turn opposite ways, each as far as the step is high.
  vec2 off = p - vec2(at); float s = 1.0 / scale, line = 0.0, all[2], from[2], base[2];
  for (int i = 0; i < 2; i++) {
    ivec2 o = i == 0 ? ivec2(1, 0) : ivec2(0, 1); int d = i == 0 ? 1 : 3;
    float u = i == 0 ? off.x : off.y, here = z[4 - d] + z[4 + d] - 2.0 * z[4];
    float back = texelFetch(uDepth, clamp(at - 2 * o, ivec2(0), top), 0).r + z[4] - 2.0 * z[4 - d], fore = texelFetch(uDepth, clamp(at + 2 * o, ivec2(0), top), 0).r + z[4] - 2.0 * z[4 + d];
    float to = abs(fore) > abs(back) ? 1.0 : -1.0, next = to > 0.0 ? fore : back;
    if (next * here < 0.0 && abs(next) > 0.5 * abs(here)) {
      // a step, to the next pixel: where four pixels meet it runs halfway through a blend of this side and the other, so that a slanting edge has a slanting line
      int n = 4 + int(to) * d, e = i == 0 ? (off.y < 0.0 ? -3 : 3) : (off.x < 0.0 ? -1 : 1); float mid = 0.5 * (l[4] + l[n]), w = i == 0 ? abs(off.y) : abs(off.x), v = u * to; bool nearer = l[4] < mid;
      #define SAME(k) ((l[k] < mid) == nearer ? 1.0 : 0.0)
      float A = SAME(n), B = SAME(4 + e), C = SAME(n + e); vec2 slope = vec2(mix(A - 1.0, C - B, w), mix(B - 1.0, C - A, v));
      float steep = max(length(slope), 1e-3), inside = (mix(mix(1.0, A, v), mix(B, C, v), w) - 0.5) / steep * scale;      // display pixels into this side; below 0, into the other
      all[i] = 0.0; from[i] = 0.0; base[i] = s * (z[4 + d] - z[4 - d]);
      if (inside < 0.0 ? z[n] >= 0.999 : sky) continue;                // the sky has no line on its side
      float me = l[4], g = min(length(vec2(gx, gy)), 40.0 * bend * me * me); if (inside < 0.0) { me = l[n]; g = min(4.0 * abs(l[4] - me), 40.0 * abs(z[4] - z[n]) * me * me); }
      me = me * 0.015 + 0.04; line = max(line, smoothstep(me, me * 2.0, g) * clamp((abs(slope.x) + abs(slope.y)) / steep + 0.5 - abs(inside), 0.0, 1.0));      // its eight neighbours see a slanting step from further off
    } else {
      float share = next * here > 0.0 ? next / (next + here) : 0.0;
      all[i] = here / (1.0 - share); from[i] = u - to * share; base[i] = to > 0.0 ? 2.0 * s * (z[4] - z[4 - d]) + all[i] * s : 2.0 * s * (z[4 + d] - z[4]) - all[i] * s;
    }
  }
  if (sky) return line;
  // and what the composite would measure at a crease if its pixels were as small as the display's: the rise over two of them, in three rows, each of which the crease crosses a little further on; and the turn,
  // of which a corner sees both ways' together
  vec2 run = vec2(0.0), on = vec2(all[1] * all[0] == 0.0 ? 0.0 : clamp(all[1] / all[0], -2.0, 2.0), all[1] * all[0] == 0.0 ? 0.0 : clamp(all[0] / all[1], -2.0, 2.0)) * s;
  for (int i = 0; i < 2; i++) { for (int j = -1; j <= 1; j++) run[i] += (j == 0 ? 0.5 : 0.25) * clamp(from[i] + float(j) * on[i], -s, s); run[i] = base[i] + all[i] * run[i]; }
  float turn = s * (abs(all[0]) + abs(all[1])) - (abs(all[0]) > abs(all[1]) ? abs(all[0] * from[0]) : abs(all[1] * from[1]));
  return max(line, smoothstep(threshold, threshold * 2.0, 40.0 * l[4] * l[4] * min(length(run), max(turn, 0.0))));
}`;

/**
 * The same for a picture of one frame only, where nothing averages the steps of the scene's pixels away: a slanting edge runs along between two rows of them and shifts by one now and then. From here the edge is
 * followed both ways to where it shifts next, and is taken to run straight from the middle of one shift to the middle of the other. Where it turns a corner it does not shift, and stays square.
 */
export const LINE_STRAIGHT_REACH = 8;
export const LINE_STRAIGHT_GLSL = LINE_AT_GLSL.replace("float lineAt(vec2 p, float scale) {", `
float depthAt(ivec2 k) { return texelFetch(uDepth, clamp(k, ivec2(0), textureSize(uDepth, 0) - 1), 0).r; }
// From the edge between a and a + o, along s: how far it goes on before it shifts (x), and by what, half a pixel toward o or back (y); 0 where it ends otherwise
vec2 follow(ivec2 a, ivec2 o, ivec2 s, float la, float lb) {
  bool nearer = la < lb; float mid = 0.5 * (la + lb);
  for (int i = 1; i <= ${LINE_STRAIGHT_REACH}; i++) {
    float c = lineDepth(depthAt(a + i * s)), d = lineDepth(depthAt(a + i * s + o)); bool C = (c < mid) == nearer, D = (d < mid) == nearer;
    if (C && !D) { mid = 0.5 * (c + d); continue; }
    if (C == D) { bool next = (lineDepth(depthAt(a + i * s + (C ? 2 : -1) * o)) < mid) == nearer; if (next != C) return vec2(float(i) - 0.5, C ? 0.5 : -0.5); }
    return vec2(float(i) - 0.5, 0.0);
  }
  return vec2(${LINE_STRAIGHT_REACH}.5, 0.0);
}
float stepLine(vec2 p, ivec2 at, float scale, bool across) {
  ivec2 o = across ? ivec2(1, 0) : ivec2(0, 1), s = o.yx; vec2 off = p - vec2(at); float u = across ? off.x : off.y, t = across ? off.y : off.x, line = 0.0, z[7];
  for (int i = 0; i < 7; i++) z[i] = depthAt(at + (i - 3) * o);
  for (int i = 1; i < 5; i++) {                                         // the edges between this row's pixels, two on each side
    float here = z[i - 1] + z[i + 1] - 2.0 * z[i], next = z[i] + z[i + 2] - 2.0 * z[i + 1];
    if (next * here >= 0.0 || abs(next) < 0.5 * abs(here) || abs(here) < 0.5 * abs(next)) continue;
    int k = i - 3; float la = lineDepth(z[i]), lb = lineDepth(z[i + 1]), big = min(4.0 * abs(la - lb), 40.0 * abs(z[i] - z[i + 1]) * max(la, lb) * max(la, lb)); if (big < 0.04) continue;
    vec2 f = follow(at + k * o, o, s, la, lb), b = follow(at + k * o, o, -s, la, lb);
    // f.y at f.x and b.y at -b.x; a shift at one end only reaches to the middle
    float lean, place; if (f.y * b.y < 0.0) { lean = (f.y - b.y) / (f.x + b.x); place = f.y + lean * (t - f.x); } else { float m = 0.5 * (f.x - b.x), h = 0.5 * (f.x + b.x), e = t > m ? f.y : b.y; lean = e / h * (t > m ? 1.0 : -1.0); place = e * abs(t - m) / h; }
    float square = sqrt(1.0 + lean * lean), inside = (float(k) + 0.5 + place - u) / square * scale, me = inside > 0.0 ? la : lb;      // above 0: on a's side
    if ((inside > 0.0 ? z[i] : z[i + 1]) >= 0.999) continue;            // the sky has no line on its side
    float g = min(4.0 * abs(la - lb), 40.0 * abs(z[i] - z[i + 1]) * me * me); me = me * 0.015 + 0.04;
    line = max(line, smoothstep(me, me * 2.0, g) * clamp((1.0 + abs(lean)) / square + 0.5 - abs(inside), 0.0, 1.0));
  }
  return line;
}
float lineAt(vec2 p, float scale) {`).replace(/line = max\(line, smoothstep\(me, me \* 2\.0, g\) \* clamp\(\(abs\(slope\.x\).*\n/, "")
  .replace("  if (sky) return line;", "  line = stepLine(p, at, scale, abs(gx) > abs(gy));\n  if (sky) return line;");

/** vec3 ink(vec3 shown, float line, vec2 uv): the finished picture's color with that much of a line over it. */
export const INK_GLSL = `
uniform vec4 uInk;            // the line's color, and its strength
uniform float uInkVignette;
uniform vec4 uInkTint;        // render/bloomPass.js's uTintAway
vec3 inkAces(vec3 x) { return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0); }
vec3 inkUnAces(vec3 y) { vec3 a = 2.51 - 2.43 * y, b = 0.03 - 0.59 * y; return (sqrt(max(b * b + 0.56 * a * y, 0.0)) - b) / (2.0 * a); }
vec3 ink(vec3 shown, float line, vec2 uv) {
  float much = line * uInk.a; if (much < 0.004) return shown;
  const vec3 W = vec3(0.2126, 0.7152, 0.0722);
  vec2 d = uv - 0.5; float vig = 1.0 - uInkVignette * smoothstep(0.10, 0.55, dot(d, d)), gray = min(uInkTint.a, 0.98);
  vec3 left = max(1.0 - uInkTint.rgb, 0.02), y = shown / left;
  y = clamp((y - gray * dot(y, W)) / (1.0 - gray) / max(vig, 0.02), 0.0, 1.0);
  y = inkAces(mix(inkUnAces(y), uInk.rgb, much)) * vig;
  return mix(y, vec3(dot(y, W)), uInkTint.a) * (1.0 - uInkTint.rgb);
}`;

/** What INK_GLSL's uniforms want, from render/bloomPass.js's outlineLook(). `at` finds a uniform's place. */
export function setInk(gl, at, look) {
    gl.uniform4f(at("uInk"), ...look.color, look.strength); gl.uniform1f(at("uInkVignette"), look.vignette); gl.uniform4fv(at("uInkTint"), look.tintAway);
}

/** A last-step shader that ends in `frag = vec4(<color>, 1.0);`, with `line` inked over that color. */
export function inked(src, declare, line) {
    const end = src.lastIndexOf("frag = vec4("), close = src.lastIndexOf(", 1.0);"), main = src.indexOf("void main()");
    if (main < 0 || end < main || close < end) throw new Error("inked: no last line to draw on");
    return src.slice(0, main) + declare + INK_GLSL + "\n" + src.slice(main, end) + `frag = vec4(ink(clamp(${src.slice(end + 12, close)}, 0.0, 1.0), ${line}, gl_FragCoord.xy / vec2(textureSize(uTex, 0)))` + src.slice(close);
}
