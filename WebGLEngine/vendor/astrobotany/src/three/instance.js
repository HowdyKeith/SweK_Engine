// The matrix of the copy being drawn, read once. three.js turns every vertex of an InstancedMesh by itself and keeps the matrix it used
// private, while a plant needs it too: it bends in its own frame and only then takes its place. Past about a thousand copies the matrices no
// longer fit a uniform buffer and come as four vertex attributes, so reading them twice cost eight. With a plant's own ten that is 18, and a
// graphics card is only sure to give 16: the shader failed in WebGL2 and the field was not drawn.
import * as THREE from 'three/webgpu'
import { buffer, instanceIndex, mat4 } from 'three/tsl'

/** One column of the matrices. Where the shader already reads that column, as three.js does first, it is that attribute again, not a new one. */
class Column extends THREE.BufferAttributeNode {
  static get type() { return 'SharedInstanceColumn' }
  constructor(matrices, offset) { super(new THREE.InterleavedBufferAttribute(matrices, 4, offset), 'vec4'); this.setInstanced(true).setUsage(matrices.usage) }
  generate(builder) {
    if (builder.shaderStage === 'vertex') { const mine = this.value, same = builder.bufferAttributes.find(a => { const v = a.node?.value; return a.node !== this && v?.isInterleavedBufferAttribute && v.data === mine.data && v.offset === mine.offset }); if (same) return builder.getPropertyName(same) }
    return super.generate(builder)
  }
}
/** The matrix node for what is being built, or null when no InstancedMesh draws it. few: small fields may use a uniform buffer, as three.js does. */
export function copyMatrixOf(builder, { few = true } = {}) {
  const o = builder.object, M = o?.isInstancedMesh && o.instanceMatrix?.isInstancedBufferAttribute ? o.instanceMatrix : null; if (!M) return null
  builder.objectSpecific = true; const n = Math.max(M.count, 1); if (few && n * 64 <= builder.getUniformBufferLimit()) return buffer(M.array, 'mat4', n).element(instanceIndex)
  return mat4(...[0, 4, 8, 12].map(offset => new Column(M, offset)))
}
