// WebGLEngine/world/townSnow.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/townRealWeather-selfcheck.mjs.
//
// SNOW THAT LIES (2026-12-30, the owner: "yes, start on the real weather in avatar town"): what looks up is white: roofs, lawns, treetops, pavements; a road only half, as cars drive on it. One number for the whole page, SNOW, which world/townScene.mjs's weather sets.
"use strict";
export const SNOW = { swekSnow: { value: 0 } };
/** Lets snow lie on a material. much: how white it gets at most. */
export function snowy(material, much = 1) {
    const was = Object.hasOwn(material, "onBeforeCompile") ? material.onBeforeCompile : null, key = Object.hasOwn(material, "customProgramCacheKey") ? material.customProgramCacheKey() : "";
    material.onBeforeCompile = (s, r) => { if (was) was(s, r); Object.assign(s.uniforms, SNOW); s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nuniform float swekSnow;").replace("#include <emissivemap_fragment>", `if (swekSnow > 0.0) { float up = (vec4(normal, 0.0) * viewMatrix).y; diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.86, 0.90, 0.96), ${much.toFixed(2)} * swekSnow * smoothstep(0.35, 0.75, up)); }\n#include <emissivemap_fragment>`); };
    material.customProgramCacheKey = () => key + "townSnow" + much; return material;
}
