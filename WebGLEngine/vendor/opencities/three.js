/*! OpenCities 0.2.1, https://opencities.dev | MIT License, (c) 2026 William Zhu and OpenCities contributors, see LICENSE | City data: ODbL, visible credit required, see ATTRIBUTION.md */
var be=(e,s)=>()=>(e&&(s=e(e=0)),s);var Ue,Xt,Yt,ot=be(()=>{Ue=(e,s,l,t,o,n,a,v,h)=>({body:e,across:s,along:l,long:t/2,wide:o/2,tall:n*l,front:a*l,rear:v*l,wheel:h*l}),Xt=[Ue("saloon",1,1,4.68,1.84,1.46,1.41,1.38,.33),Ue("hatchback",1,1.05,4.4,1.78,1.5,1.3,1.27,.32),Ue("hatchback",.96,.95,3.98,1.71,1.5,1.3,1.27,.32),Ue("pickup",1,1,5.64,2,1.84,1.78,1.68,.4),Ue("offroad",1,1,4.7,1.92,1.77,1.42,1.39,.375),Ue("bus",1,1,11.8,2.55,3.2,3.1,2.75,.48)],Yt={us:[270,370,100,170,35,14],ca:[260,370,140,150,25,14],au:[240,330,210,130,30,14],mx:[340,240,260,80,15,20],br:[300,220,370,50,5,20],cn:[440,330,150,8,7,20],in:[280,220,420,8,12,20],jp:[300,210,410,0,0,15],"":[270,260,380,6,9,20]};Yt.connector=Yt.us});import*as nt from"three";var Zo,Kt,Rt=be(()=>{Zo=2e3,Kt=`
  vec3 skyIn(vec3 d) {
    vec3 c = mix(mix(uHorizon, uMid, smoothstep(0.0, 0.3, d.y)), uSky, smoothstep(0.25, 0.8, d.y) * (1.0 - uStorm));
    if (uAir > 0.0) c = mix(c, film(textureLod(uDome, vec2(atan(d.z, d.x) * 0.15915494 + 0.5, sqrt(asin(clamp(d.y, 0.0, 1.0)) * 0.63661977)), 0.0).rgb * 0.74), 0.84 * uAir);
    return c;
  }
  // A street or a wall too far or too low to trace.
  vec3 streetIn(vec3 d) { return mix(uHorizon, uShade * vec3(0.34, 0.35, 0.37), smoothstep(0.0, 0.22, -d.y)); }
  #ifdef MIRROR
  /** The roofs from straight above, as depth, and the square they cover: x, z, half its width, and the height of its top. */
  uniform sampler2D uTops; uniform vec4 uTopsAt;
  float topOf(vec2 p) {
    vec2 s = (p - uTopsAt.xy) / uTopsAt.z * 0.5 + 0.5;
    if (max(abs(s.x - 0.5), abs(s.y - 0.5)) > 0.498) return -1e4;
    float z = textureLod(uTops, vec2(s.x, 1.0 - s.y), 0.0).r;
    return z > 0.9999 ? -1e4 : uTopsAt.w - z * ${Zo.toFixed(1)};
  }
  float seedOf(vec2 p) { vec3 q = fract(p.xyx * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
  // floor0 is the height of the street, and fine says whether the windows over there can still be told apart.
  vec3 mirrored(vec3 from, vec3 d, float floor0, float fine) {
    vec3 p = from; float gone = 0.0, step0 = 5.0, flat2 = max(length(d.xz), 0.05);
    bool met = false;
    for (int i = 0; i < 16; i++) {
      float go = step0 / flat2;
      vec3 q = p + d * go;
      if (q.y < floor0 || (d.y > 0.0 && q.y > uTopsAt.w)) break;
      if (q.y < topOf(q.xz)) {
        // Closer in on the wall.
        vec3 a = p, b = q;
        for (int k = 0; k < 5; k++) { vec3 m = (a + b) * 0.5; if (m.y < topOf(m.xz)) b = m; else a = m; }
        p = b; met = true; break;
      }
      p = q; gone += go; step0 *= 1.28;
    }
    if (!met) {
      if (d.y >= 0.0) return skyIn(d);
      // The street, in the shade of its buildings.
      return streetIn(d);
    }
    float e = uTopsAt.z / 1024.0 * 1.5, top = topOf(p.xz + d.xz / flat2 * e);
    vec2 up = vec2(max(topOf(p.xz + vec2(e, 0.0)), floor0) - max(topOf(p.xz - vec2(e, 0.0)), floor0), max(topOf(p.xz + vec2(0.0, e)), floor0) - max(topOf(p.xz - vec2(0.0, e)), floor0));
    vec2 side = length(up) > 1.0 ? -normalize(up) : -d.xz / flat2;
    // Buildings there keep one color each, by their height.
    float one = seedOf(vec2(floor(max(top, 0.0) * 1.5), 7.0)), row = (p.y - floor0) / 3.6, along = dot(p.xz, vec2(-side.y, side.x)) / 3.2;
    vec3 wall = mix(vec3(0.42, 0.44, 0.47), vec3(0.74, 0.68, 0.60), one) * (0.8 + 0.3 * seedOf(vec2(one * 91.0, 3.0)));
    float sharp = fine * (1.0 - smoothstep(120.0, 420.0, length(p - from))), hole = smoothstep(0.22, 0.3, fract(row)) * smoothstep(0.2, 0.28, fract(along)) * step(row, 400.0);
    float sun = max(dot(vec3(side.x, 0.0, side.y), uSun), 0.0) * (1.0 - uStorm * 0.75);
    vec3 c = wall * (uShade * 0.9 + uBeam * sun * 0.7);
    c = mix(c, mix(uShade * vec3(0.16, 0.20, 0.25), skyIn(normalize(vec3(side.x, 0.5, side.y))), 0.3), mix(0.42, hole * 0.62, sharp));
    c += vec3(1.0, 0.76, 0.46) * uNight * 0.7 * mix(0.12, hole * step(0.68, seedOf(vec2(floor(row), floor(along)))), sharp);
    c *= mix(0.7, 1.0, smoothstep(0.0, 14.0, p.y - floor0));
    return mix(c, airAt(normalize(vec3(d.x, 0.0, d.z))), smoothstep(100.0, 1400.0, length(p - from)) * 0.7);
  }
  #endif
`});var rt=be(()=>{});import*as Mt from"three";var St,Zt,Ht=be(()=>{St=`
  uniform sampler2D uDome;
  /** How far the drawn sky shows: 0 before it has loaded, and in a storm. */
  uniform float uAir;
  vec3 film(vec3 x) {
    vec3 c = clamp(x * (2.51 * x + .03) / (x * (2.43 * x + .59) + .14), 0., 1.);
    return mix(12.92 * c, 1.055 * pow(c, vec3(1. / 2.4)) - .055, step(.0031308, c));
  }
  vec3 airAt(vec3 d) {
    // The lowest row of the drawn sky is the horizon all around, without clouds. By night and with a low sun, the city's own color leads.
    vec3 c = uHorizon;
    float high = smoothstep(.08, .35, uDisc.y);
    if (uAir > 0.) c = mix(c, film(textureLod(uDome, vec2(atan(d.z, d.x) * .15915494 + .5, 0.), 0.).rgb * .74), mix(.25, .6, high * (1. - min(uNight * 4., 1.))) * uAir);
    // Air glows most where someone looks toward the sun, and a low sun leaves it orange.
    return c + (1. - min(c, 1.)) * uGlare * mix(uHorizon, vec3(1.), high) * pow(max(dot(d, uDisc), 0.), 6.) * mix(.25, .45, high) * uAir;
  }
`,Zt=`
  uniform sampler2D uNextDome;
  uniform float uBlend;
  uniform mat3 uEquator;
  float grain(vec2 p) {
    vec3 q = fract(p.xyx * .1031);
    q += dot(q, q.yzx + 33.33);
    return fract((q.x + q.y) * q.z);
  }
  float mist(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    f *= f * (3. - 2. * f);
    return mix(mix(grain(i), grain(i + vec2(1, 0)), f.x),
               mix(grain(i + vec2(0, 1)), grain(i + 1.), f.x), f.y);
  }
  vec3 drawnSky(vec3 d, vec3 gradient, vec3 stars, float sun, float dusk) {
    vec2 at = vec2(atan(d.z, d.x) * .15915494 + .5, sqrt(asin(clamp(d.y, 0., 1.)) * .63661977));
    vec4 sky = mix(textureLod(uDome, at, 0.), textureLod(uNextDome, at, 0.), uBlend);
    float veil = sky.a;
    if (sun > .9) {
      float a = degrees(acos(min(sun, 1.)));
      float disc = 1. - smoothstep(.34, .42, a);
      float halo = .04 / (a * a + .5) * (1. - smoothstep(5., 30., a));
      sky.rgb += uGlare * (1. - uNight) * 100. * veil * (disc + halo);
    }
    vec3 c = mix(gradient, film(sky.rgb * .74), .84);
    if (dusk > 0.) {
      vec3 p = uEquator * d;
      float band = exp(-9. * abs(dot(p, vec3(-.867666, -.198076, .455984))));
      vec2 q = (p.xy + p.z * vec2(.4, .8)) * 11.;
      float m = .55 * mist(q) + .3 * mist(q * 2.) + .15 * mist(q * 4.);
      c += (stars + vec3(.55, .6, .8) * band * m * m * .22 * dusk * smoothstep(.04, .28, d.y)) * veil;
      c += uGlare * pow(sun, 180.) * .45 * veil;
      c = mix(c, vec3(.93, .94, .90), smoothstep(.99972, .9998, sun) * dusk * veil);
    }
    return c;
  }
`});var ze,Jt,eo,De,it,Qo,Ke,q,Jo,to,oo,no,en,ro,tn,on,nn,ao,rn,an,sn,ln,cn,un,pr,fn,Pe=be(()=>{Rt();rt();Ht();ze={sky:"#4a80b4",mid:"#9dbfd6",horizon:"#ecdcc6",storm:"#a3abb4",water:"#3d6278",sand:"#e0d3b5"},Jt=[-.62,.6,.5],eo=`
  uniform vec3 uSun; uniform vec3 uDisc; uniform vec3 uBeam; uniform vec3 uShade; uniform vec3 uGround; uniform vec3 uGlare; uniform float uDark; uniform float uNight;
`,De=`
  ${eo}
  uniform vec3 uHorizon; uniform vec3 uMid;
  uniform float uFar;
  uniform float uSnow;
  ${St}
  /** Puts the air in front of a color. d: how deep it lies in the picture, at: where it is. Everything outdoors ends with this, so it also gives shade a cooler and sunlight a warmer tone. After Jetpack City, see DATA-LICENSE.md. */
  vec3 haze(vec3 c, float d, vec3 at) {
    float g = dot(c, vec3(0.3, 0.59, 0.11)), day = 1.0 - uNight;
    c = mix(c, c * c * (3.0 - 2.0 * c), 0.22 * day * step(g, 1.0));
    c *= mix(vec3(1.0), mix(vec3(0.95, 1.0, 1.05), vec3(1.03, 1.0, 0.95), smoothstep(0.08, 0.6, g)), day * (0.3 + 0.7 * uAir));
    vec3 way = at - cameraPosition; float t = max(length(way), 0.001); way /= t;
    // Air is thickest near the ground, so towers rise out of it. This is the mean along the line of sight.
    float a = max(cameraPosition.y, 0.0) / 140.0, b = max(at.y, 0.0) / 140.0, low = abs(b - a) < 0.01 ? exp(-a) : (exp(-a) - exp(-b)) / (b - a);
    float much = mix(1.7, 1.2, min(uNight * 4.0, 1.0)) * max(t / uFar - 0.2, 0.0) * (0.45 + 0.9 * low);
    // Blue light is scattered most, so far things turn blue first.
    vec3 through = exp(-much * vec3(0.86, 1.0, 1.2)), air = airAt(way);
    vec3 blue = mix(air, uMid, 0.6 * exp(-much) * uAir * (1.0 - 0.7 * max(dot(way, uDisc), 0.0)));
    return mix(c * through + blue * (1.0 - through), air, smoothstep(uFar * 0.5, uFar * 1.25, d));
  }
`,it=`
  #ifdef PHOTO
  uniform sampler2D uPhotoNear; uniform sampler2D uPhotoMid; uniform sampler2D uPhotoFar; uniform float uPhoto; uniform float uTown; uniform float uOpen; uniform vec3 uWidth; uniform vec2 uNearAt; uniform vec2 uMidAt;
  #ifdef STREAMED_SCENERY
    uniform sampler2D uPhotoAtlas; uniform sampler2D uPhotoLookup; uniform vec3 uPhotoGrid; uniform float uPhotoLookupSize;
    vec3 photoAt(sampler2D base, vec2 uv, float grid, float band) {
      vec2 point = vec2(uv.x, 1.0 - uv.y) * grid;
      vec2 cell = floor(point);
      if (min(cell.x, cell.y) >= 0.0 && max(cell.x, cell.y) < grid) {
        vec2 address = (cell + vec2(0.5, band * uPhotoLookupSize + 0.5)) / vec2(uPhotoLookupSize, 3.0 * uPhotoLookupSize);
        float slot = floor(texture2D(uPhotoLookup, address).r * 255.0 + 0.5) - 1.0;
        if (slot >= 0.0) {
          const float columns = ${4}.0, stride = ${260}.0;
          vec2 start = vec2(mod(slot, columns), floor(slot / columns)) * stride + ${2}.0;
          return texture2D(uPhotoAtlas, (start + fract(point) * ${256}.0) / (columns * stride)).rgb;
        }
      }
      return texture2D(base, uv).rgb;
    }
  #endif
  #ifdef TILED
  // On the shared map each tile has one photo: its west and north edge, then how wide and deep it is.
  uniform sampler2D uPhotoTile; uniform vec4 uTile;
  vec2 onTile(vec2 at) { return vec2((at.x - uTile.x) / uTile.z, 1.0 - (at.y - uTile.y) / uTile.w); }
  vec3 fromAbove(vec2 at) { return texture2D(uPhotoTile, onTile(at)).rgb; }
  #else
  vec3 fromAbove(vec2 at) {
    vec2 to = vec2(at.x, -at.y);
    vec2 mid = to - uMidAt, near = to - uNearAt;
    float outMid = max(abs(mid.x), abs(mid.y)), outNear = max(abs(near.x), abs(near.y));
    #ifdef STREAMED_SCENERY
    vec3 c = photoAt(uPhotoFar, to / (2.0 * uWidth.z) + 0.5, uPhotoGrid.z, 2.0);
    c = mix(c, photoAt(uPhotoMid, mid / (2.0 * uWidth.y) + 0.5, uPhotoGrid.y, 1.0), 1.0 - smoothstep(0.86 * uWidth.y, 0.993 * uWidth.y, outMid));
    return mix(c, photoAt(uPhotoNear, near / (2.0 * uWidth.x) + 0.5, uPhotoGrid.x, 0.0), 1.0 - smoothstep(0.833 * uWidth.x, 0.992 * uWidth.x, outNear));
    #else
    vec3 c = texture2D(uPhotoFar, to / (2.0 * uWidth.z) + 0.5).rgb;
    c = mix(c, texture2D(uPhotoMid, mid / (2.0 * uWidth.y) + 0.5).rgb, 1.0 - smoothstep(0.86 * uWidth.y, 0.993 * uWidth.y, outMid));
    return mix(c, texture2D(uPhotoNear, near / (2.0 * uWidth.x) + 0.5).rgb, 1.0 - smoothstep(0.833 * uWidth.x, 0.992 * uWidth.x, outNear));
    #endif
  }
  #endif
  #endif
`,Qo=`
  vec3 skylight(vec3 n) {
    vec2 sunny = uDisc.xz / max(length(uDisc.xz), 0.001);
    return mix(vec3(0.46, 0.51, 0.60), vec3(0.62, 0.67, 0.75), 0.5 + 0.5 * n.y) * mix(vec3(1.0), mix(vec3(0.90, 0.96, 1.05), vec3(1.10, 1.03, 0.95), 0.5 + 0.5 * dot(n.xz, sunny)), (1.0 - uNight) * uAir);
  }
`,Ke=`
  #ifdef PHOTO
  uniform sampler2D uSunMap; uniform mat4 uSunView; uniform float uShaded;
  #ifdef HILLS
  // On slopes, shadows can't be flattened onto the ground, so a second, wider map carries them to the edge of the city.
  uniform sampler2D uWideMap; uniform mat4 uWideView;
  float wide(vec3 p) {
    vec3 s = (uWideView * vec4(p, 1.0)).xyz * 0.5 + 0.5;
    if (max(abs(s.x - 0.5), abs(s.y - 0.5)) > 0.495) return 1.0;
    vec2 size = vec2(textureSize(uWideMap, 0)), at = s.xy * size - 0.5, f = fract(at);
    float open = 0.0;
    for (int i = 0; i < 2; i++) for (int j = 0; j < 2; j++) open += (i == 0 ? 1.0 - f.x : f.x) * (j == 0 ? 1.0 - f.y : f.y) * step(s.z - 0.0002, texture2D(uWideMap, (floor(at) + 0.5 + vec2(float(i), float(j))) / size).r);
    return open;
  }
  #endif
  float reached(vec3 p, vec3 n) {
    vec3 s = (uSunView * vec4(p + n * 1.6, 1.0)).xyz * 0.5 + 0.5;
    float edge = max(abs(s.x - 0.5), abs(s.y - 0.5));
    #ifdef HILLS
    if (uShaded < 0.5) return 1.0;
    float past = edge > 0.42 ? wide(p + n * 1.6) : 1.0;
    if (edge > 0.495) return past;
    #else
    float past = 1.0;
    if (uShaded < 0.5 || edge > 0.495) return 1.0;
    #endif
    float open = 0.0;
    // The outer samples count by how far the spot sits into its cell, so an edge is a smooth line instead of steps.
    vec2 size = vec2(textureSize(uSunMap, 0)), at = s.xy * size - 0.5, f = fract(at);
    for (int i = -1; i <= 2; i++) for (int j = -1; j <= 2; j++) open += (i == -1 ? 1.0 - f.x : i == 2 ? f.x : 1.0) * (j == -1 ? 1.0 - f.y : j == 2 ? f.y : 1.0) * step(s.z - 0.0002, texture2D(uSunMap, (floor(at) + 0.5 + vec2(float(i), float(j))) / size).r);
    return mix(open / 9.0, past, smoothstep(0.42, 0.495, edge));
  }
  #endif
`,q={punched:0,glass:1,ribbon:2,piers:3,plant:4,plain:5,lit:6,flood:7},Jo=`
  #ifdef MODEL
  #define ROOF 0.25
  #else
  #define ROOF 0.9
  #endif
  ${De}
  ${it}
  ${Ke}
  ${Qo}
  uniform vec3 uTone[4]; uniform float uHelp; uniform float uShow; uniform vec3 uWalls[6]; uniform vec3 uRoofs[3]; uniform float uStorm; uniform float uHours; uniform vec3 uSky;
  ${Kt}
  // The shared map draws many places at once, so it has no style of its own.
  #ifdef TILED
  #define uDistrict (-1.0)
  #else
  uniform float uDistrict;
  #endif
  varying vec2 vWall; flat varying vec4 vBuild; varying vec3 vNormal2; varying vec3 vPos; varying float vDist;
  uniform vec4 uFront; // inset, sill, frame contrast, brick threshold
  #ifdef SURFACES
  uniform sampler2D uSurfaces;
  uniform bool uSurfacesReady;
  // Project onto the face in meters, not window bays. The second axis runs up the roof slope.
  vec2 surface(vec3 n, bool roof, float tall, vec3 paint, vec3 dx, vec3 dy, vec3 eye, float sun) {
    bool tiles = roof && abs(n.y) < 0.99;
    bool brick = !roof && tall < 40.0 && paint.r > uFront.w * paint.b && paint.r < 0.7;
    bool concrete = roof || tall > 40.0 || paint.r < 1.1 * paint.b;
    vec2 size = tiles ? vec2(2.0) : brick ? vec2(1.2, 0.825) : concrete ? vec2(3.0, 2.1) : vec2(2.0);
    vec3 across = roof && !tiles ? vec3(1.0, 0.0, 0.0) : normalize(vec3(n.z, 0.0, -n.x));
    mat2x3 axes = mat2x3(across / size.x, cross(n, across) / size.y);
    vec2 uv = vPos * axes, du = dx * axes, dv = dy * axes;
    vec4 sampleHere = textureGrad(uSurfaces, uv, du, dv);
    float grain = (tiles ? sampleHere.a : brick ? sampleHere.r : concrete ? sampleHere.b : sampleHere.g) - 128.0 / 255.0;
    float light = 0.0;
    if (vDist < 85.0 && sun > 0.0 && uNight < 1.0) {
      // Estimate relief along the sun with one nearby sample at the same mip level.
      vec4 sampleSun = textureGrad(uSurfaces, uv + 0.025 * (uSun * axes), du, dv);
      float toward = (tiles ? sampleSun.a : brick ? sampleSun.r : concrete ? sampleSun.b : sampleSun.g) - 128.0 / 255.0;
      float depth = tiles ? 0.65 : brick ? 0.55 : concrete ? 0.28 : 0.18;
      float slope = clamp((grain - toward) * depth, -0.16, 0.16);
      // Tile catches a tighter highlight than rough masonry. Dark joints stay matte.
      float shine = tiles ? 0.09 : brick ? 0.012 : concrete ? 0.025 : 0.04;
      float glint = pow(max(dot(reflect(-eye, n), uSun), 0.0), tiles ? 16.0 : 4.0);
      light = (slope + shine * glint * (1.0 + 2.0 * grain)) * sun * (1.0 - uNight) * (1.0 - smoothstep(25.0, 85.0, vDist));
    }
    return vec2(grain, light);
  }
  #endif
  #ifdef PAINT
  flat varying vec3 vPaint;
  #endif
  float hash(vec3 p) { return fract(sin(dot(p, vec3(12.9898, 78.233, 37.719))) * 43758.5453); }
  // How much of a pixel this wide falls between a and b in each repeat. Far away it settles on the average, so walls never shimmer.
  float upTo(float x, float a, float b) { return floor(x) * (b - a) + clamp(fract(x) - a, 0.0, b - a); }
  // Two neighboring bands share both pixel endpoints and the center cut.
  vec2 adjacent(float x, float split, float end, float w) {
    w=max(w,.001);
    vec2 p=x+vec2(-.5,.5)*w;
    vec2 lo=min(fract(p),vec2(split));
    vec2 hi=clamp(fract(p)-split,0.,end-split);
    return ((floor(p.y)-floor(p.x))*vec2(split,end-split)+vec2(lo.y-lo.x,hi.y-hi.x))/w;
  }
  float band(float x, float a, float b, float w) { w = max(w, 0.001); return (upTo(x + w * 0.5, a, b) - upTo(x - w * 0.5, a, b)) / w; }
  void main() {
    float seed = vBuild.x, kind = vBuild.y, facade = vBuild.z, tall = vBuild.w;
    vec3 n = normalize(vNormal2), eye = normalize(cameraPosition - vPos);
    bool roof = vWall.y < 0.0;
    // The back of a parapet, seen across the roof.
    bool inner = !roof && dot(n, eye) < 0.0;
    if (inner) n = -n;
    float sun = max(dot(n, uSun), 0.0) * (1.0 - uStorm * 0.75);
    #ifdef PHOTO
    if (sun > 0.0) sun *= reached(vPos, n);
    #endif
    float pick = hash(vec3(seed, 1.7, 4.2));
    vec3 paint = roof ? uRoofs[0] : uWalls[0];
    if (roof) { for (int i = 1; i < 3; i++) if (pick * 3.0 >= float(i)) paint = uRoofs[i]; }
    else { for (int i = 1; i < 6; i++) if (pick * 6.0 >= float(i)) paint = uWalls[i]; }
    paint *= 0.93 + 0.14 * hash(vec3(seed, 8.1, 2.6));
    // Towers are mostly stone, concrete and metal, rarely brick.
    if (!roof) paint = mix(paint, vec3(1.03, 1.0, 0.95) * (dot(paint, vec3(0.3, 0.59, 0.11)) * 0.7 + 0.2), smoothstep(40.0, 75.0, tall) * 0.8);
    if (facade > 3.5 && facade < 4.5) paint = vec3(0.60, 0.61, 0.62) * (0.85 + 0.3 * pick);
    bool known = false;
    #ifdef PAINT
    known = vPaint.x >= 0.0;
    // Recorded colors are often stronger than the real thing.
    if (known) paint = mix(vPaint, vec3(dot(vPaint, vec3(0.3, 0.59, 0.11))), 0.25);
    #endif

    vec3 glass = vec3(0.0);
    float pane = 0.0, lamp = 0.0, gloss = 0.0;
    vec3 seen = vec3(0.0);
    #ifdef SURFACES
    // Kind 3 includes contributed sections in the same mesh as ordinary buildings.
    vec3 dx = dFdx(vPos), dy = dFdy(vPos);
    float grain = 1.0, relief = 0.0;
    if (uSurfacesReady && vDist < 220.0 && kind < 2.5 && facade < 3.5 && (roof || facade < 0.5 || facade > 1.5)) {
      float strength = 1.0 - smoothstep(45.0, 220.0, vDist);
      vec2 material = surface(n, roof, tall, paint, dx, dy, eye, sun);
      grain += strength * material.x;
      relief = material.y;
    }
    if (!roof) paint *= grain;
    #endif
    if (roof) {
      float pictured = 0.0;
      #ifdef PHOTO
      // Low roofs show the real one. Photos lean on tall buildings, so those keep a typical roof.
      if (!known && facade < 3.5 && n.y > ROOF) {
        pictured = uPhoto * (1.0 - smoothstep(26.0, 48.0, tall));
        paint = mix(paint, fromAbove(vPos.xz), pictured * uTown * 0.92);
      }
      #endif
      if (!known && uDistrict>=0.0 && facade<3.5){
        vec3 zinc=uDistrict==2.0?vec3(.36,.45,.56):uDistrict==3.0?vec3(.32,.36,.40):vec3(.53,.50,.46);

        bool euro=uDistrict>1.5;
        float course=dot(vPos.xz,pick>.5?vec2(.91,.41):vec2(-.41,.91))/(euro?.75:2.4);
        float blur=fwidth(course);
        float roofSeam=band(course,.0,.055,blur)-band(course,.055,.125,blur);
        float fade=1.0-smoothstep(.3,1.0,blur);
        // Only for roofs that the photo doesn't show, so real colors stay.
        paint=mix(paint,zinc*(.70+.56*pick),(euro?.75:.33)*(1.0-pictured));
        paint*=1.0+.45*roofSeam*fade;
        if(!euro)paint*=1.0-.11*band(vPos.z*.33,0.,.06,fwidth(vPos.z*.33))*fade;
      }
      // Weathering, which fades before it could shimmer.
      float close = 1.0 - smoothstep(500.0, 1800.0, vDist);
      paint *= 1.0 + close * (facade > 2.5 && facade < 3.5 ? 0.0 : 0.045) * sin(vPos.x * 0.31 + 2.0 * sin(vPos.z * 0.17 + seed)) * sin(vPos.z * 0.27 + seed);
      #ifndef MODEL
      // A pitched roof is laid in rows of tiles up its slope, or in long sheets when it is pale metal, with a ridge along the top and a gutter at its foot. Each fades before it could shimmer.
      float below = vWall.x, above = -1.0 - vWall.y;
      if (below + above > 0.7 && n.y > 0.5 && n.y < 0.975 && tall < 30.0) {
        float lean = sqrt(1.0 - n.y * n.y), across = dot(vPos.xz, normalize(vec2(-n.z, n.x)));
        vec2 at = vec2(across, above / lean), px = fwidth(at);
        float size = max(px.x, px.y);
        if (min(paint.r, min(paint.g, paint.b)) > 0.5) {
          paint *= 1.03 - 0.2 * band(at.x / 0.9, 0.0, 0.12, px.x / 0.9);
          #ifdef SURFACES
          grain = 1.0;
          relief = 0.0;
          #endif
        }
        else {
          float row = at.y / 0.36, line = at.x / 0.3 + 0.5 * mod(floor(row), 2.0), one = hash(vec3(floor(line), floor(row), seed)), some = hash(vec3(floor(at.x / 1.5), floor(at.y / 1.08), seed));
          paint *= 1.07 - 0.26 * band(row, 0.0, 0.27, px.y / 0.36);
          paint *= 1.0 - 0.16 * band(line, 0.0, 0.16, px.x / 0.3) * (1.0 - smoothstep(0.08, 0.2, size));
          paint *= 1.0 + 0.17 * (one - 0.5) * (1.0 - smoothstep(0.1, 0.3, size)) + 0.09 * (some - 0.5) * (1.0 - smoothstep(0.4, 1.1, size));
        }
        float edge = max(px.y, 0.03), shown = 1.0 - smoothstep(0.5, 1.6, size);
        paint *= 1.0 + 0.22 * shown * (1.0 - smoothstep(0.24, 0.24 + edge, below / lean)) - 0.16 * shown * smoothstep(0.24, 0.24 + edge, below / lean) * (1.0 - smoothstep(0.34, 0.34 + edge * 1.5, below / lean));
        paint = mix(paint, vec3(0.42, 0.43, 0.44), 0.75 * shown * (1.0 - smoothstep(0.13, 0.13 + edge, at.y)));
      }
      #endif
      // The underside of the eaves.
      if (dot(n, eye) < 0.0) {
        paint *= 0.55;
        #ifdef SURFACES
        relief = 0.0;
        #endif
      }
      #ifdef SURFACES
      else paint *= grain;
      #endif
      paint = mix(paint, vec3(1.14, 1.13, 1.12), uSnow * 0.92);
    } else if (inner) paint *= 0.9;
    else if (facade > 3.5) {
      float w = fwidth(vWall.y / 0.6);
      if (facade < 4.5) paint *= 1.0 - 0.3 * band(vWall.y / 0.6, 0.0, 0.45, w);
    } else {
      // Taller buildings have a higher ground floor. The rest divides into whole floors under the parapet.
      float base = tall > 12.0 ? 4.6 : 0.0, top = tall > 7.0 ? 1.2 : 0.3;
      float span = max(2.6, tall - base - top), floors = max(1.0, floor(span / 3.5 + 0.5));
      vec2 at = vec2(vWall.x, (vWall.y - base) / span * floors);
      vec2 px = fwidth(at);
      float near = 1.0 - smoothstep(0.35, 0.9, max(px.x, px.y));
      vec4 hole = facade < 0.5 ? vec4(0.27, 0.73, 0.28, 0.80) : facade < 1.5 ? vec4(0.035, 0.965, 0.0, 1.0) : facade < 2.5 ? vec4(0.02, 0.98, 0.36, 0.86) : vec4(0.2, 0.8, 0.0, 1.0);
      float body = smoothstep(-0.02, 0.02, at.y) * (1.0 - smoothstep(floors - 0.02, floors + 0.02, at.y));
      // The style's own wall colors come first, so the depth around each window takes them too.
      vec3 limestone=vec3(.89,.825,.70);
      if(!known && uDistrict>=0.0){
        if(uDistrict==2.0) paint=mix(paint,limestone,.53);
        if(uDistrict==3.0) paint=mix(paint,pick<.32?vec3(.58,.32,.23):limestone,.58);
        if(uDistrict==1.0 && tall<49.0) paint=mix(paint,vec3(.64,.32,.215),.46);
      }
      // How much of each window is left for the style to draw. Separate windows already have their own frame, sill and depth.
      float plainWindow = 1.0;
      #if defined(SURFACES) || defined(TILED)
      bool separate = kind < 2.5 && facade < 0.5 && tall < 40.0;
      float local = 1.0 - smoothstep(24.0, 40.0, tall);
      if (separate) {
        plainWindow = 1.0 - local;
        float inset = uFront.x + (pick - 0.5) * 0.06;
        hole = mix(hole, vec4(inset, 1.0 - inset, uFront.y, 0.82), local);
      }
      #endif
      pane = band(at.x, hole.x, hole.y, px.x) * band(at.y, hole.z, hole.w, px.y) * body;

      // Behind the reflection, glass is dark and a little colored.
      float tint = hash(vec3(seed, 5.3, 9.4));
      glass = tint < 0.35 ? vec3(0.21, 0.29, 0.36) : tint < 0.6 ? vec3(0.23, 0.30, 0.31) : tint < 0.8 ? vec3(0.17, 0.20, 0.24) : vec3(0.34, 0.44, 0.52);
      if (known && facade > 0.5 && facade < 1.5) glass = mix(glass, paint * vec3(0.56, 0.64, 0.70), 0.75);
      vec2 cell = floor(at);
      float odd = hash(vec3(cell, seed));
      // It mirrors the sky and the street, most at a glancing angle. No two panes hang quite straight, so each shows its own piece.
      bool front = facade > 0.5 && facade < 1.5;
      float graze = pow(1.0 - max(dot(n, eye), 0.0), 4.0);
      vec3 over2 = vec3(-n.z, 0.0, n.x), lean = vec3(odd - 0.5, hash(vec3(cell, seed + 1.0)) - 0.5, 0.0) * (front ? 0.014 : 0.03);
      lean.xy += (fract(at) - 0.5) * (front ? 0.01 : 0.02);
      vec3 out2 = reflect(-eye, normalize(n + (over2 * lean.x + vec3(0.0, lean.y, 0.0)) * near));
      // The search for buildings is the dear part, so it stops where windows get too small to show them: sooner for ordinary windows.
      float traced = 0.0;
      #ifdef MIRROR
      if (pane > 0.02) traced = 1.0 - (front ? smoothstep(400.0, 700.0, vDist) : smoothstep(150.0, 300.0, vDist));
      if (traced > 0.0) seen = mirrored(vPos + n * 0.5, out2, vPos.y - vWall.y, 1.0 - smoothstep(180.0, 450.0, vDist));
      #endif
      if (traced < 1.0) seen = mix(out2.y > 0.0 ? skyIn(out2) : streetIn(out2), seen, traced);
      // Coated glass keeps the reds for itself, less so when the light itself is red.
      if (front) seen *= mix(vec3(1.0), vec3(0.80, 0.96, 1.12), 0.8 * uAir * smoothstep(0.1, 0.4, uDisc.y));
      gloss = (front ? 0.5 : 0.3) + (front ? 0.45 : 0.5) * graze + (odd - 0.5) * 0.1 * near;
      seen += uGlare * vec3(1.0, 0.965, 0.933) * pow(max(dot(reflect(-eye, n), normalize(uDisc * vec3(1.0, 0.8333, 1.0))), 0.0), 10.0) * 0.35 * (1.0 - uStorm);
      // The slab edge behind the glass, at every floor.
      if (facade > 0.5 && facade < 1.5) glass *= 1.0 - 0.3 * band(at.y, 0.0, 0.24, px.y);
      if (facade > 2.5) glass = mix(glass, paint * 0.62, band(at.y, 0.0, 0.32, px.y));
      // Blinds drawn in some windows, and a lamp on in a few.
      vec2 within = fract(at);
      if (hash(vec3(cell.yx, seed + 6.0)) > 0.72) glass = mix(glass, vec3(0.70, 0.68, 0.63), near * (facade > 0.5 && facade < 1.5 ? 0.2 : 0.45) * smoothstep(0.5, 0.54, within.y));
      if (hash(vec3(cell.yx, seed + 3.0)) > 0.982) glass = mix(glass, vec3(0.93, 0.80, 0.60), near * 0.6);
      // After dark, some buildings are busier than others, and some floors are empty. Further away, windows join into larger patches, so a tower always sparkles instead of blurring.
      if (uNight > 0.0) {
        float busy = 0.12 + 0.4 * hash(vec3(seed, 3.3, 7.7)), lod = max(0.0, log2(max(px.x, px.y) * 2.2)), step0 = floor(lod);
        for (int i = 0; i < 2; i++) {
          float size = exp2(step0 + float(i)); vec2 patch2 = floor(at / size);
          float share = busy * (hash(vec3(patch2.y, seed, 1.1)) > 0.3 ? 1.25 : 0.4), one = step(1.0 - share, hash(vec3(patch2.yx, seed + 3.0))) * (0.55 + 0.45 * hash(vec3(patch2, seed)));
          lamp += (i == 0 ? 1.0 - fract(lod) : fract(lod)) * mix(busy * 0.45, one, 1.0 / (1.0 + 0.3 * (step0 + float(i))));
        }
      }
      // Keep the simple edge shadow where the inset is too small to resolve.
      vec3 unshaded = glass;
      if (facade < 0.5 || facade > 1.5) glass *= 1.0 - near * 0.45 * max(smoothstep(hole.w - 0.13, hole.w, within.y) * step(hole.w, 0.95), 1.0 - smoothstep(hole.x, hole.x + 0.09, within.x));
      // A sill or slab line catches the light under each row.
      if (facade < 0.5 || (facade > 1.5 && facade < 2.5)) {
        float sill = band(at.y, hole.z - 0.09, hole.z, px.y);
        #if defined(SURFACES) || defined(TILED)
        // Narrow trim disappears before it can shimmer. Keep the original floor line in the distance.
        if (separate && vDist < 180.0) {
          float detail = local * body * (1.0 - smoothstep(0.025, 0.12, max(px.x, px.y))) * (1.0 - smoothstep(90.0, 180.0, vDist));
          if (detail > 0.0 && pane > 0.0 && uNight < 1.0) {
            // Trace through the opening to the glass, stopping short of the next bay at grazing angles.
            vec3 across = vec3(n.z, 0.0, -n.x);
            vec2 view = vec2(dot(eye, across), eye.y);
            vec2 shift = 0.05 * view / max(0.32, dot(n, eye));
            vec2 back = within - shift;
            vec2 edge = min(back - hole.xz, hole.yw - back);
            vec2 width = max(px * 0.5, vec2(0.001));
            vec2 reveal = (1.0 - smoothstep(-width, width, edge)) * smoothstep(vec2(0.0), width, abs(shift));
            float jamb = 0.43 + 0.38 * sun * max(0.0, sign(view.x) * dot(across, uSun));
            float ledgeLight = view.y > 0.0 ? 0.72 + 0.35 * sun : 0.34;
            vec3 inset = unshaded * (0.68 + 0.32 * smoothstep(0.0, 0.065, min(edge.x, edge.y)));
            inset = mix(inset, paint * jamb, reveal.x);
            inset = mix(inset, paint * ledgeLight, reveal.y);
            glass = mix(glass, inset, detail * (1.0 - uNight));
            gloss *= 1.0 - max(reveal.x, reveal.y) * detail * (1.0 - uNight);
          }
          float rim = 0.022 + 0.014 * pick;
          float surround = band(at.x, hole.x - rim, hole.y + rim, px.x) * band(at.y, hole.z - rim, hole.w + rim, px.y);
          paint *= 1.0 + detail * uFront.z * surround;
          float ledge = band(at.x, hole.x - 0.06, hole.y + 0.06, px.x);
          sill *= mix(1.0, 1.8 * ledge, detail);
          #ifdef SURFACES
          if (uSurfacesReady && uNight < 1.0) paint *= 1.0 - 0.14 * detail * ledge * (1.0 - uNight) * band(at.y, hole.z - 0.13, hole.z - 0.09, px.y);
          #endif
        }
        #endif
        paint *= 1.0 + 0.12 * sill - 0.10 * band(at.y, 0.0, 0.06, px.y);
      }
      if (facade > 0.5 && facade < 1.5) paint = mix(paint, vec3(0.55, 0.60, 0.64), known ? 0.2 : 0.75);

      if(!known && uDistrict>=0.0){
        float crisp=1.0-smoothstep(280.0,940.0,vDist);
        vec2 revealPair=adjacent(at.x,.155,.24,px.x);
        float pier=revealPair.x, reveal=revealPair.y;
        float cornice=band(at.y,.82,.99,px.y);
        float sill=band(at.y,.18,.255,px.y);
        vec3 bronze=vec3(.54,.36,.22);
        if(uDistrict==0.0 && tall>38.0){
          glass=mix(glass,vec3(.145,.265,.34),.34);
          paint=mix(paint,pick>.45?bronze:vec3(.68,.73,.74),.43);
        }
        float vert=uDistrict==0.0?1.0:.36;
        float trim=crisp*body, bay=trim*plainWindow;
        paint*=1.0+bay*(.31*pier-.42*reveal-.34*cornice+.25*sill);
        pane*=1.0-bay*vert*pier;
        glass*=1.0-bay*(.4*reveal+.26*cornice);

        float crown=smoothstep(tall-5.0,tall-4.0,vWall.y);

        float grouping=band(at.y/3.,.91,1.,px.y/3.);
        if(uDistrict<1.5 && tall>38.){
          // Group unpainted office bays into vertical stone piers, curtain wall, or bronze ribbons.
          float stoneTower=step(.64,pick), bronzeTower=1.-step(.29,pick);
          float blue=1.-stoneTower-bronzeTower;
          float upper=smoothstep(0.,tall,vWall.y);
          vec2 jamb=adjacent(at.x/3.,.135+.085*stoneTower,.195+.085*stoneTower,px.x/3.);
          float fin=jamb.x, shadow=jamb.y;
          float ribbon=band(at.y,.01,.26,px.y);
          float frame=max(fin*(1.-.76*bronzeTower),max(grouping*(.52+.48*bronzeTower),ribbon*(.27+.73*bronzeTower)));
          vec3 metal=vec3(.48,.57,.61)*blue+vec3(.445,.345,.265)*bronzeTower+limestone*stoneTower;
          vec3 sky=mix(vec3(.055,.116,.155),vec3(.39,.69,.83),upper);
          sky=mix(sky,mix(vec3(.063,.077,.09),vec3(.445,.47,.49),upper),bronzeTower);
          float edge=band(at.y/3.,.88,.92,px.y/3.);
          float strength=.889*trim;
          paint=mix(paint,metal*(.83+.28*fin+.21*edge-.41*shadow),strength);
          pane*=1.-strength*frame;
          glass=mix(glass,sky,.61*strength);
          glass*=1.-strength*(.34*shadow+.27*grouping+.15*ribbon);
          float attic=smoothstep(tall-10.,tall-8.,vWall.y);
          float louver=band(at.y*3.,.18,.66,px.y*3.);
          float crownBand=attic*trim;
          glass=mix(glass,vec3(.12,.16,.19)*(.72+.48*louver),crownBand*.84);
          pane*=1.-crownBand*max(.4*stoneTower,.85*fin);
          paint=mix(paint,metal,crownBand);
        }else{
          float pilaster=band(at.x/3.,.0,.095,px.x/3.);
          float ledge=band(at.y,.86,.965,px.y);
          paint*=1.+trim*(.26*ledge*plainWindow-.52*grouping+.21*pilaster);
          if(uDistrict==1.)paint=mix(paint,vec3(.61,.29,.19),.3*trim);
          if(uDistrict==2.)glass=mix(glass,vec3(.14,.20,.23),.35*trim);
          if(uDistrict==3.)paint=mix(paint,vec3(.82,.77,.68),.42*pilaster*trim);
        }
        paint=mix(paint,uDistrict==2.0?vec3(.31,.37,.45):limestone,.56*crown*crisp);
      }
      // Shopfronts and lobbies along the street.
      if (base > 0.0 && vWall.y < base) {
        float w = fwidth(vWall.y), shop = band(vWall.x * 0.5, 0.06, 0.94, px.x * 0.5) * smoothstep(0.5 - w, 0.5 + w, vWall.y) * (1.0 - smoothstep(3.6 - w, 3.6 + w, vWall.y));
        pane = shop; gloss *= 0.5;
        glass = mix(vec3(0.17, 0.20, 0.23), vec3(0.80, 0.66, 0.46), 0.42 * hash(vec3(floor(vWall.x * 0.5), seed, 2.0)) * near);
        // Where the hours of real shops are known, this made-up light steps back, so the open ones stand out.
        lamp = (0.3 + 0.6 * hash(vec3(floor(vWall.x * 0.5), seed, 2.0))) * (1.0 - 0.6 * uHours);
      }
      // A cap along the top, with its shadow just below.
      float w = fwidth(vWall.y), cap = smoothstep(tall - top - w, tall - top + w, vWall.y);
      paint *= 1.0 + 0.10 * cap;
      paint *= 1.0 - 0.16 * smoothstep(tall - top - 0.7 - w, tall - top - 0.1, vWall.y) * (1.0 - cap);
    }

    // The "needs help" view tints each building by how much is known about it.
    vec3 tone = uTone[0];
    for (int i = 1; i < 4; i++) if (kind > float(i) - 0.5) tone = uTone[i];
    paint = mix(paint, tone, uHelp * (roof ? 0.8 : 0.6)); glass = mix(glass, tone, uHelp * 0.35);

    vec3 ambient = uShade * skylight(n);
    vec3 light = ambient + uBeam * sun * 0.7;
    vec3 lit = mix(paint * light, mix(glass * (0.72 * uShade + 0.34 * light), seen, gloss * (1.0 - uHelp * 0.35)), pane);
    #ifdef SURFACES
    lit += uBeam * relief * (1.0 - pane) * (1.0 - uHelp) * (roof ? 1.0 - uSnow : 1.0);
    #endif
    // Ceiling lights are brighter than the floor beneath them.
    lamp *= 0.72 + 0.4 * smoothstep(0.0, 1.0, fract(max(vWall.y, 0.0) / 3.5));
    float warm = hash(vec3(seed, 2.9, 5.1));
    vec3 lamps = mix(vec3(1.0, 0.72, 0.40), vec3(0.86, 0.90, 0.92), warm * warm) * lamp * pane * uNight;
    // Walls darken near the street, where less sky reaches them.
    #ifdef HILLS
    float over = roof || (facade > 3.5 && facade < 4.5) ? tall : vWall.y;
    #else
    float over = vPos.y;
    #endif
    lit *= mix(0.72, 1.0, smoothstep(0.0, 14.0, over));
    // Sunny streets throw warm light back up the walls.
    if (!roof) lit += paint * uBeam * vec3(0.12, 0.10, 0.07) * exp(-max(over, 0.0) / 24.0) * (1.0 - pane) * (1.0 - uNight) * (1.0 - uStorm);
    // Street lamps wash the lowest floors.
    if (!roof) lit += paint * vec3(0.55, 0.36, 0.19) * uNight * exp(-max(over, 0.0) / 7.0) * (1.0 - pane);
    // Floodlights on the crowns of some tall towers.
    if (!roof && tall > 90.0 && pick > 0.5) lit += mix(vec3(1.0, 0.84, 0.62), vec3(0.80, 0.88, 1.0), step(0.8, pick)) * (0.25 + paint) * uNight * 0.55 * smoothstep(tall - 16.0, tall, vWall.y);
    // A landmark whose whole frame is lit after dark, in the same light as its detailed version.
    if (facade > 6.5) lit = mix(lit, paint * vec3(0.98, 1.0, 1.03) * (roof ? 0.36 : 0.58 + 0.34 * abs(n.x * 0.8 + n.z * 0.6)) * (0.86 + 0.24 * exp(-max(over, 0.0) / 16.0)), uNight);
    else if (facade > 5.5) lit = mix(lit, mix(paint, vec3(1.0, 0.76, 0.46), 0.42) * (0.78 + 0.37 * abs(n.x * 0.8 + n.z * 0.6)), uNight);
    gl_FragColor = vec4(haze(lit, vDist, vPos) + lamps * (1.0 - smoothstep(uFar * 0.5, uFar * 1.6, vDist)), uShow);
  }
`,to=`
  vec3 mirrored(vec3 c, vec3 at, float far) {
    float low = 1.0 - clamp(normalize(cameraPosition - at).y, 0.0, 1.0);
    return mix(c, airAt(normalize(at - cameraPosition)), smoothstep(150.0, 2200.0, far) * 0.55 * low * low * low * low);
  }
`,oo=`
  vec3 sandy(vec3 color, vec3 real) { return color * clamp(0.62 + 0.6 * dot(real, vec3(0.3, 0.5, 0.2)), 0.7, 1.04); }
`,no=`
  vec3 rained(vec3 c, float street, float up, vec3 at, float far) {
    float rain = uStorm * (1.0 - uSnow);
    if (rain < 0.01) return c;
    float low = 1.0 - clamp(normalize(cameraPosition - at).y, 0.0, 1.0);
    c *= 1.0 - rain * mix(0.2, 0.34, street);
    return mix(c, uHorizon * 0.8, rain * street * 0.6 * low * low * low * low * low * smoothstep(0.985, 1.0, up));
  }
`,en=`
  ${De}
  ${to}
  ${it}
  #ifdef LEVEL
  ${Ke}
  #endif
  uniform float uStorm;
  ${no}
  uniform vec3 uColor; uniform float uWater; uniform float uLamp; uniform float uTime;
  varying vec3 vPos; varying float vDist;
  #ifdef SHORE
  uniform sampler2D uPaint; uniform float uHalf; uniform vec3 uSandColor;
  #endif
  ${oo}
  void main() {
    #ifdef SUNKEN
    // From the floor of a dry dock, which is below the sea, this layer would hide the sky.
    if (cameraPosition.y < vPos.y) discard;
    #endif
    vec3 c = uColor;
    #ifdef SHORE
    // Where the picture on the hills has a beach. Its edge fades into the empty sea, which is taken out.
    vec4 plain = texture2D(uPaint, vec2(vPos.x, -vPos.z) / (2.0 * uHalf) + 0.5);
    float beach = plain.a < 0.1 ? 0.0 : 1.0 - smoothstep(0.05, 0.15, distance(plain.rgb / plain.a, uSandColor));
    #endif
    if (uWater > 0.5) {
      float w = sin(vPos.x * 0.055 + uTime * 0.5) * sin(vPos.z * 0.11 - uTime * 0.7) + 0.6 * sin(vPos.x * 0.021 - vPos.z * 0.05 + uTime * 0.35);
      float fade = 1.0 - smoothstep(300.0, 1400.0, vDist);
      c += vec3(0.32, 0.33, 0.32) * smoothstep(0.75, 1.5, w) * 0.4 * fade;
      c = mirrored(c * uGround, vPos, vDist);
    }
    #ifdef PHOTO
    if (uWater < 0.5) {
      float seen = uPhoto * (1.0 - smoothstep(0.89 * uWidth.z, 0.992 * uWidth.z, max(abs(vPos.x), abs(vPos.z))));
      vec3 real = fromAbove(vPos.xz);
      // Fine grain up close, where the photo runs out of detail.
      float grain = fract(sin(dot(floor(vPos.xz * 2.5), vec2(12.9898, 78.233))) * 43758.5453) - 0.5;
      real *= 1.0 + 0.07 * grain * (1.0 - smoothstep(150.0, 420.0, vDist));
      #ifdef SAND
      real = sandy(uColor, real);
      #endif
      float worn = uColor.g > uColor.r * 1.05 ? 1.0 : uTown;
      #ifdef SHORE
      c = mix(c, uSandColor, beach);
      real = mix(real, sandy(uSandColor, real), beach);
      worn = mix(worn, 1.0, beach);
      #endif
      c = mix(c, real, seen * worn);
    }
    #endif
    if (uWater < 0.5) {
      c = mix(c, vec3(0.90, 0.92, 0.95), uSnow * 0.8);
      #ifdef LEVEL
      // The same shade as on the slopes beside it.
      c = mix(c, vec3(0.13, 0.16, 0.24), uDark * (1.0 - uStorm * 0.8) * (1.0 - reached(vPos, vec3(0.0, 1.0, 0.0))));
      #endif
      c *= uGround;
      c = rained(c, uLamp, 1.0, vPos, vDist);
      c += uLamp * uNight * vec3(0.30, 0.17, 0.07);
    } else {
      // Broad, faint variation, so open ground doesn't look like one sheet of paper.
      c *= 1.0 + 0.045 * sin(vPos.x * 0.021 + 1.3 * sin(vPos.z * 0.013)) * sin(vPos.z * 0.027 + sin(vPos.x * 0.017));
    }
    #ifdef EDGE
    c = mix(c, airAt(normalize(vPos - cameraPosition)), smoothstep(EDGE * 0.68, EDGE * 0.98, max(abs(vPos.x), abs(vPos.z))));
    #endif
    gl_FragColor = vec4(haze(c, vDist, vPos), 1.0);
  }
`,ro=`
  #ifdef PITS
  uniform vec4 uPit[PITS], uPitBox[PIT_BOXES]; uniform int uPitEnd[PIT_BOXES];
  void cutPits(vec2 p) {
    for (int b = 0; b < PIT_BOXES; b++) {
      vec4 box = uPitBox[b];
      if (p.x < box.x || p.y < box.y || p.x > box.z || p.y > box.w) continue;
      bool open = false;
      for (int i = b > 0 ? uPitEnd[b - 1] : 0; i < uPitEnd[b]; i++) {
        vec4 s = uPit[i];
        if ((s.y > p.y) != (s.w > p.y) && p.x < (s.z - s.x) * (p.y - s.y) / (s.w - s.y) + s.x) open = !open;
      }
      if (open) discard;
    }
  }
  #endif`,tn=`
  ${De}
  ${to}
  ${it}
  ${Ke}
  #ifdef TUNNELS
  uniform vec4 uEntry[TUNNELS], uExit[TUNNELS];
  #endif
  ${ro}
  #ifdef CLOSE
  uniform sampler2D uPaintClose; uniform vec3 uWalkColor;
  #endif
  uniform sampler2D uPaint; uniform vec3 uWaterColor; uniform vec3 uRoadColor; uniform float uHalf; uniform float uStorm;
  ${no}
  varying vec3 vPos; varying vec3 vNormal2; varying float vDist;
  #ifdef ROCK
  uniform vec3 uRock;
  #endif
  #ifdef SAND
  uniform vec3 uSandColor;
  ${oo}
  #endif
  #ifdef CLIFFS
  float dots(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
  float soft(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(dots(i), dots(i + vec2(1.0, 0.0)), f.x), mix(dots(i + vec2(0.0, 1.0)), dots(i + vec2(1.0, 1.0)), f.x), f.y); }
  float rough(vec2 p) { return soft(p) * 0.5 + soft(p * 2.1 + 5.0) * 0.27 + soft(p * 4.3 + 11.0) * 0.15 + soft(p * 8.9 + 17.0) * 0.08; }
  /** Granite seen from the side, at a spot along the wall and up it: broad stains, streaks that water left, and ledges. */
  float granite(vec2 p, float d) {
    // Bent a little everywhere, so no line is ever straight.
    vec2 q = p + 26.0 * (vec2(rough(p / 90.0), rough(p / 90.0 + 40.0)) - 0.5);
    float broad = rough(q / vec2(150.0, 230.0)), streak = rough(q / vec2(17.0, 330.0) + 31.0), slab = rough(q / vec2(60.0, 38.0) + 3.0);
    float near = 1.0 - smoothstep(500.0, 2600.0, d), fine = rough(q / vec2(5.0, 11.0)) - 0.5;
    return 0.66 + 0.56 * broad - 0.30 * smoothstep(0.52, 0.72, streak) * smoothstep(0.35, 0.6, broad) + 0.26 * (slab - 0.5) + 0.34 * fine * near;
  }
  #endif
  void main() {
    #ifdef LEVEL
    // The flat layers show here, which are sharper than this picture.
    if (vPos.y < 0.03) discard;
    #endif
    #ifdef TUNNELS
    for (int i = 0; i < TUNNELS; i++) {
      vec4 a = uEntry[i], b = uExit[i];
      vec2 axis = b.xy - a.xy, p = vPos.xz - a.xy;
      float len = length(axis), t = dot(p, axis) / (len * len);
      float height = vPos.y - mix(a.z, b.z, t);
      if (t * len > -b.w && (t - 1.0) * len < b.w &&
          abs(dot(p, vec2(axis.y, -axis.x))) < a.w * len && height > -1.0 && height < CLEARANCE) discard;
    }
    #endif
    #ifdef PITS
    cutPits(vPos.xz);
    #endif
    #ifdef TILED
    vec4 plain = texture2D(uPaint, onTile(vPos.xz));
    #else
    vec4 plain = texture2D(uPaint, vec2(vPos.x, -vPos.z) / (2.0 * uHalf) + 0.5);
    #endif
    #ifdef CLOSE
    // The middle of the city has a sharper picture of its own.
    if (max(abs(vPos.x), abs(vPos.z)) < CLOSE - 2.0) plain = texture2D(uPaintClose, vec2(vPos.x, -vPos.z) / (2.0 * CLOSE) + 0.5);
    #endif
    if (plain.a < 0.5) discard;
    #ifdef SAND
    // Along the shore the picture fades into the empty sea, which darkens it, so that part is taken out first. See paintFlat.
    plain.rgb /= plain.a;
    #endif
    vec3 n = normalize(vNormal2), c = plain.rgb;
    vec3 real = fromAbove(vPos.xz);
    float grain = fract(sin(dot(floor(vPos.xz * 2.5), vec2(12.9898, 78.233))) * 43758.5453) - 0.5;
    #ifdef SAND
    // Beaches are painted in one color too. Wet sand in a photo can look as green as a lawn, so it keeps only the light and dark.
    float beach = 1.0 - smoothstep(0.05, 0.15, distance(plain.rgb, uSandColor));
    real = mix(real, sandy(uSandColor, real), beach);
    #endif
    #ifndef CLIFFS
    real *= 1.0 + 0.07 * grain * (1.0 - smoothstep(150.0, 420.0, vDist));
    #else
    float wild = 1.0;
    #ifndef COUNTRY
    // In a city, only what is green in the photo.
    wild = smoothstep(0.98, 1.12, real.g / max(max(real.r, real.b), 0.001));
    #endif
    #ifdef ROCK
    // Snow is smooth, and stays on walls where the photo shows it.
    float white = smoothstep(0.34, 0.62, min(real.r, real.g));
    // Sunlit snow keeps some room below pure white, so its shape shows.
    real *= 1.0 - 0.13 * white;
    vec3 snowy = real;
    wild = 1.0 - 0.85 * white;
    #endif
    #ifdef SAND
    // No grass grows on a beach.
    wild *= 1.0 - beach;
    #endif
    // Blades and clumps of grass, close up.
    real *= 1.0 + wild * (0.55 * (rough(vPos.xz * 3.0) - 0.5) + 0.3 * (rough(vPos.xz * 0.7) - 0.5)) * (1.0 - smoothstep(20.0, 160.0, vDist));
    // A photo from above is only a smear on a wall, so steep rock is drawn, in the color the photo has around it.
    float steep = n.y;
    #ifndef COUNTRY
    // City ground is coarser, so the foot of a rock face is broken up, or it would follow the triangles.
    steep += 0.34 * (rough(vPos.xz / 14.0) - 0.5);
    #endif
    float wall = 1.0 - smoothstep(0.42, 0.66, steep);
    #ifdef SAND
    // The ground drops steeply into the sea, and that edge of a beach is sand, not rock.
    wall *= 1.0 - beach;
    #endif
    // Brush, stones and grass, where the photo runs out of detail.
    real *= 1.0 + wild * (0.42 * (rough(vPos.xz / 3.5) - 0.5) + 0.34 * (rough(vPos.xz / 16.0 + 9.0) - 0.5)) * (1.0 - smoothstep(700.0, 3200.0, vDist));
    if (wall > 0.0) {
      vec3 around = texture2D(uPhotoFar, vec2(vPos.x, -vPos.z) / (2.0 * uWidth.z) + 0.5, 4.0).rgb;
      vec2 side = abs(n.xz) / max(0.001, abs(n.x) + abs(n.z));
      float rock = granite(vPos.zy, vDist) * side.x + granite(vPos.xy, vDist) * side.y;
      #ifdef ROCK
      real = mix(real, mix(mix(uRock, real, 0.45) * rock, snowy * (0.86 + 0.14 * rock), white), wall * 0.9);
      #else
      real = mix(real, mix(vec3(0.74, 0.71, 0.66), around, 0.3) * rock, wall * 0.9);
      #endif
    }
    #endif
    // Rivers and lakes are painted in one color, which tells them apart. A photo of one is often murky, so it keeps only some of it.
    float dry = smoothstep(0.02, 0.07, distance(plain.rgb, uWaterColor));
    #ifdef CLIFFS
    // Water on a wall is a waterfall, which is drawn on its own.
    dry = max(dry, wall);
    #endif
    float town = mix(uTown, 1.0, dry * smoothstep(uOpen, uOpen + 60.0, vPos.y));
    #ifdef CLOSE
    // Asphalt and sidewalks keep their own color, or shade and parked cars in the photo hide where one ends.
    town *= 1.0 - 0.6 * (1.0 - smoothstep(0.02, 0.07, min(distance(plain.rgb, uRoadColor), distance(plain.rgb, uWalkColor))));
    #endif
    c = mix(c, mix(mix(real, uWaterColor, 0.6), real, dry), uPhoto * mix(town, 0.4 + 0.6 * town, max(1.0 - dry, smoothstep(1.02, 1.12, plain.g / max(plain.r, 0.001)))));
    // Snow settles on land.
    #ifdef FESTIVE
    // Plowed streets show through, yards and lawns keep a trace of what lies under the snow, and drifts give it some shape.
    float plowed = 1.0 - smoothstep(0.015, 0.06, distance(plain.rgb, uRoadColor)), under = dot(c, vec3(0.3, 0.59, 0.11));
    float drift = sin(vPos.x * 0.083 + 2.0 * sin(vPos.z * 0.041)) * sin(vPos.z * 0.071 + sin(vPos.x * 0.053)) * 0.5 + 0.5;
    vec3 white2 = vec3(0.90, 0.925, 0.965) * (0.93 + 0.07 * drift) * mix(0.86, 1.02, smoothstep(0.12, 0.6, under));
    c = mix(c, mix(white2, vec3(0.36, 0.37, 0.40), plowed * 0.72), uSnow * 0.93 * dry);
    #else
    c = mix(c, vec3(0.90, 0.92, 0.95), uSnow * 0.8 * dry);
    #endif
    // Slopes that face the sun are brighter, which is what makes a hill look like one.
    float facing = dot(n, uSun) / uSun.y;
    c *= mix(1.0, clamp(facing, 0.45, 1.4), 0.55 * (1.0 - uStorm * 0.6));
    c = mix(c, vec3(0.13, 0.16, 0.24), uDark * (1.0 - uStorm * 0.8) * (1.0 - reached(vPos, n))) * uGround;
    float street = 1.0 - smoothstep(0.015, 0.05, distance(plain.rgb, uRoadColor));
    c = mix(mirrored(c, vPos, vDist), rained(c, street, n.y, vPos, vDist), dry);
    #ifndef COUNTRY
    c += street * uNight * vec3(0.30, 0.17, 0.07);
    #endif
    gl_FragColor = vec4(haze(c, vDist, vPos), 1.0);
  }
`,on=`
  ${De}
  uniform sampler2D uBeyond; uniform float uSeen; uniform vec3 uWild; uniform float uHalf; uniform float uStorm;
  varying vec3 vPos; varying vec3 vNormal2; varying float vDist;
  void main() {
    #ifdef SHORE
    if (vPos.y < SHORE) discard;
    #endif
    vec3 c = mix(uWild, texture2D(uBeyond, vec2(vPos.x, -vPos.z) / (2.0 * uHalf) + 0.5).rgb, uSeen);
    c = mix(c, vec3(0.90, 0.92, 0.95), uSnow * 0.8);
    c *= mix(1.0, clamp(dot(normalize(vNormal2), uSun) / uSun.y, 0.45, 1.4), 0.55 * (1.0 - uStorm * 0.6)) * uGround;
    #ifdef EDGE
    // In clear air the far edge would show, so it fades into the sky.
    c = mix(c, airAt(normalize(vPos - cameraPosition)), smoothstep(EDGE * 0.68, EDGE * 0.98, max(abs(vPos.x), abs(vPos.z))));
    #endif
    gl_FragColor = vec4(haze(c, vDist, vPos), 1.0);
  }
`,nn=`
  ${eo}
  uniform vec3 uSky; uniform vec3 uMid; uniform vec3 uHorizon; uniform float uStorm;
  ${St}
  ${Zt}
  varying vec3 vDir;
  void main() {
    vec3 d = normalize(vDir);
    float up = d.y;
    vec3 c = mix(uHorizon, mix(uMid, uHorizon * 0.88, uStorm), smoothstep(-0.01, 0.12, up));
    c = mix(c, mix(uSky, uHorizon * 0.68, uStorm), smoothstep(0.08, 0.4, up));
    vec3 gradient = c;
    float sun = clamp(dot(d, uDisc), 0.0, 1.0);
    c += uGlare * (pow(sun, 60.0) * 0.35 + pow(sun, 6.0) * 0.12) * (1.0 - uStorm);
    // The moon, and stars that thin out toward the city's glow.
    float dusk = smoothstep(0.6, 1.0, uNight) * (1.0 - uStorm);
    vec3 stars = vec3(0.0);
    if (dusk > 0.0) {
      vec3 at = vDir * 170.0, cell = floor(at);
      float star = fract(sin(dot(cell, vec3(12.9898, 78.233, 37.719))) * 43758.5453);
      stars = vec3(0.85, 0.9, 1.0) * step(0.9965, star) * (star - 0.9965) * 285.0 * (1.0 - smoothstep(0.1, 0.45, length(fract(at) - 0.5))) * smoothstep(0.05, 0.4, up) * dusk;
      c += stars;
      c = mix(c, vec3(0.93, 0.94, 0.90), smoothstep(0.99972, 0.9998, sun) * dusk);
    }
    if (uAir > 0.) {
      vec3 air = mix(airAt(d), drawnSky(d, gradient, stars, sun, dusk), smoothstep(.0, .055, up));
      c = mix(c, air, uAir);
    }
    // A little noise hides the bands a slow gradient would show.
    c += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) / 160.0;
    gl_FragColor = vec4(c, 1.0);
  }
`,ao=`
  attribute vec4 aTree;
  attribute float aLeaf;
  attribute vec3 aGround; // the ground's height there, and its slope east and south
  uniform float uGrown;
  float shapeOf() { return floor(aTree.z / 100.0); }
  // The same seed picks a ponderosa, cedar, fir or young fir in every draw.
  float coniferForm() {
    #ifdef CONIFERS
    if (shapeOf() != 0.0) return -1.0;
    #else
    if (shapeOf() != 2.0) return -1.0;
    #endif
    return floor(fract(aTree.w * 19.0) * 4.0);
  }
  // Move a whole whorl by its attachment, not each needle by its height.
  vec3 whorl(vec3 p, float root, float form) {
    float t = clamp((root - 0.12) / 0.88, 0.0, 1.0);
    float lift = (fract(aTree.w * 31.3) - 0.5) * 0.08;
    if (form == 0.0) {
      lift += 0.30 + 0.31 * t;
      p.xz *= 0.79 + t * (1.85 + 0.6 * t);
    } else if (form == 1.0) {
      lift += 0.025;
      p.xz *= 0.77 + 0.12 * t;
    } else if (form == 2.0) {
      lift += 0.12;
    } else {
      lift = -0.087 + 0.32 * lift;
      p.xz *= 1.11 - 0.16 * t;
    }
    p.y = clamp(p.y + lift * (1.0 - root), 0.01, 1.0);
    return p;
  }
  vec3 shaped(vec3 p) {
    float shape = shapeOf(), up = clamp((p.y - 0.25) / 0.74, 0.02, 1.0);
    // A named cone in a mixed street shares the distant round mesh. The usual
    // conifer already has its own much smaller mesh and needs no conversion.
    if (shape == 2.0) {
      if (aLeaf < 0.5) return vec3(p.x * 0.72, p.y * 1.25, p.z * 0.72);
      return vec3(p.x, 0.1 + 0.9 * up, p.z) * vec2(min(0.95, 0.27 * sqrt((1.0 - up) / up)), 1.0).xyx;
    }
    if (shape < 1.5 || p.y < 0.24) return p;
    if (shape < 3.5) return vec3(p.x * 0.72, 0.86 + (p.y - 0.62) * 0.3, p.z * 0.72);
    if (shape < 4.5) return vec3(p.x * 0.3, 0.06 + 0.94 * up, p.z * 0.3);
    if (shape < 5.5) return vec3(p.x * 0.64, 0.26 + 0.74 * up, p.z * 0.64);
    if (shape < 6.5) return vec3(p.x * 1.12, 0.38 + 0.62 * up, p.z * 1.12);
    if (shape < 7.5) return vec3(p.x * 0.78, 0.17 + 0.83 * up, p.z * 0.78);
    if (shape < 8.5) return vec3(p.x * 1.3, 0.6 + 0.4 * up, p.z * 1.3);
    if (shape < 9.5) return vec3(p.x * 0.85, 0.54 + 0.46 * up, p.z * 0.85);
    if (shape < 10.5) return vec3(p.x, 0.26 + 0.73 * up, p.z);
    if (shape > 14.5) return vec3(p.x * 1.35, 0.44 + 0.46 * up, p.z * 1.35);
    if (aLeaf < 0.5) return vec3(p.x, shape < 11.5 ? 0.74 : shape < 12.5 ? 0.91 : 0.6, p.z);
    if (shape < 11.5) return vec3(p.x * 2.65, 0.58 + 0.42 * up * up, p.z * 2.65);
    if (shape < 12.5) return vec3(p.x * 1.12, 0.76 + 0.24 * up * up, p.z * 1.12);
    if (shape < 13.5) return vec3(p.x * 2.0, 0.26 + 0.74 * up, p.z * 2.0);
    return vec3(p.x * 2.38, 0.23 + 0.77 * up * up, p.z * 2.38);
  }
  vec3 stand(vec3 p, out mat2 turn) {
    float a = aTree.w * 43.0, wide = 0.85 + 0.4 * fract(aTree.w * 17.3);
    turn = mat2(cos(a), sin(a), -sin(a), cos(a));
    if (coniferForm() >= 0.0) p.x += (fract(aTree.w * 7.1) - 0.5) * 0.09 * p.y;
    p.xz = turn * p.xz * wide;
    if (shapeOf() == 13.0 && p.y < 0.01) p.y += dot(aGround.yz, p.xz);
    return p * (aTree.z - 100.0 * shapeOf()) * uGrown + vec3(aTree.x, aGround.x, aTree.y);
  }
`,rn=`
  ${ao}
  uniform vec4 uWalker;
  flat varying float vTwigs;
  flat varying float vForm;
  varying vec3 vPos; varying vec3 vNormal2; varying float vDist; varying float vLeaf; varying float vUp; varying float vSeed; varying float vShape;
  void plant(vec3 p, vec3 offset, vec3 direction, float leaf) {
    mat2 turn;
    vPos = stand(p, turn);
    vPos += vec3(turn * offset.xz, offset.y).xzy * uGrown;
    vTwigs = uWalker.w > 0.0 ? smoothstep(0.0, min(14.0, uWalker.w * 0.22), uWalker.w - distance(uWalker.xyz, vec3(aTree.x, aGround.x, aTree.y))) : 0.0;
    vNormal2 = direction; vNormal2.xz = turn * direction.xz;
    vLeaf = leaf; vUp = p.y; vShape = shapeOf(); vSeed = fract(aTree.w * 91.7); vForm = coniferForm();
    vec4 mv = modelViewMatrix * vec4(vPos, 1.0);
    vDist = -mv.z;
    gl_Position = projectionMatrix * mv;
  }
`,an=`
  ${rn}
  uniform float uSimple;
  varying float vSpray;
  void main() {
    vec3 p = uSimple > 0.5 ? shaped(position) : position;
    float form = coniferForm();
    vSpray = 0.0;
    if (form >= 0.0 && aLeaf > 0.5) {
      vSpray = smoothstep(0.16, 0.27, length(p.xz) / max(0.14, 1.0 - p.y));
      p = whorl(p, p.y, form);
    }
    plant(p, vec3(0.0), normal, aLeaf);
  }
`,sn=`
  ${De}
  ${Ke}
  flat varying float vTwigs;
  flat varying float vForm;
  float treeGrain() { return fract(52.982 * fract(dot(floor(gl_FragCoord.xy), vec2(0.06711056, 0.00583715)))); }
  bool twigsHere() { return vTwigs > 0.0 && treeGrain() < vTwigs; }
  uniform float uStorm; uniform float uBloom;
  #ifdef TWIGS
  float flowering = 0.0; // how much of this spray is in flower, which leaves.ts sets first
  #endif
  #ifdef FESTIVE
  uniform float uFestive; uniform float uTime; uniform vec3 uMiddle;
  #endif
  varying vec3 vPos; varying vec3 vNormal2; varying float vDist; varying float vLeaf; varying float vUp; varying float vSeed; varying float vShape;
  #ifndef TWIGS
  varying float vSpray;
  #endif
  bool is(float shape) { return abs(vShape - shape) < 0.5; }
  float hash(vec3 p) { return fract(sin(dot(p, vec3(12.9898, 78.233, 37.719))) * 43758.5453); }
  float noise(vec3 p) {
    vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
    return mix(mix(mix(hash(i), hash(i + vec3(1, 0, 0)), f.x), mix(hash(i + vec3(0, 1, 0)), hash(i + vec3(1, 1, 0)), f.x), f.y), mix(mix(hash(i + vec3(0, 0, 1)), hash(i + vec3(1, 0, 1)), f.x), mix(hash(i + vec3(0, 1, 1)), hash(i + vec3(1, 1, 1)), f.x), f.y), f.z);
  }
  vec3 treeColor(vec3 tint, float through, vec3 n) {
    vec3 eye = normalize(cameraPosition - vPos);
    bool needles = vForm >= 0.0;
    vec3 scale = needles ? vec3(1.7, 3.8, 1.7) : vec3(1.5);
    if (vForm == 0.0 && vLeaf < 0.5) scale = vec3(5.2, 2.1, 5.2);
    float close = 1.0 - smoothstep(350.0, 1100.0, vDist), clump = noise(vPos * scale);
    // A cherry in flower. The flowers sit in small sprays with gaps between them, so the sky and the branches show through.
    #ifdef TWIGS
    float bloom = flowering;
    #else
    float bloom = vShape > 14.5 ? uBloom : 0.0;
    #endif
    float spray = bloom > 0.0 ? noise(vPos * 2.1 + 3.0) * 0.55 + noise(vPos * 5.3) * 0.45 : 0.0;
    // Leaves end raggedly, so the outline never looks like a ball.
    #ifndef TWIGS
    if (vLeaf > 0.5 && !is(3.0) && close > 0.0) {
      float edge = abs(dot(n, eye)), cut = 0.42 + 1.5 * edge;
      if (needles) {
        // The normal points up at the spire. Measure the edge across the
        // trunk instead, so the sky breaks through the sides, not the centre.
        float side = abs(dot(n.xz, eye.xz)) / max(0.01, length(n.xz));
        cut = 0.06 + 0.88 * side + 0.93 * (clump - 0.5) - 0.17 * vSpray + 0.42 * abs(eye.y);
        cut -= 0.16 * smoothstep(0.71, 0.98, vUp);
        if (vForm == 0.0) cut -= 0.08;
      }
      cut += 1.0 - close;
      // Noise never passes 1, so most of a crown needs no look at it.
      if (cut < 1.0 && noise(vPos * (needles ? vec3(4.6, 8.4, 4.6) : vec3(2.6)) + 7.0) > cut) discard;
    }
    // For someone standing beside it, each spray breaks up into single flowers.
    float foot = bloom > 0.0 ? bloom * (1.0 - smoothstep(18.0, 70.0, vDist)) : 0.0;
    if (vLeaf > 0.5 && (spray < 0.43 * close * bloom || (foot > 0.0 && noise(vPos * 17.0) + spray * 0.5 < 0.72 * foot))) discard;
    #endif
    vec3 green = mix(vec3(0.22, 0.28, 0.15), vec3(0.34, 0.37, 0.21), vSeed);
    vec3 bark = vec3(0.34, 0.29, 0.24);
    if (needles) {
      if (is(2.0)) green *= vec3(0.72, 0.84, 0.92);
      green *= mix(vec3(0.89, 0.94, 1.02), vec3(1.12, 1.06, 0.97), vSeed);
      if (vForm == 0.0) {
        bark = vec3(0.52, 0.31, 0.18) * (0.66 + 0.44 * smoothstep(0.01, 0.08, abs(clump - 0.5)));
      } else if (vForm == 1.0) bark = vec3(0.45, 0.265, 0.17);
      #ifndef TWIGS
      green *= (vForm == 0.0 ? 0.89 : vForm == 2.0 ? 0.82 : 0.77) + 0.32 * vSpray;
      #endif
    } else if (is(3.0)) { green *= vec3(1.02, 1.08, 0.88); bark = vec3(0.45, 0.40, 0.33); }
    else if (is(4.0)) green *= vec3(0.70, 0.82, 0.80);
    else if (is(5.0)) { green *= vec3(1.22, 1.20, 1.02); bark = mix(vec3(0.80, 0.79, 0.75), vec3(0.20, 0.19, 0.18), close * step(0.70, noise(vPos * vec3(2.0, 9.0, 2.0)))); }
    else if (is(6.0)) { green *= vec3(1.20, 1.16, 0.96); bark = mix(vec3(0.66, 0.64, 0.52), vec3(0.42, 0.40, 0.31), close * smoothstep(0.45, 0.6, noise(vPos * vec3(5.0, 3.0, 5.0)))); }
    else if (is(7.0)) green *= vec3(0.74, 0.92, 0.72);
    else if (is(8.0)) green *= vec3(1.20, 1.28, 0.88);
    else if (is(9.0)) { green = mix(green, vec3(0.37, 0.42, 0.34), 0.75); bark = vec3(0.70, 0.64, 0.56); }
    else if (is(10.0)) green = mix(vec3(0.27, 0.12, 0.14), vec3(0.36, 0.16, 0.18), vSeed);
    else if (is(11.0)) green *= vec3(1.09, 1.23, 0.89);
    else if (is(12.0)) { green *= vec3(0.56, 0.72, 0.69); bark = vec3(0.42, 0.29, 0.22); }
    else if (is(13.0)) { green *= vec3(0.78, 0.99, 0.78); bark = vec3(0.49, 0.44, 0.38); }
    else if (is(14.0)) green *= vec3(0.76, 0.85, 0.73);
    else if (vShape > 14.5) {
      bark = vec3(0.20, 0.16, 0.15);
      #ifdef TWIGS
      bark *= 1.6; // the picture of the bark has its own dark cracks
      #endif
    }
    vec3 c = (vLeaf > 0.5 ? green * (1.0 + close * (clump - 0.5) * 0.75) : bark) * tint;
    if (bloom > 0.0 && vLeaf > 0.5) {
      // Kanzan is pink, and the others are nearly white. Buds and shade between the flowers are deeper than the petals.
      bool pink = is(16.0);
      vec3 petal = pink ? mix(vec3(0.95, 0.36, 0.55), vec3(0.98, 0.47, 0.64), vSeed) : mix(vec3(0.95, 0.84, 0.88), vec3(1.02, 0.95, 0.96), vSeed);
      petal *= 1.0 + close * (clump - 0.5) * 0.3;
      petal = mix(petal * (pink ? vec3(0.66, 0.50, 0.54) : vec3(0.78, 0.69, 0.73)), petal, smoothstep(0.40, 0.66, spray));
      #ifdef TWIGS
      petal *= tint;
      #else
      float near = 1.0 - smoothstep(60.0, 260.0, vDist);
      petal *= 1.0 + near * (noise(vPos * 13.0) - 0.5) * 0.5;
      petal = mix(petal, vec3(0.50, 0.24, 0.27), near * step(pink ? 0.80 : 0.86, noise(vPos * 9.0 + 5.0)) * 0.6);
      #endif
      c = mix(c, petal, bloom);
    }
    c = mix(c, vec3(0.93, 0.95, 0.98), uSnow * smoothstep(-0.1, 0.6, n.y + (clump - 0.5) * 0.6) * 0.85);
    float sun = (max(dot(n, uSun) * 0.75 + 0.25, 0.0) + through) * (1.0 - uStorm * 0.75) * reached(vPos, n);
    c *= uShade * mix(vec3(0.50, 0.54, 0.62), vec3(0.64, 0.68, 0.75), 0.5 + 0.5 * n.y) + uBeam * sun * 0.72;
    c *= mix(0.62, 1.05, smoothstep(0.25, 0.85, vUp));
    #ifdef FESTIVE
    // Christmas lights: every tree around the middle of town is wrapped, and most others. A tree has one color, and some have all of them.
    if (uFestive > 0.01 && vLeaf > 0.5) {
      float pick = fract(vSeed * 13.7), hue = fract(vSeed * 47.3); bool town = distance(vPos.xz, uMiddle.xy) < uMiddle.z;
      if (pick < (town ? 0.97 : 0.66)) {
        vec3 q = vPos * 2.3, cell = floor(q), off = (fract(q) - 0.5 - 0.5 * (vec3(hash(cell), hash(cell + 7.0), hash(cell + 13.0)) - 0.5)) / 2.3;
        off -= n * dot(off, n);
        float px = max(length(dFdx(vPos)), length(dFdy(vPos))), near = 1.0 - smoothstep(0.10, 0.42, px), d = length(off), one = hash(cell + 3.0);
        float which = hue < 0.10 ? floor(one * 6.0) : hue < 0.36 ? 0.0 : hue < 0.62 ? 1.0 : hue < 0.76 ? 2.0 : hue < 0.86 ? 3.0 : hue < 0.95 ? 4.0 : 5.0;
        vec3 light = which < 0.5 ? vec3(1.0, 0.13, 0.10) : which < 1.5 ? vec3(1.0, 0.66, 0.26) : which < 2.5 ? vec3(0.88, 0.93, 1.0) : which < 3.5 ? vec3(0.16, 0.38, 1.0) : which < 4.5 ? vec3(0.10, 0.86, 0.34) : vec3(0.72, 0.26, 1.0);
        // Real bulbs beside someone, and larger ones from the air, where they would be too small to see.
        float tight = mix(2600.0, 260.0, smoothstep(4.0, 95.0, vDist)), bulb = exp(-d * d * tight) * 2.4 + exp(-d * d * tight * 0.17) * 0.8, blink = 0.82 + 0.18 * sin(uTime * (1.0 + 2.0 * one) + one * 40.0);
        // From afar the bulbs melt into a glow that is brightest where the crown faces the eye and thin at its edge.
        float body = 0.46 + 0.42 * clump, dim = mix(0.62, 1.0, exp(-vDist / 1500.0));
        c = mix(c, c * 0.45 + light * 0.09, uFestive) + light * uFestive * mix(body * dim, bulb * blink, near);
        c += vec3(0.8) * uFestive * near * exp(-d * d * tight * 5.0);
      }
    }
    #endif
    return haze(c, vDist, vPos);
  }
`,ln=`
  ${sn}
  void main() {
    if (twigsHere()) discard;
    gl_FragColor = vec4(treeColor(vec3(1.0), 0.0, normalize(vNormal2)), 1.0);
  }
`,cn=`
  ${ao}
  uniform vec3 uSun;
  varying float vDist;
  void main() {
    mat2 turn;
    vec3 p = shaped(position);
    float form = coniferForm();
    if (form >= 0.0 && aLeaf > 0.5) p = whorl(p, p.y, form);
    p = stand(p, turn);
    // Slide along the sunlight until it meets the slope.
    vec2 ray = uSun.xz / uSun.y, off = p.xz - aTree.xy;
    p.xz -= ray * (p.y - aGround.x - dot(aGround.yz, off)) / max(0.3, 1.0 - dot(aGround.yz, ray));
    p.y = aGround.x + dot(aGround.yz, p.xz - aTree.xy) + (aGround.x == 0.0 ? 0.0 : 0.5);
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    vDist = -mv.z;
    gl_Position = projectionMatrix * mv;
  }
`,un=`
  uniform sampler2D uRoofs; uniform vec3 uRoofsAt; uniform float uTime;
  varying vec3 vLie; varying vec3 vWay;
  /** The sky while it rains, in the same colors as skyFragment. */
  vec3 clouds(float up) { return mix(mix(uHorizon, uHorizon * 0.88, smoothstep(-0.01, 0.12, up)), uHorizon * 0.68, smoothstep(0.08, 0.4, up)); }
  float roofAt(vec2 p) { return texture2D(uRoofs, (p - uRoofsAt.xy) / (2.0 * uRoofsAt.z) + 0.5).r; }
  /** What still water mirrors: the sky, and the real outlines of the buildings around, with made-up windows. r is where the light comes from. */
  vec3 around(vec3 at, vec3 r) {
    vec3 c = clouds(r.y);
    vec2 way = r.xz / max(length(r.xz), 0.001);
    float climb = max(r.y, 0.0) / max(length(r.xz), 0.001), far = 3.0, before = 0.0;
    // Follows the light until it meets a building.
    for (int i = 0; i < 10; i++) {
      if (roofAt(at.xz + way * far) > at.y + climb * far) {
        // Finds the wall more exactly, or its windows would lean.
        for (int k = 0; k < 7; k++) { float mid = (before + far) * 0.5; if (roofAt(at.xz + way * mid) > at.y + climb * mid) far = mid; else before = mid; }
        // Most walls run along the street or across it.
        vec2 street = vWay.z > 0.0 ? vWay.xy : vec2(1.0, 0.0), wide = vec2(-street.y, street.x);
        float up = climb * far, side = dot(at.xz + way * far, abs(dot(way, wide)) > 0.3 ? street : wide);
        // Shop windows are wider than the ones above them.
        vec2 pane = up < 4.0 ? vec2(side / 5.2, up / 4.0) : vec2(side / 2.6, up / 3.3), in_ = abs(fract(pane) - 0.5) * (up < 4.0 ? vec2(0.62, 0.85) : vec2(1.0));
        float glass = (1.0 - smoothstep(0.2, 0.34, in_.x)) * (1.0 - smoothstep(0.24, 0.38, in_.y)) * (1.0 - smoothstep(35.0, 90.0, far));
        vec3 lit = up < 4.0 ? vec3(1.0, 0.80, 0.56) : step(0.55, hash(floor(pane) + 7.0)) * vec3(1.0, 0.72, 0.42);
        // By day the air and the water take the color out of a wall, more so higher up and farther away.
        vec3 wall = mix(vec3(0.45, 0.46, 0.48), vec3(0.26, 0.29, 0.33), glass * 0.8) * uShade * 0.8;
        return mix(wall, c, (1.0 - uNight) * (0.22 + 0.4 * smoothstep(0.0, 1.8, climb) + 0.25 * smoothstep(20.0, 120.0, far))) + uNight * glass * lit;
      }
      before = far;
      far *= 1.5;
    }
    return c;
  }
  /** What damp asphalt mirrors: only a blur of the sky, and of a row of houses along the street. */
  vec3 blurred(vec3 r) {
    float climb = max(r.y, 0.0) / max(length(r.xz), 0.001), side = abs(r.x * vWay.y - r.z * vWay.x) / max(length(r.xz), 0.001);
    float house = vWay.z > 0.0 ? 1.0 - smoothstep(0.2, 1.6, climb / max(side, 0.08)) : 0.0;
    return mix(clouds(r.y), vec3(0.42, 0.40, 0.385) * uShade * 0.8 + uNight * vec3(1.0, 0.76, 0.48) * (0.10 + 0.40 * exp(-climb * 4.0)), house * 0.8);
  }
  /** Street lamps in the water: long streaks toward whoever looks, longest where the surface is rough. They stand where build.ts puts them. */
  vec3 lamplight(float across, float along, float half_, vec3 r, float still) {
    vec2 to = vec2(r.x * vWay.x + r.z * vWay.y, r.x * vWay.y - r.z * vWay.x);
    to /= max(length(to), 0.001);
    float apart = half_ >= 5.5 ? 26.0 : 38.0, first = floor((along - 20.0) / apart) + (to.x > 0.0 ? 1.0 : 0.0), climb = r.y / max(length(r.xz), 0.001), sum = 0.0;
    for (int i = 0; i < 4; i++) {
      float n = first + float(i) * (to.x > 0.0 ? 1.0 : -1.0), stands = 20.0 + n * apart;
      if (n < 0.0 || stands > vWay.z) continue;
      vec2 lamp = vec2(stands - along, (mod(n, 2.0) < 0.5 ? half_ : -half_) - across);
      float away = dot(lamp, to);
      if (away < 0.5) continue;
      float beside = (lamp.x * to.y - lamp.y * to.x) / (0.16 + away * mix(0.045, 0.02, still)), rise = (climb - 8.0 / away) / mix(0.55, 0.22, still);
      sum += exp(-beside * beside - rise * rise) / (1.0 + away * 0.012);
    }
    return vec3(1.0, 0.66, 0.32) * sum;
  }
  /** x: how damp it is, y: how much water stands there, z: how much runs down. */
  vec3 rainOn(float across, float along, float half_, float rain) {
    float slope = length(vLie.xy), level = 1.0 - smoothstep(0.018, 0.045, slope);
    // The top of a rise is level too, but nothing gathers there.
    level *= smoothstep(-0.12, 0.0, vLie.z);
    float dips = soft(vPos.xz * 0.17 + 60.0) * 0.72 + soft(vPos.xz * 0.61 + 4.0) * 0.2 + soft(vPos.xz * 2.3) * 0.08;
    // The middle of a street is a little higher than its edges.
    if (uWalk < 0.5) dips += 0.12 * smoothstep(half_ * 0.45, half_, abs(across));
    else dips -= 0.06;
    dips += 0.25 * smoothstep(0.02, 0.2, vLie.z);
    float stands = level * smoothstep(0.58, 0.64, dips - 0.3 * (1.0 - rain));
    return vec3(rain, stands * rain, smoothstep(0.02, 0.07, slope) * rain);
  }
  /** Rings where drops fall. */
  vec2 rings(vec2 at) {
    vec2 sum = vec2(0.0);
    for (int i = 0; i < 2; i++) {
      vec2 p = at * (i == 0 ? 2.1 : 3.3) + float(i) * 0.37, cell = floor(p), d = fract(p) - 0.5;
      float own = hash(cell), clock = uTime * 1.4 + own * 9.0, t = fract(clock);
      d += (vec2(hash(cell + floor(clock)), hash(cell - floor(clock) + 5.0)) - 0.5) * 0.5;
      float far = length(d) - t * 0.42;
      sum += normalize(d + 0.001) * sin(far * 60.0) * exp(-far * far * 700.0) * (1.0 - t);
    }
    return sum;
  }
  vec3 mirror(vec3 c, vec3 rain, float across, float along, float half_) {
    vec3 eye = normalize(cameraPosition - vPos), n = normalize(vec3(-vLie.x, 1.0, -vLie.y));
    float near = 1.0 - smoothstep(8.0, 26.0, vDist), damp = rain.x * (1.0 - rain.y);
    n.xz += rings(vPos.xz) * 0.055 * rain.y * near;
    // Falling rain never leaves a puddle quite still, so the edges of what it mirrors waver.
    n.xz += (vec2(soft(vPos.xz * 3.1 + uTime * 0.7), soft(vPos.xz * 3.1 + 30.0 - uTime * 0.6)) - 0.5) * 0.035 * rain.y * near;
    // Water runs down along the street, and changes sides at the top of a hill, where there is none of it.
    float fall = dot(vLie.xy, vec2(vWay.x, vWay.y)), bend = across + 0.5 * soft(vec2(along * 0.25, 3.0)), thread = soft(vec2(bend * 5.0, along * 0.1 + sign(fall) * uTime * 0.45)) * 0.65 + soft(vec2(bend * 11.0, along * 0.3 + sign(fall) * uTime * 0.9)) * 0.35;
    float runs = rain.z * smoothstep(0.02, 0.06, abs(fall)) * smoothstep(0.52, 0.72, thread) * (1.0 - smoothstep(14.0, 45.0, vDist));
    // Asphalt keeps its grain under a thin film, so that mirrors softly.
    n.xz += (vec2(soft(vPos.xz * 6.0), soft(vPos.xz * 6.0 + 40.0)) - 0.5) * 0.07 * damp * (1.0 - smoothstep(6.0, 22.0, vDist));
    n = normalize(n);
    float bare = 1.0 - clamp(dot(eye, n), 0.0, 1.0), much = 0.03 + 0.97 * bare * bare * bare * bare;
    float shine = much * mix((0.28 + 0.2 * uNight) * damp + 0.35 * runs, 0.95, rain.y);
    if (shine < 0.004) return c;
    vec3 r = reflect(-eye, n);
    r.y = abs(r.y);
    vec3 seen = blurred(r);
    if (rain.y > 0.01) seen = mix(seen, around(vPos, r), rain.y);
    c = mix(c, seen, shine);
    if (uNight > 0.05 && vWay.z > 0.0) c += uNight * lamplight(across, along, half_, r, rain.y) * mix(0.45 * damp + 0.2 * runs, 1.0, rain.y) * (0.12 + 0.88 * much);
    return c;
  }
`,pr=`
  ${ro}
  ${De}
  ${it}
  ${Ke}
  uniform float uWalk; uniform float uStorm;
  varying vec4 vRoad; varying vec3 vPos; varying float vDist;
  float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
  float soft(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + 1.0), f.x), f.y); }
  ${un}
  // 1 between a and b, with edges one pixel soft.
  float within(float x, float a, float b) { float w = max(fwidth(x), 0.001); return smoothstep(a - w, a + w, x) * (1.0 - smoothstep(b - w, b + w, x)); }
  float stroke(vec2 p, vec2 a, vec2 b) {
    vec2 d = b - a;
    return length(p - a - d * clamp(dot(p - a, d) / dot(d, d), 0.0, 1.0));
  }
  // White bicycle stencil with the wheels along the path.
  float bicycle(vec2 p) {
    vec2 a = vec2(-0.49, 0.17), b = vec2(0.49, 0.17), c = vec2(-0.13, 0.17);
    vec2 d = vec2(-0.33, -0.21), e = vec2(0.26, -0.21);
    float r = abs(length(vec2(abs(p.x), p.y) - b) - 0.27);
    r = min(r, min(stroke(p,a,c), stroke(p,a,d)));
    r = min(r, min(stroke(p,c,e), stroke(p,d,e)));
    r = min(r, min(stroke(p,c,vec2(-0.4,-0.35)), stroke(p,b,vec2(0.21,-0.36))));
    r = min(r, min(stroke(p,vec2(-0.5,-0.35),vec2(-0.3,-0.35)), stroke(p,vec2(0.21,-0.36),vec2(0.42,-0.36))));
    float aa = max(fwidth(p.x), fwidth(p.y));
    return 1.0 - smoothstep(0.032 - aa, 0.032 + aa, r);
  }
  void main() {
    #ifdef PITS
    cutPits(vPos.xz);
    #endif
    float across = vRoad.x, free = vRoad.y, half_ = vRoad.z, along = vRoad.w, off = abs(across), close = 1.0 - smoothstep(25.0, 90.0, vDist);
    // Differentiate before wrapping so a stripe boundary cannot widen into a seam.
    float stripeAA = clamp(fwidth(across / 1.3), .001, .249);
    float grain = (soft(vPos.xz * 9.0) - 0.5) * close + (soft(vPos.xz * 0.35) - 0.5) * 0.9;
    vec3 c;
    if (uWalk > 2.5) {
      bool crossing = uWalk > 3.5;
      c = (crossing ? vec3(0.18, 0.45, 0.63) : vec3(0.31, 0.326, 0.335)) * (1.0 + 0.14 * grain);
      float rim = within(half_ - off, 0.06, 0.16);
      if (crossing) rim *= within(fract(along / 1.6), 0.0, 0.6);
      float mark = bicycle(vec2(mod(along + 24.0, 29.0) - 0.5, across)) * close;
      c = mix(c, vec3(0.90, 0.89, 0.84), max(rim, mark));
    } else if (uWalk > 1.5) {
      vec2 block = vPos.xz / vec2(0.65, 0.36);
      block.x += 0.5 * mod(floor(block.y), 2.0);
      float grout = max(within(fract(block.x), 0.0, 0.025), within(fract(block.y), 0.0, 0.045));
      c = vec3(0.69, 0.57, 0.46) * (1.0 + 0.10 * grain + close * (0.32 * (hash(floor(block)) - 0.5) - 0.46 * grout));
    } else if (uWalk > 0.5) {

      float edge = off - half_;
      vec2 paver = vec2((edge-0.36)/1.08, along/0.78);
      paver.y += 0.5*mod(floor(paver.x),2.0);
      if(edge<0.36) paver = vec2(.5,along/1.32);
      vec2 joint = abs(fract(paver+0.5)-0.5);
      float seam = min(joint.x,joint.y);
      float cut = (1.0-smoothstep(0.004,0.035,seam))*close;
      float bevel = (1.0-smoothstep(0.03,0.067,seam))*close;
      float stone = hash(floor(paver));
      c = mix(vec3(0.49,0.495,0.50),vec3(0.76,0.715,0.645),stone);
      if(edge<0.36) c = vec3(0.84,0.81,0.74)*(0.91+0.12*stone);
      c *= (1.0+0.17*grain+0.16*bevel-0.49*cut);
      if(edge<0.36){
        vec3 face=normalize(cross(dFdx(vPos),dFdy(vPos)));
        float upright=1.0-smoothstep(.1,.6,abs(face.y));
        c*=1.0-upright*(.31-.09*face.x);
      }
    } else {
      float gutter = half_-off;
      float track = abs(abs(off-half_*0.5)-0.86);
      c = vec3(0.192,0.215,0.25)*(1.0+0.34*grain+0.19*smoothstep(0.06,0.57,track)*close);
      float drain = within(gutter,0.04,0.44)*within(mod(along,16.0),0.1,0.91)*close;
      float slot = within(fract(along*11.0),0.1,0.69);
      c *= 1.0-drain*(.16+.45*slot)*step(6.0,free);
      float worn = 0.72 + 0.28 * soft(vPos.xz * 3.0), line = 0.0;
      // Dashes between lanes, which stop before a crossing.
      if (half_ >= 4.0) line = max(line, within(off, -1.0, 0.07) * within(fract(along / 9.0), 0.0, 0.34) * step(7.0, free));
      if (half_ >= 6.4) line = max(line, within(abs(off - half_ * 0.5), -1.0, 0.07) * within(fract(along / 9.0), 0.0, 0.34) * step(7.0, free));
      if (half_ >= 3.0) {
        line = max(line, within(free, 1.0, 4.0) * (1.0-smoothstep(.25-stripeAA,.25+stripeAA,abs(fract(across / 1.3)-.5))) * step(off, half_ - 0.5));
        line = max(line, within(free, 5.2, 5.6) * step(off, half_ - 0.4));
      }
      c = mix(c, vec3(0.80, 0.80, 0.77), line * worn);
    }
    c = mix(c, vec3(0.90, 0.92, 0.95), uSnow * (uWalk > 0.5 ? 0.85 : 0.55));
    float rain = uStorm * (1.0 - uSnow);
    vec3 water = rain > 0.01 ? rainOn(across, along, half_, rain) : vec3(0.0);
    // What soaks up water turns darker.
    c *= mix(1.0, uWalk > 0.5 ? 0.66 : 0.58, water.x) * mix(1.0, 0.8, water.y);
    #ifdef HILLS
    c = mix(c, c * vec3(0.62, 0.64, 0.69), (1.0 - uStorm * 0.8) * (1.0 - reached(vPos, vec3(0.0, 1.0, 0.0))) * smoothstep(0.0, 0.3, uDark));
    #endif
    // Lamplight pools on the street after dark.
    c = c * uGround + c * uNight * vec3(0.62, 0.42, 0.22) * (0.6 + 0.4 * cos(along * 0.2417));
    if (rain > 0.01) c = mirror(c, water, across, along, half_);
    gl_FragColor = vec4(haze(c, vDist, vPos), 1.0 - smoothstep(210.0, 270.0, vDist));
  }
`,fn=`
  ${De}
  varying vec3 vPos;
  varying vec3 vColor; varying vec3 vN; varying float vUp; varying float vEnd; varying float vDist; varying vec3 vAt;
  void main() {
    // Dark glass around the upper half, body color on the roof and below.
    vec3 c = vN.y < 0.5 && vUp > 1.7 ? vec3(0.16, 0.19, 0.23) : vColor;
    c *= 0.62 * uShade + 0.45 * uBeam / vec3(1.0, 0.91, 0.76) * max(dot(vN, uSun), 0.0);
    #ifdef CLOSE
    if (vUp > 1.74 && vUp < 2.84) c = vec3(0.13, 0.16, 0.20) * (0.5 + 0.5 * uShade);
    // Tires, a bumper line, and lamps the size of real ones.
    if (vUp < 0.62 || abs(vAt.x) > 1.86) c = vec3(0.07) * (0.4 + uShade);
    bool lamp = abs(vEnd) > 0.5 && abs(vAt.x) > 1.05 && abs(vAt.x) < 1.75 && vUp > 1.05 && vUp < 1.5;
    if (lamp) c = vEnd > 0.0 ? vec3(0.85, 0.86, 0.84) : vec3(0.55, 0.08, 0.06);
    #else
    bool lamp = abs(vEnd) > 0.5 && vUp < 1.8;
    #endif
    // Headlights in front, tail lights behind.
    if (lamp) c = mix(c, vEnd > 0.0 ? vec3(1.0, 0.93, 0.78) : vec3(0.85, 0.10, 0.06), uNight);
    gl_FragColor = vec4(haze(c, vDist, vPos), 1.0);
  }
`});import*as so from"three";var gr,io=be(()=>{Pe();gr={sunrise:{sky:"#6b8fbd",mid:"#d9b7bd",horizon:"#f7cfa6",storm:"#8f929d",sun:[.8,.42,.28],disc:[.9,.1,.32],beam:[1,.76,.52],shade:[.84,.82,.92],ground:[.92,.82,.78],glare:[1,.72,.42],dark:.3,night:.12},noon:{sky:"#2f78c0",mid:"#8fc0e2",horizon:"#dbe8ef",storm:"#aab2ba",sun:[-.12,.92,.42],disc:[-.12,.92,.42],beam:[1,.97,.9],shade:[1.02,1.03,1.05],ground:[1.06,1.06,1.06],glare:[1,.97,.88],dark:.4,night:0},afternoon:{sky:ze.sky,mid:ze.mid,horizon:ze.horizon,storm:ze.storm,sun:Jt,disc:[-.62,.3,.5],beam:[1,.91,.76],shade:[1,1,1],ground:[1,1,1],glare:[1,.85,.6],dark:.36,night:0},sunset:{sky:"#39507f",mid:"#c08791",horizon:"#f3a265",storm:"#7a7480",sun:[-.84,.4,.24],disc:[-.94,.07,.27],beam:[1,.6,.32],shade:[.72,.64,.76],ground:[.86,.68,.62],glare:[1,.58,.26],dark:.32,night:.22},night:{sky:"#050a17",mid:"#0c1630",horizon:"#1d2943",storm:"#151a26",sun:[-.5,.7,.5],disc:[-.62,.42,.5],beam:[.13,.17,.27],shade:[.2,.25,.4],ground:[.17,.21,.32],glare:[.3,.37,.5],dark:.25,night:1}}});import*as lo from"three";function lt(e,s,l,t,o){if(e!==q.punched||s===3||l>=40)return Be[e];let n=Math.min(1,(40-l)/16);return Be[e]+n*((o?.bay??Be[e])-Be[e]+(t%1-.5)*.5)}function ct(e,s,l=1){let[t,o,n]=e>60?[.42,.74,.9]:e>18?[.14,.32,.55]:[.03,.08,.2];return l!==1&&(s=s<t*l?0:t+(s-t*l)/(1-t*l)*(1-t)),s<t?q.glass:s<o?q.piers:s<n?q.ribbon:q.punched}var Le,Be,ve,Oe=be(()=>{Pe();Le=e=>{let s=[];for(let l=0;l<e.length;l+=2)s.push(new lo.Vector2(e[l]/2,e[l+1]/2));return s},Be=[3.4,1.9,4.2,2.8,3,3];ve=(e,s)=>{let l=Math.sin(e*12.9898+s*78.233)*43758.5453;return l-Math.floor(l)}});import*as Me from"three";function Ce(e,s=4){let l=Object.entries(e),t=l.reduce((u,[,r])=>u+r,0),o=new Float32Array(t*4096),n=new Uint32Array(8192),a=0,v=0,h=0,m=0,p=()=>{if((a+1)*t>o.length){let u=new Float32Array(o.length*2);u.set(o),o=u}if(v===n.length){let u=new Uint32Array(n.length*2);u.set(n),n=u}},f=u=>{let r=o,d=a*t,b=r[d],i=r[d+1],x=r[d+2],w=Math.max(0,a-u)*t;for(let E=d-t;E>=w;E-=t){if(r[E]!==b||r[E+2]!==x||r[E+1]!==i)continue;let c=3;for(;c<t&&r[E+c]===r[d+c];)c++;if(c===t)return n[v++]=E/t}return n[v++]=a++};return{start(){p(),h=a*t,m=h},put(u,r,d,b,i,x,w,E,c,g,y=s){((a+1)*t>o.length||v===n.length)&&p();let T=o,M=a*t;return T[M]=u,T[M+1]=r,T[M+2]=d,T[M+3]=b,T[M+4]=i,T[M+5]=x,T[M+6]=w,T[M+7]=E,T[M+8]=c[0],T[M+9]=c[1],T[M+10]=c[2],T[M+11]=c[3],g&&(T[M+12]=g[0],T[M+13]=g[1],T[M+14]=g[2]),f(y)},cover(u,r){let d=[];for(let b of u)for(let i of b)d[i]===void 0?d[i]=r(i):this.again(d[i])},again(u){v===n.length&&p(),n[v++]=u},add(u,r,d,b){o[m++]=u,o[m++]=r,d!==void 0&&(o[m++]=d),b!==void 0&&(o[m++]=b)},end(u=s){f(u)},done(u=!1){let r=new Me.BufferGeometry;if(u){let b=new Float32Array(a*3),i=new Float32Array(a*2),x=new Int16Array(a*4),w=new Float32Array(a*2),E=e.aPaint?new Uint8Array(a*4):null;for(let c=0,g=0;c<a;c++,g+=t)b[3*c]=o[g],b[3*c+1]=o[g+1],b[3*c+2]=o[g+2],i[2*c]=o[g+6],i[2*c+1]=o[g+7],x[4*c]=Math.round(o[g+3]*32767),x[4*c+1]=Math.round(o[g+4]*32767),x[4*c+2]=Math.round(o[g+5]*32767),x[4*c+3]=o[g+9]*8+o[g+10],w[2*c]=o[g+8],w[2*c+1]=o[g+11],E&&o[g+12]>=0&&(E[4*c]=Math.round(o[g+12]*255),E[4*c+1]=Math.round(o[g+13]*255),E[4*c+2]=Math.round(o[g+14]*255),E[4*c+3]=255);return r.setAttribute("position",new Me.BufferAttribute(b,3)),r.setAttribute("aWall",new Me.BufferAttribute(i,2)),E&&r.setAttribute("aPaint",new Me.BufferAttribute(E,4,!0)),r.setAttribute("aTurn",new Me.BufferAttribute(x,4,!0)),r.setAttribute("aLow",new Me.BufferAttribute(w,2)),r.setIndex(new Me.BufferAttribute(a<65536?new Uint16Array(n.subarray(0,v)):n.slice(0,v),1))}let d=0;for(let[b,i]of l){let x=new Float32Array(a*i);for(let w=0;w<i;w++)for(let E=w,c=d+w;E<x.length;E+=i,c+=t)x[E]=o[c];r.setAttribute(b,new Me.BufferAttribute(x,i)),d+=i}return r.setIndex(new Me.BufferAttribute(n.slice(0,v),1))}}}var $e=be(()=>{});import*as ut from"three";function co(e,s,l){let t=Object.values(s.buildings).filter(m=>m.sections?.length),o=new Set(t.map(m=>m.id));if(!t.length)return e;let n=ft(l),a=m=>Math.round(m*100)/100,v=t.flatMap(m=>m.sections.map(p=>{let f=p.outline.map(n);return ut.ShapeUtils.area(f.map(([u,r])=>new ut.Vector2(u,r)))<0&&(f=f.reverse()),[p.top*2,(p.base??0)*2,mn[p.roof??"flat"],(p.roofHeight??0)*2,p.roof==="gable"?+(p.ridge==="short"):Math.round(p.slopeToward??0),dn[p.windows??"auto"],p.wall??"",p.roofColor??"",pn(m.id),m.id,...f.flat().map(a)]})),h=hn(e,o);return{...h,parts:[...h.parts??[],...v]}}function hn(e,s){let l=[...e.gone??[]],t=new Set(l),o=-1;for(let[n]of e.buildings){do o++;while(t.has(o));s.has(n)&&l.push(o)}return{...e,gone:l.sort((n,a)=>n-a),buildings:e.buildings.filter(([n])=>!s.has(n)),parts:e.parts?.filter(n=>!s.has(n[9])),models:e.models?.filter(n=>!s.has(n.id??0))}}var ft,mn,dn,Ie,pn,Ze=be(()=>{ft=([e,s])=>([l,t])=>[(t-s)*111320*Math.cos(e*Math.PI/180)*2,(l-e)*111320*2],mn={flat:0,pointed:1,dome:2,gable:3,slope:4},dn={auto:0,glass:1,bands:2,none:3,separate:4,lit:5},Ie=1e6,pn=e=>Ie+Number(e.slice(1))+(e[0]==="r"?.5:0)});var mt=be(()=>{});function bn(e){let[s]=e,l=0,t=0,o=0;for(let n=1;n<e.length;n++)for(let a=n+1;a<e.length;a++){let[v,h,m]=e[n].map((d,b)=>d-s[b]),[p,f,u]=e[a].map((d,b)=>d-s[b]),r=v*f-h*p;Math.abs(r)>Math.abs(l)&&([l,t,o]=[r,(m*f-u*h)/r,(u*v-m*p)/r])}return(n,a)=>s[2]+(n-s[0])*t+(a-s[1])*o}function gn(e,s=2){let l=e.map(t=>fo(t.edge));return(t,o)=>l.some(([n,a,v,h])=>t>n-s&&o>a-s&&t<v+s&&o<h+s)}function mo(e,s){let l=s.map(t=>{let o=t.floor.map(a=>({ring:a,level:bn(a)})),n=new Map;for(let a of o){let[v,h,m,p]=fo(a.ring).map((f,u)=>Math.floor((f+(u<2?-.01:.01))/8));for(let f=v;f<=m;f++)for(let u=h;u<=p;u++){let r=f*1e5+u,d=n.get(r);d?d.push(a):n.set(r,[a])}}return{edge:t.edge,near:gn([t],0),first:o[0],at:(a,v)=>n.get(Math.floor(a/8)*1e5+Math.floor(v/8))}});return(t,o)=>{for(let n of l)if(n.near(t,o)&&uo(n.edge,t,o))return(n.at(t,o)?.find(a=>uo(a.ring,t,o))??n.first).level(t,o);return e(t,o)}}var uo,fo,po=be(()=>{uo=(e,s,l)=>{let t=!1;for(let o=0,n=e.length-1;o<e.length;n=o++){let[a,v]=e[o],[h,m]=e[n];v>l!=m>l&&s<(h-a)*(l-v)/(m-v)+a&&(t=!t)}return t},fo=e=>e.reduce(([s,l,t,o],[n,a])=>[Math.min(s,n),Math.min(l,a),Math.max(t,n),Math.max(o,a)],[1/0,1/0,-1/0,-1/0])});var ho=be(()=>{});var bo=be(()=>{});import*as dt from"three";var vo=be(()=>{mt()});var yo=be(()=>{});import*as pt from"three";var wo,Lr,xo=be(()=>{rt();yo();wo=260,Lr=wo*wo*4});var Pt=be(()=>{});import*as le from"three";var ht=be(()=>{Rt();mt();bo();vo();xo();rt();Pt();Pe()});function Ro({across:e,fine:s},l){let t=new Map;if(!s)return t;let o=s.across,n=o+1,a=0,v=0,h=0;for(let p of s.squares){a+=p;let f=new Float32Array(n*n);for(let u=0;u<o;u++)for(let r=0;r<o;r++)f[u*n+r]=(v+=s.steps[h++])/10;t.set(a,f)}let m=(p,f,u)=>p+(f-p)*u;for(let[p,f]of t){let[u,r,d,b]=[l[p],l[p+1],l[p+e],l[p+e+1]],i=p%e<e-2?t.get(p+1):void 0,x=t.get(p+e);for(let w=0;w<o;w++)f[w*n+o]=i?i[w*n]:m(r,b,w/o),f[o*n+w]=x?x[w]:m(d,b,w/o),p%e&&t.has(p-1)||(f[w*n]=m(u,d,w/o)),t.has(p-e)||(f[w]=m(u,r,w/o));[f[0],f[o],f[o*n],f[o*n+o]]=[u,r,d,b]}return t}var Mo=be(()=>{});import*as bt from"three";var So=be(()=>{});import*as te from"three";function kt(e){if(!e)return ko;let s=yn(e);return e.pits?.length?mo(s,e.pits):s}function yn(e){let{half:s,across:l}=e,t=Ao(e),o=2*s/(l-1),n=e.fine?wn(e):null,a=e.fine?.across??1,v=(h,m,p,f,u)=>{let r=h[m],d=h[m+1],b=h[m+p],i=h[m+p+1];return f+u<=1?r+(d-r)*f+(b-r)*u:i+(b-i)*(1-f)+(d-i)*(1-u)};return(h,m)=>{let p=Math.min(l-1.001,Math.max(0,(h+s)/o)),f=Math.min(l-1.001,Math.max(0,(m+s)/o)),u=Math.floor(p),r=Math.floor(f),d=p-u,b=f-r,i=r*l+u,x=n?.get(i);if(!x)return v(t,i,l,d,b);let w=Math.min(a-1,Math.floor(d*a)),E=Math.min(a-1,Math.floor(b*a));return v(x,E*(a+1)+w,a+1,d*a-w,b*a-E)}}function Ao(e){let s=Ho.get(e);if(!s){s=new Float32Array(e.steps.length);let l=0;e.steps.forEach((t,o)=>s[o]=(l+=t)/10),Ho.set(e,s)}return s}function wn(e){let s=Po.get(e);return s||Po.set(e,s=Ro(e,Ao(e))),s}function Qe(e,s){if(e===ko)return{foot:0,rise:0};let l=s.map(o=>e(o.x,-o.y)),t=Math.min(...l);return{foot:t,rise:l.reduce((o,n)=>o+n,0)/l.length-t}}function Do(e,s,l,{ground:t=()=>0,banks:o,posts:n=[],paths:a,floors:v=[]}={}){let h,m=new te.Color(s).toArray(),p=new Set(o),f=new te.Color("#a3a29d").toArray(),u=(w,E,c,g=!1)=>{for(let y of[0,1,2,0,2,3])h.start(),h.add(w[y].x,w[y].y,w[y].z),h.add(E.x,E.y,E.z),h.add(0,g?-1:20),h.add(5,0,5,20),h.add(c[0],c[1],c[2]),h.end()},r=30,d=new Map,b=(w,E,c,g)=>(d.get(`${Math.floor(E/r)},${Math.floor(g/r)}`)??[]).some(y=>{if(y.index===w)return!1;let T=y.b.x-y.a.x,M=y.b.z-y.a.z,L=Math.max(0,Math.min(1,((E-y.a.x)*T+(g-y.a.z)*M)/(T*T+M*M||1)));return Math.hypot(y.a.x+T*L-E,y.a.z+M*L-g)<y.half&&Math.abs(y.a.y+(y.b.y-y.a.y)*L-c)<1.3}),i=([w,...E],c)=>{let g=[];for(let y=0;y<E.length;y+=3)g.push(new te.Vector3(E[y]/2,E[y+2]/2,-E[y+1]/2));if(o&&w>=2)for(let y=0;y+1<g.length;y++){let[T,M]=[g[y],g[y+1]],L=w/2+(a?.[c]?.1:.9);for(let H=Math.floor((Math.min(T.x,M.x)-L)/r);H<=Math.floor((Math.max(T.x,M.x)+L)/r);H++)for(let A=Math.floor((Math.min(T.z,M.z)-L)/r);A<=Math.floor((Math.max(T.z,M.z)+L)/r);A++){let k=`${H},${A}`,R=d.get(k),P={index:c,a:T,b:M,half:L};R?R.push(P):d.set(k,[P])}}return g},x=e.map(i);return v.forEach(w=>i(w,-1)),(w=x.map((c,g)=>g),E=n.map((c,g)=>g))=>{h=Ce({position:3,normal:3,aWall:2,aBuild:4,aPaint:3});for(let c of w){let g=x[c],y=e[c][0],T=a?.[c],M=y/2+(T?0:.8);if(T==="circle"||T==="model")continue;let L=l?l[c]?new te.Color(l[c]).toArray():f:g.some(P=>P.x<-4400&&P.z<-1300&&P.z>-2700)?new te.Color("#b5452f").toArray():f,H=y<2,A=g.map((P,C)=>{let z=g[Math.min(g.length-1,C+1)].clone().sub(g[Math.max(0,C-1)]);return new te.Vector3(-z.z,0,z.x).normalize().multiplyScalar(H?1.1:M)}),k=T&&T!=="lanes"?.45:H?2.2:o?1.4:y>10?2.6:1.8,R=P=>{let C=P.clone();return C.y=p.has(c)?Math.min(P.y-.4,t(P.x,P.z)-1.5):P.y-k,C};for(let P=0;P+1<g.length;P++){let[C,z,D,O]=[g[P],g[P+1],A[P],A[P+1]],[Y,X,ce,ae]=[C.clone().sub(D),C.clone().add(D),z.clone().sub(O),z.clone().add(O)],me=new te.Vector3(0,1,0);if(T){let oe=(K,W,j)=>{let Z=(J,S,F)=>J.clone().addScaledVector(S,F/M);u([Z(C,D,K),Z(C,D,W),Z(z,O,W),Z(z,O,K)],me,typeof j=="string"?new te.Color(j).toArray():j,!0)},ie="#d2c8b7",I="#697679",Q="#f4f0db";if(T==="lanes"){oe(-M+5,M-5,m);for(let K of[-1,1]){let W=(j,Z,J)=>oe(K*(M-j),K*(M-Z),J);W(0,2.2,ie),W(2.2,2.35,Q),W(2.35,4.85,I),W(4.85,5,Q)}}else T==="shared"?(oe(-M,-.55,ie),oe(-.55,-.4,Q),oe(-.4,M,I)):oe(-M,M,T==="orange"?"#d96431":T==="walk"?ie:I)}else u([Y,X,ae,ce],me,H?L:m,!0);if(p.has(c)||u([R(Y),R(X),R(ae),R(ce)],new te.Vector3(0,-1,0),L),u([Y,ce,R(ce),R(Y)],D.clone().negate().normalize(),L),u([X,ae,R(ae),R(X)],D.clone().normalize(),L),!o||H)continue;let se=Math.max(1,Math.ceil(C.distanceTo(z)/(T?3.5:12)));for(let oe of[-1,1])for(let ie=0;ie<se;ie++){let I=(J,S,F)=>{let ue=C.clone().lerp(z,J).addScaledVector(D.clone().lerp(O,J),oe*(M+S)/M);return ue.y+=F,ue},[Q,K]=[ie/se,(ie+1)/se],W=I((Q+K)/2,0,0),j=I((Q+K)/2,1.4,0);if(W.y-t(W.x,W.z)<(T?.07:1)||b(c,W.x,W.y,W.z)||b(c,j.x,j.y,j.z))continue;let Z=D.clone().multiplyScalar(oe).normalize();if(T){let J=new te.Color(T==="lanes"?"#41766e":"#899797").toArray();for(let F of[.55,1.14])u([I(Q,0,F-.08),I(K,0,F-.08),I(K,0,F),I(Q,0,F)],Z,J);u([I(Q,0,1.14),I(K,0,1.14),I(K,-.12,1.14),I(Q,-.12,1.14)],me,J);let S=Math.min(K,Q+.1/C.distanceTo(z));u([I(Q,0,0),I(S,0,0),I(S,0,1.1),I(Q,0,1.1)],Z,J);continue}u([I(Q,-.3,0),I(K,-.3,0),I(K,-.3,.85),I(Q,-.3,.85)],Z.clone().negate(),L),u([I(Q,-.3,.85),I(K,-.3,.85),I(K,0,.85),I(Q,0,.85)],new te.Vector3(0,1,0),L),u([I(Q,0,0),I(K,0,0),I(K,0,.85),I(Q,0,.85)],Z,L)}}}for(let[c,g,y,T,M]of E.map(L=>n[L])){let L=Math.cos(T),H=Math.sin(T),A=(P,C,z,D,O)=>{let Y=[[-C,-z],[C,-z],[C,z],[-C,z]].map(([X,ce])=>new te.Vector3(c/2+L*X-H*(ce+P),0,-g/2-H*X-L*(ce+P)));Y.forEach((X,ce)=>{let ae=Y[(ce+1)%4],me=new te.Vector3(ae.z-X.z,0,X.x-ae.x).normalize().negate();u([X.clone().setY(D),ae.clone().setY(D),ae.clone().setY(O),X.clone().setY(O)],me,f)})},k=y/2-1.3,R=t(c/2,-g/2)-1.5;A(0,.7,M/2-.4,k-1.1,k);for(let P of M>9?[-M/4,M/4]:[0])A(P,.55,.55,R,k-1)}return h.done()}}var ko,Ho,Po,zo,gt=be(()=>{mt();po();ho();$e();ht();Mo();Pe();So();ko=()=>0;Ho=new WeakMap;Po=new WeakMap;zo=(e,s,l,t)=>Do(e,s,l,t)()});import*as G from"three";import*as ee from"three";ot();var or=new Set("ag ai au bb bd bm bn bs bt bw cc ck cx cy dm fj fk gb gd gg gy hk id ie im in jm je jp ke ki kn ky lc lk ls mo ms mt mu mv mw my mz na nf np nr nu nz pg pk pn sb sc sg sh sr sz tc th tk tl to tt tv tz ug vc vg vi ws za zm zw".split(" "));ot();ot();io();Ht();Oe();$e();Ze();$e();Ze();Oe();gt();import*as fe from"three";Oe();var Bo=({tiles:e,clay:s})=>e&&s?{colors:e,clay:s}:e;function Co(e,s,l,t,o,n,a,v){let h=Math.min(o,n),m=Math.max(o,n);if(l>16||t>320||t<9||h<2.3||h>15||m>32)return;let p=e&&Number(e.slice(1))||s,f=ve(p,783),u=h<8&&t<115&&f<.23,r=!u&&f<(m/h>1.45?.61:.42)&&t>o*n*.91,d=u?"slope":r?"gable":"point",b=u?.13:.135+.09*ve(p,781),i=Math.max(1,Math.round(2*Math.min(u?1.15:2.35,.14*l+.4,b*h))),x=u?Math.round((n>o?450:360)-a*180/Math.PI+p%2*180)%360:r&&m<1.4*h&&ve(p,63)<.42?1:0,w=v[Math.floor(ve(p,179)*v.length)];return{roof:d,rise:i,turn:x,color:w}}Pe();var xe={point:1,dome:2,gable:3,slope:4,mansard:5,arcade:6};function At(e,s,l){let t=e.length,o=e.map((a,v)=>{let h=e[(v+1)%t],m=h.x-a.x,p=h.y-a.y,f=1/(Math.sqrt(m*m+p*p)||1),u=m*f,r=p*f,d=s[v]?l:0;return{dx:u,dy:r,x:a.x-r*d,y:a.y+u*d}}),n=e.map((a,v)=>{let h=o[(v+t-1)%t],m=o[v],p=h.dx*m.dy-h.dy*m.dx;if(Math.abs(p)<.12)return new fe.Vector2(m.x,m.y);let f=((m.x-h.x)*m.dy-(m.y-h.y)*m.dx)/p,u=h.x+h.dx*f,r=h.y+h.dy*f,d=u-a.x,b=r-a.y;return Math.sqrt(d*d+b*b)>Math.abs(l)*4?new fe.Vector2(m.x,m.y):new fe.Vector2(u,r)});for(let a=0;a<3;a++)for(let v=0;v<t;v++){let h=(v+1)%t,m=n[v],p=n[h];(p.x-m.x)*o[v].dx+(p.y-m.y)*o[v].dy<-.05&&(m.copy(e[v]),p.copy(e[h]))}return fe.ShapeUtils.area(n)<fe.ShapeUtils.area(e)*.3?null:n}var xn=[null,q.glass,q.ribbon,q.plain,q.punched,q.lit];function En(e,s,l){let t=e.map((o,n)=>Math.floor(s/2**n)%2===0);return{free:t,deck:At(e,t,l*.45)}}function Tn(e,s,l){let[,,,t,,o,n,,a]=e,v=ct(s,ve(a,5),l?.glass),h=t>120?q.piers:v!==q.glass?v:s<80?q.punched:n?q.piers:v;return xn[o]??h}function zt(e,s,l=e.map((t,o)=>o)){let t=Array.isArray(s)?s:s.colors,o=[],n=[],a=[];return e.forEach((v,h)=>{let m=l[h],[p,f,...u]=v,r=Le(u),d=Math.abs(fe.ShapeUtils.area(r)),b=0,i=new fe.Vector2(1,0);r.forEach((T,M)=>{let L=r[(M+1)%r.length].clone().sub(T),H=L.length();H>b&&([b,i]=[H,L.divideScalar(H)])});let x=T=>{let M=r.map(L=>L.dot(T));return Math.max(...M)-Math.min(...M)},[w,E]=[x(i),x(new fe.Vector2(-i.y,i.x))],c=Math.min(w,E);if(f>20||d>1100||c>26||d<w*E*.78||ve(m,7)>.85)return o.push(v),void n.push(m);let g=Math.round(Math.min(3.4,c*.2)*2),y=!Array.isArray(s)&&Co(p,m,f,d,w,E,i.angle(),s.clay);if(y){let T=Math.min(y.rise,g);return void a.push([f+T,0,xe[y.roof],T,y.turn,0,"",y.color,1e5+m,p,...u])}a.push([f+g,0,xe.point,g,0,0,"",t[Math.floor(ve(m,8)*t.length)],1e5+m,p,...u])}),{flat:o,tiled:a,numbers:n}}var Rn=(e,s)=>{let l=!1;return s.forEach((t,o)=>{let n=s[(o+1)%s.length];t.y>e.y!=n.y>e.y&&e.x<(n.x-t.x)*(e.y-t.y)/(n.y-t.y)+t.x&&(l=!l)}),l};function Dt(e,s,l,t,o=[],n=!1){return Mn(e,s,l,t,o).finish(n)}function Mn(e,s,l,t,o=[]){let n=Ce({position:3,normal:3,aWall:2,aBuild:4,aPaint:3}),a=new Map,v=o.length?[...o,...e]:e;for(let i of v)a.set(i[8],Math.max(a.get(i[8])??0,i[0]/2));let h=new Map(v.map(i=>[i,Le(i.slice(10))])),m=new Map,p=new Map;for(let i of v)if(i[8]<Ie||!i[1]){let x=m.get(i[8]);x?x.push(...h.get(i)):m.set(i[8],[...h.get(i)])}for(let i of v)m.has(i[8])||m.set(i[8],h.get(i));for(let[i,x]of m)p.set(i,Qe(l,x));let f=new Map;for(let i of v)if(i[8]<Ie){let x={ring:h.get(i),top:i[0]/2},w=f.get(i[8]);w?w.push(x):f.set(i[8],[x])}let u=new Map([["",[-1,-1,-1]]]),r=i=>{let x=u.get(i);return x||u.set(i,x=new fe.Color(i).toArray()),x},d=0,b=i=>{for(;d<i;){let x=e[d++],[w,E,c,g,y,,T,M,L,H]=x,{foot:A,rise:k}=p.get(L),R=h.get(x),P=w/2+k,C=E?E/2+k:0,z=g/2,D=P-z,O=Tn(x,a.get(L),t),Y=s(H),[X,ce,ae,me]=[1e9,-1e9,1e9,-1e9];if(O===q.glass)for(let{x:B,y:V}of R)X=Math.min(X,B),ce=Math.max(ce,B),ae=Math.min(ae,V),me=Math.max(me,V);let se=O===q.glass&&Math.hypot(ce-X,me-ae)<2.5&&P-C<3.5,oe=c===xe.point||c===xe.gable||c===xe.slope,ie=L*7.31%97,I=[ie,Y,O,se?P+(P>5.8?1.2:.3):oe&&z<=12?Math.max(D,2):P],Q=lt(O,Y,a.get(L),ie,t?.front),K=r(T),W=M?r(M):c?K:r(""),j=([B,V,N],_,U,$,pe,ne,re=I)=>n.put(B,N+A,-V,_[0],_[1],_[2],U,$,re,pe,ne),Z=R.reduce((B,V)=>B.add(V),new fe.Vector2).divideScalar(R.length),J=(B,V,N,_=0,U=_)=>{let $=new fe.Vector3(V[0]-B[0],V[2]-B[2],B[1]-V[1]).cross(new fe.Vector3(N[0]-B[0],N[2]-B[2],B[1]-N[1]));if($.lengthSq()<1e-6)return;$.normalize();let pe=$.x*((B[0]+V[0]+N[0])/3-Z.x)-$.z*((B[1]+V[1]+N[1])/3-Z.y);(Math.abs($.y)>.02?$.y<0:pe<0)&&$.negate();let ne=$.y<.5&&z>12&&c!==xe.dome&&O!==q.plain,re=Math.hypot($.x,$.z)||1;for(let de of[B,V,N])j(de,[$.x,$.y,$.z],ne?(de[0]*-$.z-de[1]*$.x)/re/Q:U>_?U-de[2]:0,ne?de[2]:U>_?_-de[2]-1:-1,ne?K:W)},S=(B,V)=>{if(B.length<3)return;let N=B.map(V),_=Math.min(...N),U=Math.max(...N);for(let[$,pe,ne]of fe.ShapeUtils.triangulateShape(B,[]))J([B[$].x,B[$].y,N[$]],[B[pe].x,B[pe].y,N[pe]],[B[ne].x,B[ne].y,N[ne]],_,U)},F=new fe.Vector2(1,0),ue=0;R.forEach((B,V)=>{let N=R[(V+1)%R.length],_=N.x-B.x,U=N.y-B.y,$=Math.sqrt(_*_+U*U);$>ue&&(ue=$,F.set(_,U).divideScalar($))});let we=B=>{let V=R.map(N=>N.dot(B));return[Math.min(...V),Math.max(...V)]},ge=new fe.Vector2(-F.y,F.x);(c===xe.gable||c===xe.point)&&we(ge)[1]-we(ge)[0]>we(F)[1]-we(F)[0]!=(y===1&&c===xe.gable)&&([F,ge]=[ge,F]);let Ye=Math.min(.4,Math.sqrt(Math.abs(fe.ShapeUtils.area(R)))*.05),Ne=new Set,wt=B=>{if(L>=Ie||E||z<.8||z>12||D>25)return R;let V=f.get(L),N=R.map((U,$)=>{let pe=R[($+1)%R.length],ne=pe.clone().sub(U).normalize(),re=new fe.Vector2(ne.y,-ne.x),de=U.clone().add(pe).multiplyScalar(.5).addScaledVector(re,.6);return!(B&&re.dot(B)>.3)&&!V.some(he=>he.top>D-.3&&Rn(de,he.ring))}),_=N.includes(!0)?At(R,N,-Ye):null;return _?.forEach((U,$)=>{U.distanceTo(R[$])>.02&&Ne.add(U)}),_??R},_t=B=>Ne.has(B)?.06:0,tt=R,Fe=()=>D;if(c===xe.slope){let B=y*Math.PI/180,V=new fe.Vector2(Math.sin(B),Math.cos(B)),[N,_]=we(V);Fe=U=>D+z*(_-U.dot(V))/(_-N||1),S(wt(V.clone().negate()),U=>Fe(U)-_t(U))}else if(c===xe.gable){let[B,V]=we(ge),N=(B+V)/2,_=(V-B)/2||1,U=ne=>ne.dot(ge)-N;Fe=ne=>D+z*(1-Math.abs(U(ne))/_);let $=ne=>ne.flatMap((re,de)=>{let he=ne[(de+1)%ne.length],Te=U(re),Se=U(he);if(Te*Se>=-1e-6)return[re];let He=re.clone().lerp(he,Te/(Te-Se));return Ne.has(re)&&Ne.has(he)&&Ne.add(He),[re,He]});tt=$(R);let pe=$(wt());for(let ne of[1,-1])S(pe.filter(re=>U(re)*ne>-.001),re=>Fe(re)-_t(re))}else if(c===xe.point){let[B,V]=we(F),[N,_]=we(ge),U=(V-B)/2,$=(_-N)/2,pe=U>$*1.4?U-$:0,ne=Se=>{if(!pe)return[Z.x,Z.y,P];let He=F.clone().multiplyScalar((B+V)/2+Math.max(-pe,Math.min(pe,Se.dot(F)-(B+V)/2))).add(ge.clone().multiplyScalar((N+_)/2));return[He.x,He.y,P]},re=wt(),de=.06+Ye*z/(Math.min(U,$)||1),he=Se=>Ne.has(Se)?D-de:D,Te=Math.min(...re.map(he));R.forEach((Se,He)=>{let Ve=(He+1)%R.length,[ke,Ae]=[re[He],re[Ve]],We=ne(Se),_e=ne(R[Ve]);J([ke.x,ke.y,he(ke)],[Ae.x,Ae.y,he(Ae)],_e,Te,P),J([ke.x,ke.y,he(ke)],_e,We,Te,P)})}else if(c===xe.mansard){let{free:B,deck:V}=En(R,y,z);if(V)Fe=()=>D,R.forEach((N,_)=>{let U=(_+1)%R.length,$=R[U],pe=V[_],ne=V[U],re=N.distanceTo($);if(re<.01)return;let de=[($.y-N.y)/re,0,($.x-N.x)/re],he=B[_]?[de[0]*.9,.42,de[2]*.9]:de,Te=(Ve,ke,Ae)=>n.put(Ve.x,ke+A,-Ve.y,he[0],he[1],he[2],Ae/Q,B[_]?ke:-1,I,W),Se=Te(N,D,0);Te($,D,re);let He=Te(ne,P,re);n.again(Se),n.again(He),Te(pe,P,0)}),n.cover(fe.ShapeUtils.triangulateShape(V,[]),N=>n.put(V[N].x,P+A,-V[N].y,0,1,0,0,-1,I,W,R.length));else{Fe=()=>P;for(let N of fe.ShapeUtils.triangulateShape(R,[]))for(let _ of N)j([R[_].x,R[_].y,P],[0,1,0],0,-1,W,R.length)}}else if(c===xe.dome){let B=(V,N)=>{let _=N/7*(Math.PI/2),U=Z.clone().lerp(V,Math.cos(_));return[U.x,U.y,D+z*Math.sin(_)]};for(let V=0;V<7;V++)R.forEach((N,_)=>{let U=R[(_+1)%R.length];J(B(N,V),B(U,V),B(U,V+1)),J(B(N,V),B(U,V+1),B(N,V+1))})}else{let B=P-C>6&&ue>9&&O!==q.plain?P-1:P;n.cover(fe.ShapeUtils.triangulateShape(R,[]),V=>n.put(R[V].x,B+A,-R[V].y,0,1,0,0,-1,I,W,R.length))}if(c===xe.arcade)for(let B of fe.ShapeUtils.triangulateShape(R,[]))for(let V of[B[0],B[2],B[1]])j([R[V].x,R[V].y,C],[0,-1,0],0,-1,[.62,.6,.56]);let qo=oe&&L<Ie&&!E&&D>2&&(O===q.punched||O===q.ribbon||O===q.piers),xt=se?Math.floor(Math.abs(X*31+ae*17))%97:0;tt.forEach((B,V)=>{let N=tt[(V+1)%tt.length],_=B.distanceTo(N);if(_<.01)return;let U=(N.y-B.y)/_,$=(N.x-B.x)/_,pe=_>Q*1.5,ne=pe?Math.ceil(xt):xt,re=ne+(pe?Math.round(_/Q):_/Q),de=Fe(B),he=Fe(N),Te=C+A,Se=n.put(B.x,Te,-B.y,U,0,$,ne,C,I,K);n.put(N.x,Te,-N.y,U,0,$,re,C,I,K);let He=n.put(N.x,he+A,-N.y,U,0,$,re,he,I,K);n.again(Se),n.again(He),n.put(B.x,de+A,-B.y,U,0,$,ne,de,I,K),xt=re;let[Ve,ke,Ae,We]=de>he?[B,N,de,he]:[N,B,he,de],_e=(Ae-We)/_;if(!qo||Ae-We<2.6||_<2.4)return;let Ut=Re=>Ve.clone().lerp(ke,Re/_).add(new fe.Vector2(U,-$).multiplyScalar(.04)),$t=Ae-_e*1.5-1.5-We;for(let Re=We+Math.min(1.1,$t);$t>=.3&&Ae-_e*1.5>=Re+1.49;Re+=3)for(let Xe=.6;Xe+1.2<_&&Ae-_e*(Xe+.9)>=Re+1.49;Xe+=2.8){let[Et,Tt]=[Ut(Xe),Ut(Xe+.9)],Yo=[ie,Y,q.glass,Re+1.2+(Re>4.6?1.2:.3)];for(let[jt,qt,Xo]of[[Et,Re,0],[Tt,Re,1],[Tt,Re+1.2,1],[Et,Re,0],[Tt,Re+1.2,1],[Et,Re+1.2,0]])j([jt.x,jt.y,qt],[U,0,$],Xo,qt,K,void 0,Yo)}})}};return{append:b,finish(i=!1){return b(e.length),n.done(i)}}}ht();ht();import*as Sn from"three";import*as Hn from"three";Ze();Oe();import*as je from"three";function vt(e,s=[]){let l=[];for(let t=0,o=0;t<e;t++){for(;o<s.length&&s[o]<=t+o;)o++;l.push(t+o)}return l}$e();Oe();Pe();import*as Fo from"three";var Pn={plain:q.plain,windows:q.punched,glass:q.glass,stone:q.piers,bands:q.ribbon,lit:q.lit,flood:q.flood},kn=Math.cos(38*Math.PI/180),Lo=[-1,-1,-1];function Bt(e,s,l=e.map((o,n)=>n),t=!1){let o=Ce({position:3,normal:3,aWall:2,aBuild:4,aPaint:3},24);return e.forEach(({id:n,foot:a,corners:v,faces:h},m)=>{let p=new Float64Array(v.length),f=[0,0,0],u=0,r=0;for(let y=0;y<v.length;y+=3){for(let T=0;T<3;T++)f[T]+=v[y+T];p[y]=f[0]/10,p[y+1]=f[1]/10,p[y+2]=-f[2]/10,u=Math.max(u,p[y+1])}for(let y of h)r+=(y.length-2)/3;let d=a/10,b=u-d,i=new Float64Array(r*3),x=new Float64Array(r),w=new Uint32Array(v.length/3+1),E=new Uint32Array(r*3),c=0;for(let y of h)for(let T=2;T<y.length;T+=3,c++){let M=y[T]*3,L=y[T+1]*3,H=y[T+2]*3,A=p[L]-p[M],k=p[L+1]-p[M+1],R=p[L+2]-p[M+2],P=p[H]-p[M],C=p[H+1]-p[M+1],z=p[H+2]-p[M+2],D=k*z-R*C,O=R*P-A*z,Y=A*C-k*P;i[c*3]=D,i[c*3+1]=O,i[c*3+2]=Y,x[c]=Math.sqrt(D*D+O*O+Y*Y),w[M/3+1]++,w[L/3+1]++,w[H/3+1]++}for(let y=1;y<w.length;y++)w[y]+=w[y-1];let g=w.slice();c=0;for(let y of h)for(let T=2;T<y.length;T++)E[g[y[T]]++]=Math.floor(c++/3);c=0;for(let y of h){let[T,M]=y,L=T?new Fo.Color(T).toArray():Lo,H=Pn[M],A=[11+l[m]%89,s(n??0),H,b];for(let k=2;k<y.length;k+=3,c++){let R=1/(x[c]||1),P=i[c*3]*R,C=i[c*3+1]*R,z=i[c*3+2]*R,D=C>.95&&H<q.plain?Lo:L,O=Math.max(.2,Math.hypot(P,z));for(let Y=0;Y<3;Y++){let X=y[k+Y],ce=p[X*3],ae=p[X*3+1],me=p[X*3+2],se=0,oe=0,ie=0;for(let Q=w[X];Q<w[X+1];Q++){let K=E[Q],W=i[K*3],j=i[K*3+1],Z=i[K*3+2];W*P+j*C+Z*z>kn*x[K]&&(se+=W,oe+=j,ie+=Z)}let I=1/(Math.sqrt(se*se+oe*oe+ie*ie)||1);C>.25?o.put(ce,ae,me,se*I,oe*I,ie*I,0,-1,A,D):o.put(ce,ae,me,se*I,oe*I,ie*I,(ce*z-me*P)/O/(Be[H]??3),Math.max(0,ae-d),A,D)}}}}),o.done(t)}$e();Oe();Pe();import*as ye from"three";function Ct(e,s,l){let t=Ce({position:3,normal:3,aWall:2,aBuild:4,aPaint:3}),o=(n,a,v,h,m,p)=>{t.start(),t.add(n.x,n.y,n.z),t.add(a.x,a.y,a.z),t.add(v,h),t.add(m[0],m[1],m[2],m[3]),t.add(p[0],p[1],p[2]),t.end()};e.forEach(({color:n,levels:a},v)=>{let h=new ye.Color(n).toArray(),m=a.at(-1)[0]/2,p=[11+v,0,q.glass,m],f=l(a[0][1]/2,-a[0][2]/2),u=(a[0].length-1)/2,r=(c,g)=>{let y=a[c],T=g%u*2;return new ye.Vector3(y[T+1]/2,y[0]/2+f,-y[T+2]/2)},d=a[0].slice(1).reduce((c,g,y)=>y%2?c.setZ(c.z-g/2/u):c.setX(c.x+g/2/u),new ye.Vector3),b=[0];for(let c=0;c<u;c++)b.push(b[c]+r(0,c).distanceTo(r(0,c+1))/Be[q.glass]);let i=(c,g)=>{let y=r(c,g+1).sub(r(c,g+u-1)),T=new ye.Vector3(-y.z,0,y.x).normalize();return T.dot(r(c,g).sub(d).setY(0))<0?T.negate():T};for(let c=0;c+1<a.length;c++)for(let g=0;g<u;g++)for(let[y,T]of[[c,g],[c,g+1],[c+1,g+1],[c,g],[c+1,g+1],[c+1,g]])o(r(y,T),i(y,T),b[T],a[y][0]/2,p,h);let x=a.length-1,w=Array.from({length:u},(c,g)=>r(x,g)),E=new ye.Vector3(0,1,0);for(let c of ye.ShapeUtils.triangulateShape(w.map(g=>new ye.Vector2(g.x,g.z)),[]))for(let g of c)o(w[g],E,0,-1,p,h)});for(let[n,a,v,h,m,p,f,u]of s){let r=new ye.Vector3(v/2,m/2,-h/2),d=new ye.Vector3(p/2,u/2,-f/2),b=d.clone().sub(r).normalize(),i=new ye.Vector3().crossVectors(b,Math.abs(b.y)>.9?new ye.Vector3(1,0,0):new ye.Vector3(0,1,0)).normalize(),x=new ye.Vector3().crossVectors(i,b),w=(g,y)=>g.clone().addScaledVector(i,y===0||y===3?-a:a).addScaledVector(x,y<2?-a:a),E=new ye.Color(n).toArray(),c=[5,0,q.plain,20];for(let g=0;g<4;g++){let y=(g+1)%4,T=w(r,g).add(w(r,y)).multiplyScalar(.5).sub(r).normalize();for(let M of[w(r,g),w(d,g),w(d,y),w(r,g),w(d,y),w(r,y)])o(M,T,0,20,c,E)}}return t.done()}Pe();import*as Ge from"three";var ls=`
  ${De}
  uniform float uTime; uniform float uStorm;
  varying vec3 vFall; varying float vDist; varying vec3 vPos;
  float dot2(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
  float soft(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(dot2(i), dot2(i + vec2(1.0, 0.0)), f.x), mix(dot2(i + vec2(0.0, 1.0)), dot2(i + vec2(1.0, 1.0)), f.x), f.y); }
  void main() {
    float down = vFall.y / vFall.z, across = vFall.x;
    // Water speeds up as it drops, so the streaks stretch toward the foot.
    float run = vFall.y / (14.0 + 16.0 * down) - uTime * 0.9;
    float strands = soft(vec2(across * 5.0 + 9.0, run)) * 0.6 + soft(vec2(across * 13.0, run * 2.3)) * 0.4;
    float body = 1.0 - smoothstep(0.35, 1.0, abs(across) + (strands - 0.5) * 0.7);
    float a = body * (0.8 + 0.2 * strands) * smoothstep(0.0, 0.02, down) * (1.0 - 0.45 * smoothstep(0.7, 1.0, down));
    vec3 c = mix(vec3(0.88, 0.92, 0.94), vec3(1.0), strands) * mix(uGround, vec3(1.0), 0.15) * (1.0 - 0.12 * uStorm);
    gl_FragColor = vec4(haze(c, vDist, vPos), a);
  }
`;var cs=`
  ${De}
  varying float vLife; varying float vDist; varying vec3 vPos;
  void main() {
    float d = length(gl_PointCoord - 0.5) * 2.0;
    // Up close a puff would cover the whole screen.
    gl_FragColor = vec4(haze(vec3(0.93, 0.95, 0.96) * uGround, vDist, vPos), pow(max(0.0, 1.0 - d), 1.6) * vLife * 0.22 * smoothstep(15.0, 80.0, vDist));
  }
`;Pe();import*as qe from"three";gt();var Oo=(e,s,l)=>{let t=!1;for(let o=0,n=e.length-2;o<e.length;n=o,o+=2)e[o+1]>l!=e[n+1]>l&&s<(e[n]-e[o])*(l-e[o+1])/(e[n+1]-e[o+1])+e[o]&&(t=!t);return t},Io=e=>{let s=[1/0,1/0,-1/0,-1/0];for(let l=0;l<e.length;l+=2)s[0]=Math.min(s[0],e[l]),s[1]=Math.min(s[1],e[l+1]),s[2]=Math.max(s[2],e[l]),s[3]=Math.max(s[3],e[l+1]);return s};function Lt(e=[],s=[]){let l=s.map(t=>[t,Io(t)]);return e.filter(t=>{let o=Io(t);return l.some(([n,a])=>{let v=Math.max(o[0],a[0]),h=Math.max(o[1],a[1]),m=Math.min(o[2],a[2])-v,p=Math.min(o[3],a[3])-h;if(m<=0||p<=0)return!1;for(let f=0;f<12;f++)for(let u=0;u<12;u++){let r=v+(f+.5)/12*m,d=h+(u+.5)/12*p;if(Oo(t,r,d)&&Oo(n,r,d))return!0}return!1})})}Pe();var An=[0,1,0],zn=([e])=>e>15,Dn=e=>{let s=e.reduce((l,t)=>l.add(t),new ee.Vector2).divideScalar(e.length);return e.map(l=>l.clone().lerp(s,.4))},Bn=(e,s,l)=>{let t=!1;for(let o=0;o<e.length;o++){let n=e[o],a=e[(o+1)%e.length];n.y>l!=a.y>l&&s<(a.x-n.x)*(l-n.y)/(a.y-n.y)+n.x&&(t=!t)}return t},Cn=1600;function Go(e,s,l,t,o=vt(e.buildings.length,e.gone),n=!1,a=!1){let v=0,h=Ce({position:3,normal:3,aWall:2,aBuild:4}),m=(u,r,d,b,i,x,w,E)=>h.put(u,r+v,d,b[0],b[1],b[2],i,x,w,void 0,E),p=(u,r,d,b,i,x,w,E,c,g,y,T,M)=>{i+=v,x+=v;let L=h.put(u,i,r,w,0,E,c,y,M);h.put(d,i,b,w,0,E,g,y,M);let H=h.put(d,x,b,w,0,E,g,T,M);h.again(L),h.again(H),h.put(u,x,r,w,0,E,c,T,M)},f=(u,r,d,b,i,x,w,E)=>{let c=(y,T)=>[u+(d.x*y*b-d.y*T*i)/2,r+(d.y*y*b+d.x*T*i)/2],g=[c(-1,-1),c(1,-1),c(1,1),c(-1,1)];g.forEach((y,T)=>{let M=g[(T+1)%4],L=Math.hypot(M[0]-y[0],M[1]-y[1]);p(y[0],-y[1],M[0],-M[1],x,x+w,(M[1]-y[1])/L,(M[0]-y[0])/L,0,L,0,w,E)});for(let y of[0,1,2,0,2,3])m(g[y][0],x+w,-g[y][1],[0,1,0],0,-1,E)};e.buildings.forEach(([u,r,...d],b)=>{let i=o[b],x=Le(d),w=Qe(s,x),E=r/2+w.rise;v=w.foot;let c=l(u),g=i*7.31%97,y=ct(r/2,ve(i,1),t?.glass),T=[g,c,y,E],M=lt(y,c,r/2,g,t?.front),L=0;x.forEach((W,j)=>{let Z=x[(j+1)%x.length],J=W.distanceTo(Z),S=J>M*1.5,F=S?Math.ceil(L):L,ue=F+(S?Math.round(J/M):J/M);p(W.x,-W.y,Z.x,-Z.y,0,E,(Z.y-W.y)/J,(Z.x-W.x)/J,F,ue,0,E,T),L=ue});let H=E>7?E-1:E;h.cover(ee.ShapeUtils.triangulateShape(x,[]),W=>m(x[W].x,H,-x[W].y,An,0,-1,T,x.length));let A=Math.abs(ee.ShapeUtils.area(x));if(E<=7||A<260||i>=(e.joinedFrom??1/0))return;let k=new ee.Vector2(1,0),R=0,P=1/0,C=1/0,z=-1/0,D=-1/0,O=0,Y=0;for(let W=0;W<x.length;W++){let j=x[W],Z=x[(W+1)%x.length],J=Z.x-j.x,S=Z.y-j.y,F=Math.sqrt(J*J+S*S);F>R&&(R=F,k.set(J,S).normalize()),P=Math.min(P,j.x),z=Math.max(z,j.x),C=Math.min(C,j.y),D=Math.max(D,j.y),O+=j.x,Y+=j.y}let X=z-P,ce=D-C,ae=(W,j,Z,J)=>[[-1,-1],[1,-1],[1,1],[-1,1],[0,0],[0,1],[0,-1],[1,0],[-1,0]].every(([S,F])=>Bn(x,W+(k.x*S*Z-k.y*F*J)/2,j+(k.y*S*Z+k.x*F*J)/2)),me=[g,c,q.plant,E],se=Math.sqrt(A),oe=O/x.length,ie=Y/x.length,I=[Math.min(34,se*(.34+.2*ve(i,2))),Math.min(20,se*(.2+.14*ve(i,3)))],Q=ae(oe,ie,I[0]+3,I[1]+3);if(Q&&f(oe,ie,k,I[0],I[1],H,E>60?5.5:3.6,me),!n&&Math.hypot(oe,ie)>Cn)return;let K=Math.min(9,Math.round(A/260));for(let W=0;W<K;W++){let j=P+X*ve(i,10+W),Z=C+ce*ve(i,30+W),J=2.4+3*ve(i,50+W),S=2+1.6*ve(i,70+W);ae(j,Z,J+2.4,S+2.4)&&!(Q&&Math.hypot(j-oe,Z-ie)<(I[0]+J)/2+1)&&f(j,Z,k,J,S,H,1.3+ve(i,90+W),me)}});for(let[u,...r]of e.stadiums.filter(zn)){let d=Le(r),b=Qe(s,d),i=u+b.rise;v=b.foot;let x=Dn(d);d.forEach((w,E)=>{let c=(E+1)%d.length,g=d[c],y=w.distanceTo(g);if(y<.01)return;let T=[(g.y-w.y)/y,0,(g.x-w.x)/y],M=[-T[0]*.4,.9,-T[2]*.4];for(let[L,H,A]of[[w,0,0],[g,0,y],[g,i,y],[w,0,0],[g,i,y],[w,i,0]])m(L.x,H,-L.y,T,A/Be[q.piers],H,[11,0,q.piers,i]);for(let[L,H]of[[w,i],[g,i],[x[c],2+b.rise],[w,i],[x[c],2+b.rise],[x[E],2+b.rise]])m(L.x,H,-L.y,M,0,-1,[11,0,q.piers,i])})}return h.done(a)}function Vo(e){let s=[];for(let l of e)Ln(l,s);return new ee.BufferGeometry().setAttribute("position",new ee.Float32BufferAttribute(s,3))}var Ln=(e,s)=>{for(let l of ee.ShapeUtils.triangulateShape(e,[]))for(let t of l)s.push(e[t].x,0,-e[t].y)};function No(e,s=!1){let l=0;for(let n of e)l+=Math.max(0,n.length-3>>1);let t=new Float32Array(l*18),o=0;for(let n of e){let a=s?n[0]+(n[0]>=9?7:5):n[0];for(let v=1;v+3<n.length;v+=2){let h=n[v]/2,m=n[v+1]/2,p=n[v+2]/2,f=n[v+3]/2,u=p-h,r=f-m,d=u*u+r*r;if(d<.01)continue;let b=1/Math.sqrt(d),i=u*b,x=r*b,w=i*(a*.3),E=x*(a*.3),c=-x*(a/2),g=i*(a/2),y=h-w,T=m-E,M=p+w,L=f+E;t[o]=t[o+9]=y-c,t[o+2]=t[o+11]=-(T-g),t[o+3]=M-c,t[o+5]=-(L-g),t[o+6]=t[o+12]=M+c,t[o+8]=t[o+14]=-(L+g),t[o+15]=y+c,t[o+17]=-(T+g),o+=18}}return new ee.BufferGeometry().setAttribute("position",new ee.BufferAttribute(t.subarray(0,o),3))}Ze();Oe();gt();var Ft=(e,s)=>e?.low??s.elevation??0;Pe();var Fn={bay:2.8,inset:.29,sill:.23,frame:.32,brick:1.35},On={bay:3.2,inset:.26,sill:.18,frame:.16,brick:1.9,balconies:!0},Ot={bay:3.7,inset:.2,sill:.33,frame:-.24,brick:1.95},Wo={stjohns:{walls:["#dcdad1","#8f5546","#b3b5b1","#c9c0ab","#7f8a92","#a99f8e"],roofs:["#6c6d70","#85837f","#57595d"],ground:"#9b998f",road:"#626367",green:"#647f47",tiles:["#47484c","#54514f","#5b4640","#454f58"],wild:"#646f4c",glass:.3,conifers:!0},city:{walls:["#b9b2a4","#a4694f","#cdc3b1","#97989a","#d6cdbd","#8f7a68"],roofs:["#a6a5a2","#8a8987","#c9c6c0"],ground:"#a19e96",road:"#66666a",green:"#647b4c"},vancouver:{walls:["#9aaeb5","#d8d2c7","#94afab","#b8c6c7","#b4866f","#d3dad7"],roofs:["#97a3a6","#828e94","#b9c1bf"],ground:"#a29f96",road:"#62676e",green:"#537a50",tiles:["#696e73","#586165","#875d51"]},newengland:{walls:["#e9e5dc","#a2553f","#f0ede6","#8e5344","#d5cbb8","#b7b9b5"],roofs:["#6b6d70","#84807a","#54585c"],ground:"#98a07f",road:"#67676b",green:"#66804b",wild:"#6c7d58",tiles:["#5d6166","#6f6a65","#4f5459","#7a5a4c"]},stockholm:{walls:["#dcb878","#d9a869","#e3cfa6","#cf9c7c","#ded6c6","#a8604a","#c9b79a"],roofs:["#55575a","#6c6d6e","#86857f"],ground:"#a09c93",road:"#636468",green:"#5f7b46",tiles:["#46484b","#55565a","#9a5743","#84503f"],wild:"#5d6f4c",glass:.4},london:{front:Fn,walls:["#a58d62","#8f5a46","#cfcabd","#b39a6c","#e2dccd","#9a958a"],roofs:["#7d7f80","#94928d","#62676b"],ground:"#a09c93",road:"#5f6064",green:"#5f7d47",tiles:["#565c62","#666a6d","#7a5546","#4d5358"],glass:.6},northern:{walls:["#8d4f3e","#a05f49","#7c493c","#b9a183","#b0705a","#cabda6","#94908a"],roofs:["#84868a","#96948f","#6b7075"],ground:"#9c998f",road:"#5f6064",green:"#5c7c45",tiles:["#53595f","#60656a","#4a5056","#6f5148"],wild:"#697a50",glass:.6},tokyo:{front:Ot,walls:["#dcd3c3","#b8b2a7","#c6a98a","#e6e1d6","#9c7a64","#cdbb9e"],roofs:["#b0aea6","#8d938e","#c9c5ba"],ground:"#a5a197",road:"#5f6165",green:"#5c7a47",tiles:["#565b61","#636a72","#4e5a68","#6e6a66"],glass:.5},bordeaux:{front:On,walls:["#d9c8a4","#cdb98f","#e2d5b8","#c4b08a","#bcae93","#ddd0b4","#e4dccb"],roofs:["#a8a49b","#8f8e8a","#bdb8ad"],ground:"#aca28f",road:"#676768",green:"#607b46",tiles:["#b27d5f","#a5694d","#bd8d6e","#97644c"],glass:.2,photo:.4},rio:{walls:["#e6e1d6","#d8cdb9","#c9c3b7","#efece4","#c9ae93","#b9b6ae"],roofs:["#b5b0a6","#9a968f","#c4beb2"],ground:"#aea798",road:"#626367",green:"#4d6b3a",tiles:["#a8674a","#b0755a","#94604a","#a98068"],wild:"#5c6b4f",glass:.35},"hong-kong":{front:Ot,walls:["#d9d2c5","#c9b9a6","#bfc4c3","#e2ddd2","#c4a898","#a9b3b6"],roofs:["#a3a29c","#8b8d8a","#bbb8af"],ground:"#a09d95",road:"#5e6064",green:"#4c6e40",wild:"#4c6b41",glass:.45},portugal:{walls:["#efece4","#e8e2d5","#f0eeea","#e3d6bd","#dcd4c4","#e6d3c3"],roofs:["#b9aa9a","#a39a8f","#c9c0b3"],ground:"#aea594",road:"#66666a",green:"#66784a",tiles:["#b0694c","#a65f45","#b97656","#9a5a44"],wild:"#737a55",glass:.25,rock:"#a08f76"},singapore:{front:Ot,walls:["#e4dfd3","#cfd3d2","#d9c9ae","#ece8de","#c4b5a3","#a9b6bb"],roofs:["#b3b0a8","#94979a","#cbc7bd"],ground:"#a6a297",road:"#606266",green:"#4f7a3f",tiles:["#a5634a","#b0705a","#8f5a47","#96705c"],glass:.5},"chiang-mai":{walls:["#e6dfd0","#d8ccb6","#efeae0","#c9b295","#b98c6a","#cfcac0","#a98a6c"],roofs:["#b3aea4","#97938c","#c6c0b4"],ground:"#a8a08e",road:"#656567",green:"#567c40",tiles:["#a65b3f","#8a5342","#b56f4b","#7d6a5e","#8c8a86"],wild:"#4f7040",glass:.15,clear:3e4},pattaya:{walls:["#ebe8e0","#ded9cd","#e6dcc6","#f0eeea","#cbc6bc","#b1bcc0","#dcc7ae"],roofs:["#b4b0a7","#97958f","#c9c4b9"],ground:"#a3a187",road:"#646567",green:"#557f43",tiles:["#b5663f","#a2553d","#7f7f7e","#bd7950","#94604c"],wild:"#5d7a48",glass:.35},ayutthaya:{walls:["#e4ddcf","#d6c9b2","#e9e5da","#c9b79c","#b89a7c","#cbc8bf"],roofs:["#b0aca3","#97938c","#c4beb2"],ground:"#aba189",road:"#646567",green:"#5a8044",tiles:["#a85c40","#8f5644","#b8754f","#7d7e7f","#6f8291"],wild:"#5f7a44",glass:.25},bangkok:{walls:["#ded8cb","#cfc8ba","#d9c8ae","#e8e4da","#bdb9b0","#a8b4b9","#d2bba2"],roofs:["#aaa69d","#8f8d88","#c3bdb1"],ground:"#a5a095",road:"#626365",green:"#4f7a40",tiles:["#a75f43","#8b5344","#77787a","#b3714f","#96705c"],glass:.4},honolulu:{walls:["#e8e3d8","#d9cdb8","#efece4","#cdc6ba","#dcc3ac","#b7c2c3"],roofs:["#b9b5ac","#9b9b98","#cfcac0"],ground:"#a8a190",road:"#636467",green:"#587a40",tiles:["#7d7f7c","#6d7a6c","#8a7263","#a08f80","#94604c"],wild:"#54703f",glass:.35,photo:.45,clear:3e4},warsaw:{walls:["#d8cfbd","#c9c5bc","#dcc9a4","#b9b8b3","#cdb596","#e2ddd1"],roofs:["#9d9c98","#86878a","#b8b6b0"],ground:"#9d9b90",road:"#626468",green:"#5f7b45",tiles:["#9a5a45","#a9684e","#84503f","#77706b"],glass:.45},gdansk:{walls:["#b0705a","#d9ceb8","#cfae7c","#c9c5bc","#c99a86","#b4bda9","#e2dccf"],roofs:["#9d9c98","#86878a","#b8b6b0"],ground:"#9d9a8f",road:"#626468",green:"#5c7b46",tiles:["#b5583b","#a94d33","#bf6542","#9c4a34","#84695e"],glass:.4},prague:{walls:["#e0d2b4","#d8c193","#e6dcc8","#d3b99a","#cfc8b8","#dfc9b0"],roofs:["#9b9a96","#83858a","#b5b2ab"],ground:"#a09a8f",road:"#67676a",green:"#5f7a46",tiles:["#a65f45","#94553f","#b56b4e","#7d4a3a"],glass:.35,photo:.45},washington:{walls:["#8e5344","#a56c57","#cdc3b1","#b6aca0","#a5a29c","#7b8d98"],roofs:["#bbb9b4","#908e8b","#d3d1cc"],ground:"#a5a198",road:"#66666a",green:"#637a48"},"san-francisco":{walls:["#e4dccf","#d6c6ad","#c7cdcc","#d3b7a1","#b5a491","#ece6dc"],roofs:["#aaa59d","#8d8984","#cbc6be"],ground:"#a19d96",road:"#67676b",green:"#647b4c"},dubai:{walls:["#d9ceb9","#ccbba0","#9fb2be","#e0d8c9","#8ea5b5","#bfb19a"],roofs:["#c4bdb0","#afa89c","#d2ccc0"],ground:"#c2b49a",road:"#5f6166",green:"#5c7d46",tiles:["#b58766","#a67456","#c09a7a"],glass:1.65},turku:{walls:["#d8d0bf","#c9b98d","#bdb8ae","#e4e0d6","#97604e","#b9a994"],roofs:["#878683","#95938f","#a9a29a","#787873"],ground:"#a09e95",road:"#646569",green:"#627a48",tiles:["#888979","#686d5d","#555d51","#7d5a4c","#9c9889"],wild:"#5d6e4c",glass:.4},fiordland:{walls:["#7d6a57","#8d8f8a","#a39a88","#6a6f6b","#5f6f62","#b0a995"],roofs:["#5d6664","#747a79","#4f5f55"],ground:"#8d8f80",road:"#6d6e6c",green:"#4c6640",tiles:["#54625a","#666b6b","#5a5650"],wild:"#4a6040",country:!0},park:{walls:["#8a6b50","#7a5f49","#a08a70","#93765a","#b3a48e","#6d5a48"],roofs:["#6b6d70","#5c6b58","#7a6a5a"],ground:"#a39f92",road:"#77756f",green:"#6d7f4d",tiles:["#5c6b58","#6b5d50","#565b5e"],wild:"#6d7857",conifers:!0,country:!0}},_o=({look:e,style:s})=>e??Wo[s]??Wo.city;Pt();var In="https://opencities.dev/places";async function Gt(e,{base:s=In,at:l,radius:t}){let o=async(E,c)=>{let g=await fetch(E);if(g.ok)return g.json();if(c!==void 0&&g.status===404)return c;throw new Error(`${e} could not be loaded (${g.status}).`)};if(!/^[a-z0-9-]+\/[a-z0-9-]+$/.test(e))throw new Error(`"${e}" is not a place. Use an id such as "us/chicago".`);if(t!==void 0&&!(t>0))throw new Error("radius must be more than 0 meters.");let n=`${s}/${e}`,a=await o(`${n}/place.json`),v=a.files??n,[h,m,p,f]=await Promise.all([o(`${v}/scene.json`),o(`${n}/edits.json`,{buildings:{},businesses:[]}),o(`${n}/facts.json`,{}),fetch(`${v}/trees.bin`).then(E=>E.ok?E.arrayBuffer():new ArrayBuffer(0))]),[u,r]=a.center,d=111320*Math.cos(u*Math.PI/180),b=l??[u,r],i=[(b[1]-r)*d,(b[0]-u)*111320],x=t??a.reach;if(Math.max(Math.abs(i[0]),Math.abs(i[1]))-x>=a.reach)throw new Error(`That spot is outside the map of ${a.name}.`);let w=[i[0]-x,i[1]-x,i[0]+x,i[1]+x].map(E=>E*2);return{place:a,scene:h,edits:m,facts:p,trees:new Int16Array(f),zero:i,reach:x,box:w,middle:b,credit:Gn(a),toMeters:([E,c])=>[(c-r)*d-i[0],(E-u)*111320-i[1]],toLatLon:([E,c])=>[u+(c+i[1])/111320,r+(E+i[0])/d]}}var It=e=>e.replace(/[&<>"']/g,s=>`&#${s.charCodeAt(0)};`);function Gn({sources:e}){let s=new Set,l=e.filter(n=>!/public domain/i.test(n.license)&&!s.has(n.name)&&s.add(n.name)),t=(n,a)=>/^https?:\/\//i.test(a)?`<a href="${It(a)}" target="_blank" rel="noopener">${It(n)}</a>`:It(n),o="https://opendatacommons.org/licenses/odbl/1-0/";return{text:`Map: OpenCities (opencities.dev), ${l.map(n=>`\xA9 ${n.name}`).join(", ")}, data under the ODbL (${o})`,html:`Map: ${[t("OpenCities","https://opencities.dev"),...l.map(n=>t(`\xA9 ${n.name}`,n.url))].join(", ")}, data under the ${t("ODbL",o)}`}}function Ee(e,[s,l,t,o],n=2){let a=0,v=0,h=0;for(let m=0;m+1<e.length;m+=n,h++)a+=e[m],v+=e[m+1];return h>0&&a/h>=s&&a/h<=t&&v/h>=l&&v/h<=o}function Vn(e,[s,l,t,o]){let n=e;for(let[a,v,h]of[[0,s,1],[0,t,-1],[1,l,1],[1,o,-1]]){let m=n,p=[];for(let f=0;f<m.length;f+=2){let u=(f+2)%m.length,r=(m[f+a]-v)*h,d=(m[u+a]-v)*h;if(r>=0&&p.push(m[f],m[f+1]),r>=0!=d>=0){let b=r/(r-d);p.push(m[f]+(m[u]-m[f])*b,m[f+1]+(m[u+1]-m[f+1])*b)}}if(n=p,n.length<6)return null}return n}var Vt=(e,s)=>(e??[]).flatMap(l=>{let t=Vn(l,s);return t?[t]:[]});function Nt(e,[s,l,t,o],n){let a=[],v=[],h=()=>{v.length>n&&a.push(v),v=[]};for(let m=0;m+n<e.length;m+=n){let p=0,f=1;for(let[r,d,b]of[[0,s,t],[1,l,o]]){let i=e[m+r],x=e[m+n+r]-i;if(!x){(i<d||i>b)&&(f=-1);continue}let[w,E]=[(d-i)/x,(b-i)/x];p=Math.max(p,Math.min(w,E)),f=Math.min(f,Math.max(w,E))}if(p>=f){h();continue}let u=r=>Array.from({length:n},(d,b)=>e[m+b]+(e[m+n+b]-e[m+b])*r);p>0&&h(),v.length||v.push(...u(p)),v.push(...u(f)),f<1&&h()}return h(),a}function yt(e){let s=[],l=[0,0,0];for(let t=0;t<e.length;t+=3){for(let o of[0,1,2])l[o]+=e[t+o];s.push(l[0]/10,l[2]/10,l[1]/10)}return s}function Wt(e,s){let l=[];for(let t=0;t+2<e.length;t+=3)e[t]>=s[0]&&e[t]<=s[2]&&e[t+1]>=s[1]&&e[t+1]<=s[3]&&l.push({x:e[t]/2,y:e[t+1]/2,height:e[t+2]%1e3/10,shape:Math.floor(e[t+2]/1e3)});return l}var Nn=["flat","pointed","dome","gable","slope","mansard","flat"];function Uo({scene:e,edits:s,facts:l,box:t,zero:o,toLatLon:n,toMeters:a}){let v=[],h=r=>{let d=[];for(let b=0;b+1<r.length;b+=2)d.push([r[b]/2-o[0],r[b+1]/2-o[1]]);return d},m=(r,d,b,i)=>{let[x,w]=[0,1].map(g=>{let y=1/0,T=-1/0;for(let M of b)y=Math.min(y,M[g]),T=Math.max(T,M[g]);return(y+T)/2}),E=r?s.buildings[r]?.name??l[r]?.name:void 0,c=r?l[r]?.use:void 0;v.push({id:r||null,...E&&{name:E},...c&&{use:c},height:d,at:n([x,w]),center:[x,w],...i})},p=Object.values(s.buildings).filter(r=>r.sections?.length),f=new Set(p.map(r=>r.id));for(let[r,d,...b]of e.buildings)if(!f.has(r)&&Ee(b,t)){let i=h(b);m(r,d/2,i,{blocks:[{bottom:0,top:d/2,outline:i,roof:"flat",roofHeight:0}]})}let u=new Map;for(let r of e.parts??[])if(!f.has(r[9])){let d=u.get(r[8]);d?d.push(r):u.set(r[8],[r])}for(let r of u.values()){if(!Ee(r.flatMap(b=>b.slice(10)),t))continue;let d=r.map(b=>({bottom:b[1]/2,top:b[0]/2,outline:h(b.slice(10)),roof:Nn[b[2]]??"flat",roofHeight:b[3]/2,...b[6]&&{color:b[6]},...b[7]&&{roofColor:b[7]}}));m(r[0][9],Math.max(...d.map(b=>b.top)),d.flatMap(b=>b.outline),{blocks:d})}for(let r of p){let d=r.sections.map(b=>({bottom:b.base??0,top:b.top,outline:b.outline.map(a),roof:b.roof??"flat",roofHeight:b.roofHeight??0,...b.wall&&{color:b.wall},...b.roofColor&&{roofColor:b.roofColor}}));Ee(d.flatMap(b=>b.outline.flatMap(([i,x])=>[(i+o[0])*2,(x+o[1])*2])),t)&&m(r.id,Math.max(...d.map(b=>b.top)),d.flatMap(b=>b.outline),{blocks:d})}for(let r of e.models??[]){if(r.id&&f.has(r.id))continue;let d=yt(r.corners);if(!Ee(d.map(w=>w*2),t,3))continue;let b=[],i=-1/0;for(let w=0;w<d.length;w+=3)d[w]-=o[0],d[w+1]-=o[1],b.push([d[w],d[w+1]]),i=Math.max(i,d[w+2]);let x=[];for(let w of r.faces)for(let E=2;E<w.length;E++)x.push(w[E]);m(r.id??0,Math.round((i-r.foot/10)*10)/10,b,{blocks:[],mesh:{positions:d,indices:x}})}for(let{color:r,levels:d}of e.tapers??[]){let[,...b]=d[0],i=d.at(-1)[0]/2,x=h(b);Ee(b,t)&&m(0,i,x,{blocks:[{bottom:0,top:i,outline:x,roof:"flat",roofHeight:0,color:r}]})}return v}var Je=.06,Wn=320,_n=3.3,Oi=async(e,{windows:s=!0,trees:l=!0,...t}={})=>{let o=await Gt(e,t),{place:n,box:a,zero:v,reach:h,middle:m}=o,p=_o(n),f=co(o.scene,o.edits,n.center),u=new G.Group,r={};u.name=`OpenCities ${n.id}`;let d=(S,F,ue,we=!1)=>{if(!F.getAttribute("position")?.count){F.dispose(),ue.dispose();return}F.translate(-v[0],0,v[1]);let ge=new G.Mesh(F,ue);ge.name=S,ge.castShadow=we,ge.receiveShadow=!0,r[S]=ge,u.add(ge)},b=!f.inland&&f.land.length>0,i=f.hills?Un({...f.hills,pits:void 0},a,b?f.land:null):null,x=i?.at??(()=>0),w=0,E=(S,F=1)=>{let ue=w++;return new G.MeshStandardMaterial({color:S,roughness:F,polygonOffset:ue>0,polygonOffsetFactor:-ue,polygonOffsetUnits:-4*ue})},[c,g,y,T]=[a[0]/2,-a[3]/2,a[2]/2,-a[1]/2],M=()=>new G.PlaneGeometry(y-c,T-g).rotateX(-Math.PI/2).translate((c+y)/2,0,(g+T)/2),L=E(b?ze.water:p.ground,b?.35:1);if(i?.dry){let S=L.color.clone(),F=new G.Color(p.ground),ue=new Float32Array(i.dry.length*3);i.dry.forEach((we,ge)=>(we?F:S).toArray(ue,ge*3)),i.geometry.setAttribute("color",new G.BufferAttribute(ue,3)),L.color.set("#ffffff"),L.vertexColors=!0}d("ground",i?.geometry??M(),L);let H=0,A=(S,F,ue,we=1)=>{H+=Je,d(S,i?i.drape(F,H):$o(F,H),E(ue,we))},k=S=>Vo(Vt(S,a).map(Le));b&&A("land",k(f.land),p.ground),A("parks",k(f.green),p.green);let R=[f.sand,Lt(f.sand,f.islands)].map(k),P=[H+Je,H+Je*4];H+=Je,A("water",k(f.water),ze.water,.35),A("islands",k(f.islands),p.green),d("sand",qn(R.map((S,F)=>i?i.drape(S,P[F]):$o(S,P[F]))),E(ze.sand)),H+=Je,A("piers",k(f.piers),p.ground),A("roads",No(f.roads.flatMap(([S,...F])=>Nt(F,a,2).map(ue=>[S,...ue]))),p.road);let C=(f.decks??[]).flatMap((S,F)=>Ee(f.decks[F].slice(1),a,3)?[F]:[]),z=new Map(C.map((S,F)=>[S,F]));C.length&&d("bridges",jo(zo(C.map(S=>f.decks[S]),p.road,(f.deckColors??f.decks.map(()=>"")).length?C.map(S=>f.deckColors?.[S]??""):void 0,{ground:x,banks:f.banks?.flatMap(S=>z.get(S)??[]),posts:f.posts?.filter(S=>Ee(S.slice(0,2),a)),paths:f.deckPaths&&Object.fromEntries(C.flatMap((S,F)=>f.deckPaths[S]?[[F,f.deckPaths[S]]]:[]))}),p,!0),new G.MeshStandardMaterial({vertexColors:!0,roughness:.95}),!0);let D=vt(f.buildings.length,f.gone),O=f.buildings.flatMap((S,F)=>Ee(S.slice(2),a)?[F]:[]),Y=O.map(S=>f.buildings[S]),X=O.map(S=>D[S]),ce=Bo(p),{flat:ae,tiled:me,numbers:se}=ce?zt(Y,ce,X):{flat:Y,tiled:[],numbers:X},oe=new Map;for(let S of f.parts??[]){let F=oe.get(S[8]);F?F.push(S):oe.set(S[8],[S])}let ie=[...oe.values()].filter(S=>Ee(S.flatMap(F=>F.slice(10)),a)).flat(),I=S=>S&&o.edits.buildings[S]?3:0,Q=(f.models??[]).flatMap((S,F)=>Ee(yt(S.corners).map(ue=>ue*2),a,3)?[F]:[]),K=(f.tapers??[]).filter(S=>Ee(S.levels[0].slice(1),a)),W=(f.beams??[]).filter(S=>Ee([S[2],S[3],S[5],S[6]],a));d("buildings",jn([Go({buildings:ae,stadiums:f.stadiums.filter(([,...S])=>Ee(S,a)),joinedFrom:f.joinedFrom},x,I,p,se,!0),Dt([...ie,...me],I,x,p),Bt(Q.map(S=>f.models[S]),I,Q),Ct(K,W,x)].map(S=>jo(S,p))),new G.MeshStandardMaterial({vertexColors:!0,roughness:.85,side:G.DoubleSide,map:s?$n():null}),!0),l&&d("trees",Yn(Wt(o.trees,a),x,!!p.conifers),new G.MeshStandardMaterial({vertexColors:!0,roughness:1}),!0);let j=Uo(o),Z=ft(n.center),J=(S,F)=>x(S+v[0],F-v[1]);return{id:n.id,name:n.name,group:u,layers:r,buildings:j,at:m,radius:h,elevation:Ft(f.hills,n),credit:o.credit,ground:J,toScene(S,F=0){let[ue,we]=Z(S),ge=ue/2-v[0],Ye=-we/2+v[1];return new G.Vector3(ge,J(ge,Ye)+F,Ye)},toLatLon:S=>o.toLatLon([S.x,-S.z]),buildingAt(S){u.updateWorldMatrix(!0,!1);let F=u.worldToLocal(S.clone());return Zn(j,F.x,-F.z)},dispose(){u.removeFromParent();for(let S of Object.values(r)){let F=S.material;S.geometry.dispose(),F.map?.dispose(),F.dispose()}}}};function $o(e,s){let l=e.getAttribute("position");return e.setAttribute("normal",new G.Float32BufferAttribute(Array.from({length:l.count*3},(t,o)=>o%3===1?1:0),3)).translate(0,s,0)}function Un(e,[s,l,t,o],n){let a=kt(e),v=2*e.half/(e.across-1),h=s/2,m=-o/2,p=(t-s)/2,f=Math.max(8,Math.min(Wn,Math.ceil(p/(e.fine?v/e.fine.across:v)))),u=p/f,r=f+1,d=new Float32Array(r*r);for(let H=0;H<r;H++)for(let A=0;A<r;A++)d[H*r+A]=a(h+A*u,m+H*u);let b=n&&new Uint8Array(r*r);if(b){for(let H of n){let A=new Map;for(let k=0;k<H.length;k+=2){let R=(k+2)%H.length,[P,C,z,D]=[H[k]/2,-H[k+1]/2,H[R]/2,-H[R+1]/2];for(let O=Math.max(0,Math.ceil((Math.min(C,D)-m)/u));O<r&&m+O*u<Math.max(C,D);O++){let Y=P+(z-P)*(m+O*u-C)/(D-C),X=A.get(O);X?X.push(Y):A.set(O,[Y])}}for(let[k,R]of A){R.sort((P,C)=>P-C);for(let P=0;P+1<R.length;P+=2)for(let C=Math.max(0,Math.ceil((R[P]-h)/u));C<r&&h+C*u<=R[P+1];C++)b[k*r+C]=1}}for(let H=0;H<d.length;H++)b[H]||(d[H]=0)}let i=(H,A)=>{let k=Math.min(f-1e-6,Math.max(0,(H-h)/u)),R=Math.min(f-1e-6,Math.max(0,(A-m)/u)),P=Math.floor(k),C=Math.floor(R),z=k-P,D=R-C,O=C*r+P;return z+D<=1?d[O]+(d[O+1]-d[O])*z+(d[O+r]-d[O])*D:d[O+r+1]+(d[O+r]-d[O+r+1])*(1-z)+(d[O+1]-d[O+r+1])*(1-D)},x=new Float32Array(r*r*3),w=new Uint32Array(f*f*6);for(let H=0;H<r;H++)for(let A=0;A<r;A++)x.set([h+A*u,d[H*r+A],m+H*u],(H*r+A)*3);for(let H=0,A=0;H<f;H++)for(let k=0;k<f;k++){let R=H*r+k;for(let P of[R,R+r,R+1,R+1,R+r,R+r+1])w[A++]=P}let E=new G.BufferGeometry().setAttribute("position",new G.BufferAttribute(x,3)).setIndex(new G.BufferAttribute(w,1));E.computeVertexNormals();let c=E.getAttribute("normal"),g=new G.Vector3,y=new G.Vector3,T=(H,A)=>{let k=Math.min(f-1e-6,Math.max(0,(H-h)/u)),R=Math.min(f-1e-6,Math.max(0,(A-m)/u)),P=Math.floor(k),C=Math.floor(R),z=k-P,D=R-C,O=C*r+P;g.set(0,0,0);for(let[Y,X]of z+D<=1?[[O,1-z-D],[O+1,z],[O+r,D]]:[[O+r+1,z+D-1],[O+r,1-z],[O+1,1-D]])g.addScaledVector(y.fromBufferAttribute(c,Y),X);return g.normalize()},M=(H,A)=>{let k=[];return H.forEach((R,P)=>{let C=H[(P+1)%H.length],z=A(R),D=A(C);if(z>=0&&k.push(R),z>=0!=D>=0){let O=z/(z-D);k.push([R[0]+(C[0]-R[0])*O,R[1]+(C[1]-R[1])*O])}}),k};return{geometry:E,at:i,drape:(H,A)=>{let k=H.getAttribute("position").array,R=[],P=[],C=z=>{for(let D=1;D+1<z.length;D++)for(let[O,Y]of[z[0],z[D],z[D+1]]){let X=T(O,Y);R.push(O,i(O,Y)+A,Y),P.push(X.x,X.y,X.z)}};for(let z=0;z<k.length;z+=9){let D=[[k[z],k[z+2]],[k[z+3],k[z+5]],[k[z+6],k[z+8]]],O=D.map(se=>(se[0]-h)/u),Y=D.map(se=>(se[1]-m)/u),[X,ce,ae,me]=[Math.min(...O),Math.max(...O),Math.min(...Y),Math.max(...Y)].map(se=>Math.min(f-1,Math.max(0,Math.floor(se))));for(let se=ae;se<=me;se++){let oe=m+se*u,ie=ae===me?D:M(M(D,I=>I[1]-oe),I=>oe+u-I[1]);if(!(ie.length<3))for(let I=X;I<=ce;I++){let Q=h+I*u,K=X===ce?ie:M(M(ie,j=>j[0]-Q),j=>Q+u-j[0]);if(K.length<3)continue;let W=j=>u-(j[0]-Q)-(j[1]-oe);for(let j of[M(K,W),M(K,Z=>-W(Z))])j.length>2&&C(j)}}}return H.dispose(),new G.BufferGeometry().setAttribute("position",new G.Float32BufferAttribute(R,3)).setAttribute("normal",new G.Float32BufferAttribute(P,3))},dry:b}}var et=(e,s,l)=>{let t=Math.sin(e*12.9898+s*78.233+l*37.719)*43758.5453;return t-Math.floor(t)};function jo(e,s,l=!1){let t=e.getAttribute("position"),o=e.getAttribute("aWall"),n=e.getAttribute("aBuild"),a=e.getAttribute("aPaint"),v=t.count,h=new Float32Array(v*3),m=new Float32Array(v*2),p=new Map,f=new G.Color,u={r:0,g:0,b:0},r=i=>(f.set(i).getRGB(u,G.SRGBColorSpace),[u.r,u.g,u.b]),d=s.walls.map(r),b=s.roofs.map(r);for(let i=0;i<v;i++){let x=o.getY(i)<0,w=n.getX(i),E=n.getZ(i),c=n.getW(i),g=a&&a.getX(i)>=0,y=`${x?1:0} ${w} ${E} ${c>75?75:c<40?0:c} ${g?`${a.getX(i)} ${a.getY(i)} ${a.getZ(i)}`:""}`,T=p.get(y);if(!T){let M=et(w,1.7,4.2),L=.93+.14*et(w,8.1,2.6),H=x?b:d,A;if(g){f.setRGB(a.getX(i),a.getY(i),a.getZ(i)).getRGB(u,G.SRGBColorSpace);let k=u.r*.3+u.g*.59+u.b*.11;A=[u.r,u.g,u.b].map(R=>l?R:R*.75+k*.25)}else if(E===q.plant)A=[.6,.61,.62].map(k=>k*(.85+.3*M));else{if(A=H[Math.floor(M*H.length)].map(k=>k*L),!x){let k=Math.min(1,Math.max(0,(c-40)/35)),R=k*k*(3-2*k)*.8,P=(A[0]*.3+A[1]*.59+A[2]*.11)*.7+.2;A=A.map((C,z)=>C+([1.03,1,.95][z]*P-C)*R)}!x&&E===q.glass&&(A=A.map((k,R)=>k*.45+[.45,.55,.63][R]*.55))}f.setRGB(...A.map(k=>Math.min(1,k)),G.SRGBColorSpace),p.set(y,T=[f.r,f.g,f.b])}h.set(T,i*3),!x&&E!==q.plain&&E!==q.plant&&m.set([o.getX(i),o.getY(i)/_n],i*2)}for(let i of["aWall","aBuild","aPaint"])e.getAttribute(i)&&e.deleteAttribute(i);return e.setAttribute("color",new G.BufferAttribute(h,3)).setAttribute("uv",new G.BufferAttribute(m,2))}function $n(){let l=new Uint8Array(4096);for(let o=0;o<32;o++)for(let n=0;n<32;n++){let a=n>7&&n<25&&o>8&&o<26,v=a?[96,112,128]:[255,255,255];l.set([...v,255],(o*32+n)*4)}let t=new G.DataTexture(l,32,32);return t.wrapS=t.wrapT=G.RepeatWrapping,t.colorSpace=G.SRGBColorSpace,t.magFilter=G.LinearFilter,t.minFilter=G.LinearMipmapLinearFilter,t.generateMipmaps=!0,t.anisotropy=8,t.needsUpdate=!0,t}function jn(e){let s=e.filter(a=>a.getAttribute("position").count),l=new G.BufferGeometry;if(!s.length)return l;for(let a of["position","normal","color","uv"]){let v=a==="uv"?2:3,h=new Float32Array(s.reduce((p,f)=>p+f.getAttribute(a).count*v,0)),m=0;for(let p of s)h.set(p.getAttribute(a).array,m),m+=p.getAttribute(a).count*v;l.setAttribute(a,new G.BufferAttribute(h,v))}let t=new Uint32Array(s.reduce((a,v)=>a+(v.index?.count??v.getAttribute("position").count),0)),o=0,n=0;for(let a of s){let v=a.getAttribute("position").count,h=a.index?.count??v;for(let m=0;m<h;m++)t[o++]=(a.index?a.index.getX(m):m)+n;n+=v,a.dispose()}return l.setIndex(new G.BufferAttribute(t,1))}function qn(e){let s=new G.BufferGeometry;for(let l of["position","normal"]){let t=new Float32Array(e.reduce((n,a)=>n+a.getAttribute(l).array.length,0)),o=0;for(let n of e)t.set(n.getAttribute(l).array,o),o+=n.getAttribute(l).array.length;s.setAttribute(l,new G.BufferAttribute(t,3))}for(let l of e)l.dispose();return s}function Yn(e,s,l){let t=new G.CylinderGeometry(.018,.028,.4,4,1,!0).translate(0,.2,0),o=new G.IcosahedronGeometry(.3,0).scale(1,1.15,1).translate(0,.66,0),n=new G.ConeGeometry(.2,.85,6).translate(0,.575,0),a=new G.ConeGeometry(.26,.14,7).translate(0,.93,0),v=new G.CylinderGeometry(.014,.022,.9,4,1,!0).translate(0,.45,0),h=c=>{let g=c.index?c.toNonIndexed():c;return{spots:g.getAttribute("position").array,turns:g.getAttribute("normal").array,n:g.getAttribute("position").count}},[m,p,f,u]=[["#6b5a48"],["#5f7a45","#56713f","#6b8449"],["#45603f","#3e583b"],["#6d8748"]].map(c=>c.map(g=>{let y=new G.Color(g);return[y.r,y.g,y.b]})),r=[[h(t),h(o),p],[h(t),h(n),f],[h(v),h(a),u]],d=c=>c===3?2:c===2||!c&&l?1:0,b=e.reduce((c,g)=>{let y=r[d(g.shape)];return c+y[0].n+y[1].n},0),i=new Float32Array(b*3),x=new Float32Array(b*3),w=new Float32Array(b*3),E=0;for(let{x:c,y:g,height:y,shape:T}of e){let[M,L,H]=r[d(T)],A=et(c,g,1)*6.28,k=Math.cos(A),R=Math.sin(A),P=y*(.85+.3*et(c,g,2)),C=s(c,-g),z=H[Math.floor(et(c,g,3)*H.length)];for(let[D,O]of[[M,m[0]],[L,z]])for(let Y=0;Y<D.n*3;Y+=3,E+=3){let[X,ce,ae]=[D.spots[Y],D.spots[Y+1],D.spots[Y+2]],[me,se,oe]=[D.turns[Y],D.turns[Y+1],D.turns[Y+2]];i[E]=c+(X*k-ae*R)*P,i[E+1]=C+ce*y,i[E+2]=-g+(X*R+ae*k)*P,x[E]=me*k-oe*R,x[E+1]=se,x[E+2]=me*R+oe*k,w[E]=O[0],w[E+1]=O[1],w[E+2]=O[2]}}for(let c of[t,o,n,a,v])c.dispose();return new G.BufferGeometry().setAttribute("position",new G.BufferAttribute(i,3)).setAttribute("normal",new G.BufferAttribute(x,3)).setAttribute("color",new G.BufferAttribute(w,3))}function Xn(e,s,l){let t=!1,o=1/0;for(let n=0,a=e.length-1;n<e.length;a=n++){let[v,h,m,p]=[e[a][0],e[a][1],e[n][0],e[n][1]],f=m-v,u=p-h,r=Math.max(0,Math.min(1,((s-v)*f+(l-h)*u)/(f*f+u*u||1)));h>l!=p>l&&s<(m-v)*(l-h)/(p-h)+v&&(t=!t),o=Math.min(o,Math.hypot(v+f*r-s,h+u*r-l))}return t?0:o}var Kn=.8;function Zn(e,s,l){let t=null,o=Kn;for(let n of e){let{mesh:a}=n,v=a?Array.from({length:a.indices.length/3},(h,m)=>[0,1,2].map(p=>{let f=a.indices[m*3+p]*3;return[a.positions[f],a.positions[f+1]]})):n.blocks.map(h=>h.outline);if(!(Math.hypot(n.center[0]-s,n.center[1]-l)>1500)){for(let h of v){let m=Xn(h,s,l);m<o&&(o=m,t=n)}if(t===n&&!o)return n}}return t}export{Oi as loadCity};
