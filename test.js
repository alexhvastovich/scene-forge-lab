import assert from 'node:assert/strict'
import {build} from './scene.js'
// Geometry and timing checks without a GPU.
globalThis.document={createElement:()=>({getContext:()=>({createRadialGradient:()=>({addColorStop(){}}),fillRect(){}})})}
const versions=[build(false),build(true)]
const [a,b]=versions
assert.deepEqual(a.camera.projectionMatrix.elements,b.camera.projectionMatrix.elements)
assert.deepEqual(a.camera.position.toArray(),b.camera.position.toArray())
for(const t of [0,3.125,3.6,7.125]){
 for(const v of versions)v.frame(t)
 for(const [i,m] of a.scene.children.entries()){
  const n=b.scene.children[i]
  assert.deepEqual(m.position.toArray(),n.position.toArray())
  assert.deepEqual(m.quaternion.toArray(),n.quaternion.toArray())
  assert.equal(m.visible,n.visible)
 }
 assert.equal(a.scene.children.at(-1).visible,t%4>=3 && t%4<3.36)
}
console.log('Matched projection, camera, shared object positions and strike timing.')
