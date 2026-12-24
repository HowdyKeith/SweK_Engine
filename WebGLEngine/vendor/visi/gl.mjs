// vendor/visi -- joshkim456/visi src/core/gl.ts at a33c738 (MIT, see LICENSE). MODIFIED: TypeScript types erased
// (node's stripTypeScriptTypes, "strip" mode, then the blank space it leaves trimmed) and ".ts" imports named ".mjs". No other change.
// Small WebGL helpers. No React.
import { FRAGMENT, VERTEX } from "./shader/shader.mjs";

function compile(gl                       , type        , source        ) {
  const shader = gl.createShader(type);
  if (!shader) throw new Error("Could not create shader");
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    throw new Error(gl.getShaderInfoLog(shader) ?? "Shader compile failed");
  }
  return shader;
}

/** Compiles the figure's shader and binds a full-screen triangle. */
export function createProgram(gl                       )          {
  const program = gl.createProgram();
  if (!program) throw new Error("Could not create program");
  gl.attachShader(program, compile(gl, gl.VERTEX_SHADER, VERTEX));
  gl.attachShader(program, compile(gl, gl.FRAGMENT_SHADER, FRAGMENT));
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    throw new Error(gl.getProgramInfoLog(program) ?? "Program link failed");
  }
  gl.useProgram(program);

  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const position = gl.getAttribLocation(program, "aPos");
  gl.enableVertexAttribArray(position);
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);

  const cache = new Map                                     ();
  const locate = (name        ) => {
    if (!cache.has(name)) cache.set(name, gl.getUniformLocation(program, name));
    return cache.get(name) ?? null;
  };
  const textures = new Map                             ();
  return {
    set(name, x, y, z, w) {
      const at = locate(name);
      if (y === undefined) gl.uniform1f(at, x);
      else if (z === undefined) gl.uniform2f(at, x, y);
      else if (w === undefined) gl.uniform3f(at, x, y, z);
      else gl.uniform4f(at, x, y, z, w);
    },
    table(name, unit, width, height, bytes) {
      gl.activeTexture(gl.TEXTURE0 + unit);
      if (!textures.has(unit)) {
        textures.set(unit, gl.createTexture());
        gl.bindTexture(gl.TEXTURE_2D, textures.get(unit) ?? null);
        // WebGL 1 reads a texture whose sides are not powers of two only when it is clamped and has no mipmaps.
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.uniform1i(locate(name), unit);
      }
      gl.bindTexture(gl.TEXTURE_2D, textures.get(unit) ?? null);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, width, height, 0, gl.RGBA, gl.UNSIGNED_BYTE, bytes);
    },
    setList(name, size, values) {
      const at = locate(name);
      if (size === 2) gl.uniform2fv(at, values);
      else if (size === 3) gl.uniform3fv(at, values);
      else gl.uniform4fv(at, values);
    },
  };
}
