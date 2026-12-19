// Locate the low endpoint of the actual bolt segments, in bolt-local coordinates.
export function contact(bolt,T){
 const points=bolt.children.filter(m=>m.isMesh).flatMap(m=>[-.5,.5].map(y=>
  new T.Vector3(0,y,0).multiply(m.scale).applyQuaternion(m.quaternion).add(m.position)))
 if(!points.length)throw Error('No strike segments')
 return points.sort((a,b)=>a.y-b.y)[0]
}

export function revise(scene,T,art=true){
 const bolt=scene.getObjectByName('strike')
 const flash=bolt.children.find(m=>m.isPointLight)
 const glow=bolt.children.find(m=>m.isSprite && m.scale.x===5)
 const p=contact(bolt,T)
 flash.position.copy(p);flash.position.y+=1.03
 glow.position.copy(p);glow.position.y+=.11
 // Patch only the revised copies. Keep the detailed prompt output intact.
 const water=scene.children.find(m=>m.material?.isShaderMaterial)?.material
 const center=new T.Vector2(),world=new T.Vector3()
 const edits=[
   ['uniform float t,age;', 'uniform float t,age; uniform vec2 contactXZ;'],
   ['uv-vec2(0.,4.)','uv-contactXZ'],
   ['abs(x)*4.-abs(uv.y-4.)','abs(x-contactXZ.x)*4.-abs(uv.y-contactXZ.y)']
 ]
 for(const [from,to] of edits){
   if(!water?.fragmentShader.includes(from))throw Error('Expected water shader expression: '+from)
   water.fragmentShader=water.fragmentShader.replace(from,to)
 }
 water.uniforms.contactXZ={value:center}
 water.needsUpdate=true
 const animate=art?decorate(scene,T,glow):null
 return t=>{
   bolt.localToWorld(world.copy(p))
   center.set(world.x,world.z)
   animate?.(t)
 }
}
function decorate(scene,T,glow){
 let seed=410
 function rand(){seed=seed*16807%2147483647;return seed/2147483647}
 const box=new T.BoxGeometry(),rock=new T.IcosahedronGeometry(.5),tree=new T.ConeGeometry(.5,1,8)
 const mat=new Map()
 function block(g,x,y,z,w,h,d,c,geom=box){
  if(!mat.has(c))mat.set(c,typeof c==='string'?new T.MeshBasicMaterial({color:c}):new T.MeshLambertMaterial({color:c}))
  const m=new T.Mesh(geom,mat.get(c));g.add(m);m.position.set(x,y,z);m.scale.set(w,h,d)
  m.castShadow=m.receiveShadow=typeof c==='number';return m
 }
 const wood=0x613e40
 function halo(x,y,z,size,c){
  const s=glow.clone();s.material=glow.material.clone();s.material.color.set(c);s.material.opacity=.61;s.scale.setScalar(size);s.position.set(x,y,z);scene.add(s)
 }
 const houses=scene.children.filter(g=>g.isGroup&&g.children.some(m=>m.material?.color?.getHex()===0xeac896))
 for(const g of houses){
  for(const sign of [-1,1]){
   const x=1.08*sign
   for(let a of [-1,0,1]){
    block(g,x+.32*a,1.2,1.55,.044,.76,.05,wood)
    block(g,x,1.2+.36*a,1.55,.68,.046,.05,wood)
   }
   block(g,x,.77,1.59,.87,.1,.2,wood)
   block(g,1.71*sign,1.12,1.51,.11,2.23,.09,wood)
   block(g,sign*.99,2.87,1.865,2.6,.21,.14,wood).rotation.z=-.62*sign
   for(let j=0;j<8;j++)for(let n=0;n<9;n++){
    const u=.13+j*.25
    block(g,u*sign,3.765-u*.715,-1.63+n*.404,.34,.13,.396,
      [0x984047,0xb75249,0xa94842,0x89404b][Math.floor(rand()*4)]).rotation.z=-sign*.62
   }
  }
  block(g,0,3.8,0,.23,.18,3.9,wood);block(g,0,2.18,1.51,3.5,.15,.15,wood)
  block(g,0,.2,1.61,.96,.33,.39,wood);block(g,0,.09,1.94,1.18,.19,.32,wood)
  block(g,.24,.77,1.59,.09,.09,.075,'#f6c073',rock)
  block(g,-.92,3.54,-.57,.42,1.32,.48,wood)
  block(g,-.92,4.25,-.57,.58,.17,.62,0xc8836b)
 }
 for(let i=0;i<26;i++)block(scene,(i-12.5)*.25,.292,1,.237,.08,2.03,i%3?0xc18a57:0xac7250)
 for(const z of [0,2]){
  block(scene,0,.81,z,6.08,.085,.08,wood)
  for(const x of [-3,-2,-1,0,1,2,3]){
   block(scene,x,.47,z,.14,.84,.14,wood)
   if(Math.abs(x)!==2)continue
   block(scene,x,1.112,z,.21,.43,.21,'#ffe298')
   block(scene,x,1.44,z,.51,.28,.51,wood,tree)
   const l=new T.PointLight(0xff8c31,4,3.25)
   l.position.set(x,1.36,z);scene.add(l);halo(x,1.17,z+.12,1.9,0xff8431)
  }
 }
 for(const m of [...scene.children]){
  if(m.material?.color?.getHex()!==0x1a5350)continue
  const {x,y,z}=m.position
  for(let j=0;j<4;j++){
   const w=m.scale.x*(1.34-j*.235)
   block(scene,x,y*(.68+.235*j),z,w,y*.93,w,j%2?0x266964:0x195255,tree).rotation.y=j*.45
  }
 }
 for(let i=0;i<560;i++){
  const x=(i%2?-1:1)*(2.55+rand()*8.8),z=rand()*21-10
  if(Math.abs(z-1)<.95){
   block(scene,x,.036,z,.16+rand()*.46,.04,.28,0xc8987a,rock);continue
  }
  let w=.1+rand()**3*.49
  block(scene,x,.23*w,z,w*1.65,w,w,[0x318072,0x2c5950,0x436661,0x335965][i%4],rock)
  if(i%3===0)block(scene,x,.7*w,z,.075,.09,.075,i%2?'#e79d60':'#978af1',rock)
 }
 for(let i=0;i<138;i++){
  const z=rand()*18-9,w=.14+rand()*.55
  if(Math.abs(z-1)>1.12)block(scene,(i%2?-1:1)*(2.5+rand()*.19),0,z,w,w*.64,w*1.43,0x667382,rock)
 }
 const mage=scene.children.find(m=>m.isGroup&&m.position.x===-3.6)
 block(mage,0,.78,0,.64,.075,.65,'#e9b859',new T.CylinderGeometry(.5,.5,1,12))
 block(mage,.35,1.08,.12,.62,.3,.34,0x894ce8,rock)
 const stars=[]
 for(let i=0;i<40;i++){
  const x=(i%2?-1:1)*(2.7+rand()*6),z=rand()*14-7
  stars.push(block(scene,x,.8,z,.043,.043,.043,'#ffd979',rock))
 }
 return t=>stars.forEach((m,i)=>{m.position.y=.73+.48*Math.sin(t*Math.PI/2+i);m.scale.setScalar(.034+.025*Math.cos(t*Math.PI+i))})
}
