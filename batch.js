import * as T from './node_modules/three/build/three.module.js'
// Batch opaque meshes whose transforms stay fixed relative to their parent.
// Mark moving objects explicitly. Do not batch independently hidden instances.
export function batch(group,items=[...group.children]){
 const buckets=new Map()
 for(const m of items){
  if(!m.isMesh||m.material.transparent||m.userData.dynamic||m.parent!==group)continue
  const k=[m.geometry.uuid,m.material.uuid,m.castShadow,m.receiveShadow].join('/')
  if(!buckets.has(k))buckets.set(k,[])
  buckets.get(k).push(m)
 }
 for(const meshes of buckets.values()){
  if(meshes.length<3)continue
  const first=meshes[0],set=new T.InstancedMesh(first.geometry,first.material,meshes.length)
  set.castShadow=first.castShadow;set.receiveShadow=first.receiveShadow
  meshes.forEach((m,i)=>{m.updateMatrix();set.setMatrixAt(i,m.matrix);group.remove(m)})
  set.computeBoundingSphere();group.add(set)
 }
}
