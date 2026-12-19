import assert from 'node:assert/strict'
import {build} from './scene.js'
import * as T from './node_modules/three/build/three.module.js'
import {improve} from './advanced.js'
import {revise,contact} from './revision.js'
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
 assert.equal(a.scene.getObjectByName('strike').visible,t%4>=3 && t%4<3.36)
}
console.log('Matched projection, camera, shared object positions and strike timing.')
for(const mode of ['detailed','fixed','revised']){
 const {scene,frame}=build(false)
 const update=improve(scene,T)
 const fix=mode==='detailed'?null:revise(scene,T,mode==='revised')
 const bolt=scene.getObjectByName('strike')
 const lamp=bolt.children.find(m=>m.isPointLight)
 const glow=bolt.children.find(m=>m.isSprite&&m.scale.x===5)
 const water=scene.children.find(m=>m.material?.isShaderMaterial).material
 for(const x of [0,1,0]){
  frame(3.125);bolt.position.x+=x;update(3.125);fix?.(3.125)
  const hit=bolt.localToWorld(contact(bolt,T))
  assert.ok(Math.hypot(hit.x-x,hit.z-4)<1e-6)
  for(const m of [lamp,glow]){
   const pos=m.getWorldPosition(new T.Vector3())
   const expected=fix?0:m===lamp?4.34:4
   assert.ok(Math.abs(Math.hypot(hit.x-pos.x,hit.z-pos.z)-expected)<1e-6)
  }
  if(fix){
   const center=water.uniforms.contactXZ.value
   assert.ok(Math.hypot(hit.x-center.x,hit.z-center.y)<1e-6)
  }
 }
}
console.log('Detailed control and both corrections passed at the original and shifted strikes.')
import {fresh,step,walkable,replay} from './game.js'
const frames=replay()
assert.deepEqual(frames,replay())
assert.equal(frames.at(-1).score,12)
assert(!walkable(0,3)&&walkable(0,1))
const idle=fresh()
for(let i=0;i<2400;i++)step(idle,1/120,0,0,false)
assert.equal(idle.hp,0)
for(let state of frames.filter((_,i)=>i%8===0)){
 assert(walkable(state.x,state.z))
 for(const v of versions)v.frame(state.t,state)
 assert.deepEqual(a.camera.position.toArray(),b.camera.position.toArray())
 assert.deepEqual(a.scene.getObjectByName('strike').position.toArray(),b.scene.getObjectByName('strike').position.toArray())
}
console.log('Matched replay, win, defeat, water collision and strike positions passed.')

import {events,cue} from './audio.js'
const cues=frames.flatMap((s,i)=>events(frames[i-1],s).map(([name])=>name))
for(const [name,n] of [['cast',24],['clear',12],['win',1]])assert.equal(cues.filter(s=>s===name).length,n)
assert.deepEqual(events(frames[24],frames[24]),[])
assert.deepEqual(events(frames[100],frames[0]),[])
for(const name of new Set([...cues,'river','hurt','lose'])){
 const samples=cue(name)
 assert(samples.every(x=>Number.isFinite(x)&&Math.abs(x)<1))
 assert(samples.some(x=>Math.abs(x)>.001))
}
console.log('Audio replay passed. 24 casts, 12 clears, one victory.')
