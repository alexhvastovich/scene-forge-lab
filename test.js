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
 assert.equal(a.scene.getObjectByName('strike').visible,t%4>=3 && t%4<3.36)
}
console.log('Matched projection, camera, shared object positions and strike timing.')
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
