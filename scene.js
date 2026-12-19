import * as T from './node_modules/three/build/three.module.js'
import {batch} from './batch.js'
export function build(rich=false,optimize=true){
const scene=new T.Scene(), camera=new T.OrthographicCamera(-11,11,6.1875,-6.1875,.1,100)
camera.position.set(0,20,24);camera.lookAt(0,0,0)
scene.background=new T.Color(0x556383)
const geo=[new T.BoxGeometry(),new T.ConeGeometry(.5,1,7),new T.DodecahedronGeometry(.5),new T.CylinderGeometry(.5,.5,1,10)]
const materials=new Map()
function obj(kind,c,x,y,z,w,h,d,ry=0,parent=scene){
 const key=String(c)
 if(!materials.has(key))materials.set(key,typeof c==='string'?new T.MeshBasicMaterial({color:c}):new T.MeshLambertMaterial({color:c}))
 const m=new T.Mesh(geo[kind],materials.get(key))
 parent.add(m);m.position.set(x,y,z);m.scale.set(w,h,d);m.rotation.y=ry
 m.castShadow=m.receiveShadow=rich;return m
}
function beam(a,b,size,color,parent=scene){
 let p=new T.Vector3(...a),q=new T.Vector3(...b),v=q.clone().sub(p)
 let m=obj(0,color,...p.lerp(q,.5).toArray(),size,v.length(),size,0,parent)
 m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());return m
}
let seed=39
function rand(){seed=seed*16807%2147483647;return seed/2147483647}
const sun=new T.DirectionalLight(0xffb488,1.45);sun.position.set(-9,14,-7)
scene.add(sun,new T.HemisphereLight(0x98abed,0xaa7696,1.48))
for(let sign of [-1,1])obj(0,0x549354,sign*9,-.6,0,13,1.2,36)
obj(0,0x387ed0,0,-.36,0,5,.3,36)
obj(0,0xa5744e,0,.14,1,6.6,.25,2)
for(let side of [-1,1])obj(0,0xbe966a,side*8,.012,1,10,.02,2)
function house(x,z,angle){
 const g=new T.Group();scene.add(g);g.position.set(x,0,z);g.rotation.y=angle
 const box=(...a)=>obj(0,...a,0,g)
 box(0xeac896,0,1.1,0,3.5,2.2,3)
 for(let i of [-1,1]){
  box(0xa63e37,i*.99,2.86,0,2.53,.22,3.65).rotation.z=-i*.62
  box(0xffce61,i*1.08,1.2,1.51,.6,.7,.05)
 }
 box(0x845034,0,.74,1.52,.76,1.48,.09)
 for(let j=0;j<14;j++)box(0xeac896,0,2.22+j*.09,0,3.46-j*.245,.1,2.98)
 return {g,box}
}
const homes=[[-5.7,-3,.42],[5.8,-4,-.55],[9.5,4,-.9],[-9,-9,.28],[3.9,-10,-.4]].map(a=>house(...a))
function pine(x,z,h){
 obj(3,0x664432,x,h*.25,z,.27,h*.5,.27)
 obj(1,0x227052,x,h*.62,z,h*.57,h*.86,h*.57)
}
for(let [x,z,h] of [[-9,-2,5],[-8,4,4],[-5,6,3],[9,-5,5],[4,6,4],[-3,-7,3],[8,-9,4],[-10,8,6]])pine(x,z,h)
const mage=new T.Group();scene.add(mage);mage.position.set(-3.6,.04,2.55)
const part=(...a)=>obj(...a,0,mage)
part(1,0x643acf,0,.7,0,1,1.65,1)
part(2,0xf3b988,0,1.35,0,.52,.55,.52)
part(3,0x422d8f,0,1.56,0,1,.09,1)
part(1,0x643acf,0,1.9,0,.7,.8,.7)
part(3,0x714620,.61,.98,0,.09,2,.09)
part(2,'#bdfaff',.61,2,0,.3,.4,.3)
const bolt=new T.Group();bolt.name='strike';scene.add(bolt)
let pts=[[.85,13,4],[.1,7,4],[.7,5.8,4],[-.38,3,4],[.38,3.2,4],[0,-.19,4]]
for(let j=1;j<pts.length;j++)beam(pts[j-1],pts[j],.085,'#eaffff',bolt)
const updates=[]
const fx=new T.Group();scene.add(fx)
const spirits=Array.from({length:12},()=>{
 const g=new T.Group();scene.add(g)
 const shape=(...a)=>obj(...a,0,g)
 shape(2,0x742044,0,0,0,.75,.78,.69)
 for(let i of [-1,1]){
  shape(2,'#ffcf72',i*.135,.04,.32,.13,.12,.12)
  shape(1,0xdf364f,i*.21,.37,0,.16,.36,.16)
 }
 const wings=[-1,1].map(i=>shape(2,0x99173f,i*.54,0,0,.67,.15,.39))
 const bar=shape(0,'#ff5265',0,.82,0,.81,.08,.04)
 if(rich){
  const core=shape(2,'#ff4863',0,-.06,.06,.42,.56,.53)
  for(let i of [-1,1])shape(1,'#ffaa58',i*.21,.52,0,.08,.14,.08)
 }
 g.visible=false
 return {g,wings,bar}
})
const guide=new T.Mesh(new T.RingGeometry(.53,.58,32),new T.MeshBasicMaterial({color:0x72ffe0,side:T.DoubleSide}))
guide.rotation.x=-Math.PI/2;scene.add(guide);guide.visible=false
const arc=new T.Line(new T.BufferGeometry().setFromPoints(Array.from({length:13},()=>new T.Vector3())),new T.LineBasicMaterial({color:0x92edff}))
arc.frustumCulled=false;scene.add(arc);arc.visible=false
if(rich){
 scene.fog=new T.FogExp2(0x454173,.012)
 sun.color.set(0xffb588);sun.intensity=1.1;sun.castShadow=true
 Object.assign(sun.shadow.camera,{left:-16,right:16,top:16,bottom:-16,near:.1,far:50})
 sun.shadow.mapSize.set(2048,2048);sun.shadow.normalBias=.035
 scene.children[1].color.set(0x8aa6fa);scene.children[1].groundColor.set(0x423059)
 materials.get(String(0x549354)).color.set(0x25473e)
 materials.get(String(0x387ed0)).color.set(0x0e576b)
 materials.get(String(0xbe966a)).color.set(0x957565)
 materials.get(String(0xa63e37)).color.set(0x41243c)
 materials.get(String(0xffce61)).color.set(0xff7811)
 const tex=document.createElement('canvas');tex.width=tex.height=128
 const ctx=tex.getContext('2d'),grad=ctx.createRadialGradient(64,64,0,64,64,64)
 ;[ [0,1],[.15,.48],[.45,.13],[1,0] ].forEach(([p,a])=>grad.addColorStop(p,'rgba(255,255,255,'+a+')'))
 ctx.fillStyle=grad;ctx.fillRect(0,0,128,128)
 const map=new T.CanvasTexture(tex)
 function glow(x,y,z,c,s,parent=scene){
  let m=new T.Sprite(new T.SpriteMaterial({map,color:c,blending:T.AdditiveBlending,depthWrite:false}))
  parent.add(m);m.position.set(x,y,z);m.scale.set(s,s,1);return m
 }
 function lamp(x,y,z,c,i,d,parent=scene){
  let m=new T.PointLight(c,i,d);m.position.set(x,y,z);parent.add(m);return m
 }
 const wood=0x4b2829
 for(const {box,g} of homes){
  box(wood,0,2.12,1.54,3.65,.14,.14)
  box(wood,0,2.72,1.54,.12,1.17,.15)
  box(wood,0,.15,0,3.62,.3,3.12)
  box(0x764841,.85,3.25,-.65,.55,1.65,.56)
  box(wood,.85,4.1,-.65,.69,.14,.67)
  for(let j=0;j<5;j++){
   const smoke=obj(2,0x9395aa,.85,4.3,-.65,.3,.3,.3,0,g)
   smoke.material=smoke.material.clone();smoke.material.transparent=true;smoke.material.depthWrite=false;smoke.castShadow=false
   updates.push(t=>{let u=(j/5+t/4)%1;smoke.position.set(.85+u*u,4.25+u*2,-.65);smoke.scale.setScalar(.24+u*.6);smoke.material.opacity=.32*(1-u)})
  }
  for(let i of [-1,1]){
   for(let x of [.46,1.7])box(wood,i*x,1.1,1.56,.13,2.2,.15)
   box('#ffcb64',i*1.08,1.2,1.56,.63,.77,.05)
   for(let j of [-1,0,1]){
    box(wood,i*1.08+j*.34,1.2,1.6,.055,.83,.06)
    box(wood,i*1.08,1.2+j*.4,1.6,.74,.055,.06)
   }
   glow(i*1.08,1.2,1.76,0xff8226,2.5,g)
   for(let j=0;j<8;j++)for(let k=0;k<10;k++){
    let u=.13+j*.254
    box([0x87413b,0x753343,0x983f33,0x552840][Math.floor(rand()*4)],i*u,3.74-u*.71,-1.66+k*.37,.37,.1,.36).rotation.z=-i*.62
   }
   box(wood,i*.99,2.86,1.84,2.58,.21,.16).rotation.z=-i*.62
   box(wood,i*1.76,1,0,.11,.13,3)
   box('#ffc568',i*1.77,1.34,0,.06,.55,.58)
   glow(i*1.85,1.34,0,0xff7722,1.8,g)
  }
  box(wood,0,3.78,0,.24,.19,3.84)
  lamp(0,1.52,2.55,0xff8531,6,5,g)
  for(let j=0;j<3;j++)box(0x927662,0,.25-.1*j,1.75+.3*j,1.16,.18,.38)
 }
 for(let j=0;j<28;j++)obj(0,j%3?0x976448:0x815242,-3.24+j*.24,.293+.035*Math.sin(j*.23),1,.225,.09,2.15,rand()*.025)
 for(let z of [0,2]){
  for(let j=-3;j<=3;j++){
   obj(3,wood,j,.62,z,.16,1,.16)
   if(Math.abs(j)==2){
    obj(0,'#ffd16a',j,1.32,z,.23,.41,.23)
    obj(1,wood,j,1.65,z,.54,.32,.54)
    glow(j,1.34,z+.1,0xff7624,2.1)
    lamp(j,1.42,z,0xff8731,4,4.6)
   }
  }
  obj(0,wood,0,.94,z,6.2,.1,.1)
 }
 for(let x of [-2,2])for(let z of [0,2])obj(3,wood,x,-.04,z,.32,.75,.32)
 for(let m of [...scene.children])if(m.geometry===geo[1]&&m.material===materials.get(String(0x227052))){
  const {x,y,z}=m.position
  for(let j=0;j<5;j++)obj(1,j%2?0x216456:0x16483c,x,y*(.64+j*.21),z,m.scale.x*(1.31-j*.19),y*.87,m.scale.x*(1.31-j*.19),j*.6)
 }
 for(let i=0;i<1300;i++){
  let x=(2.55+rand()*9)*(rand()<.5?-1:1),z=rand()*21-11
  if(Math.abs(z-1)<1){
   obj(2,0xb69577,x,.03,z,.2+rand()*.45,.05,.23,rand());continue
  }
  if(homes.some(({g})=>Math.abs(x-g.position.x)<1.85&&Math.abs(z-g.position.z)<1.9))continue
  let h=.1+rand()**4*.57
  obj(2,[0x227450,0x406538,0x143d46,0x457b59][i%4],x,h*.28,z,h*1.65,h,h*1.48,rand())
  if(i%3===0)obj(2,i%2?0xffbf43:0xef73b2,x,h*.8,z,.105,.13,.12)
 }
 for(let i=0;i<200;i++){
  let x=(2.5+rand()*.41)*(i%2?1:-1),z=rand()*20-10,h=.17+rand()*.65
  if(Math.abs(z-1)>1.15)obj(2,0x647280,x,0,z,h,h*.84,h*1.3,rand()*3)
 }
 for(let i=0;i<360;i++){
  let x=rand()*4.8-2.4,z=rand()*20-10
  let m=obj(0,Math.abs(x)>1.67&&z>1&&z<6?'#f49b50':i%3?'#277689':'#4ba9ae',x,-.198,z,.06+rand()*.46,.006,.014+rand()*.032)
  m.userData.dynamic=true;updates.push(t=>{m.position.z=z+.26*Math.sin(t*Math.PI/2+i);m.scale.x=.15+.14*Math.sin(t*Math.PI+i)})
 }
 part(3,'#ffc865',0,.72,0,.67,.09,.67)
 part(2,0x763ccc,.31,1,.14,.48,.31,.38)
 part(2,0xeb9543,.51,1,.17,.23,.23,.21)
 glow(.61,2,0,0x6deaff,1.64,mage)
 lamp(.61,2,0,0x47ceff,6,4,mage)
 for(let j=0;j<85;j++){
  let x=(3+rand()*8)*(j%2?1:-1),z=rand()*17-8
  let m=glow(x,1,z,0xffcb58,.26)
  updates.push(t=>{m.position.y=1+.6*Math.sin(j+t*1.57);m.material.opacity=.53+.46*Math.sin(j+t*3.14)})
 }
 for(const {g} of spirits)glow(0,0,.1,0xff2141,1.85,g)
 const hit=lamp(0,.84,4,0x4fcfff,0,10),flash=glow(0,.1,4,0x76dfff,5)
 fx.add(hit,flash)
 for(let j=0;j<12;j++){
  let a=j*2.4,p=[0,-.12,4]
  for(let k=1;k<7;k++){
   let q=[Math.cos(a)*k*.34,-.13+rand()*.09,4+Math.sin(a)*k*.32+rand()*.29]
   beam(p,q,.036,'#87edff',bolt);p=q
  }
 }
 for(let j=1;j<pts.length;j++){
  const p=new T.Vector3(...pts[j-1]),q=new T.Vector3(...pts[j])
  for(let k=0;k<8;k++){
   let v=p.clone().lerp(q,k/8)
   glow(...v.toArray(),0x406aff,1.38,bolt)
   if(k===4){
    let a=v.toArray()
    for(let n=0;n<6;n++){let b=[a[0]+(j%2?1:-1)*rand()*.56,a[1]-rand()*.46,4];beam(a,b,.029,'#a6faff',bolt);a=b}
   }
  }
 }
 for(let j=0;j<3;j++){
  let m=new T.Mesh(new T.RingGeometry(.978,1,80),new T.MeshBasicMaterial({color:0x95faff,transparent:true}))
  m.rotation.x=-Math.PI/2;m.position.set(0,-.17,4);fx.add(m)
  updates.push((t,u)=>{let v=Math.max(0,Math.min(1,u-j*.14));m.scale.setScalar(v*2.24);m.material.opacity=1-v})
 }
 updates.push((t,u)=>{hit.intensity=148*Math.exp(-u*4);flash.material.opacity=Math.exp(-u*4)})
}

if(rich&&optimize){for(const {g} of homes)batch(g);batch(scene,scene.children.slice(scene.children.indexOf(arc)+1));batch(bolt)}
return {scene,camera,frame(t,state){
 const time=state ? state.cast ? state.t-state.cast.t : 5 : (t+1)%4
 bolt.visible=time<.36
 const x=state?.x??-3.6,z=state?.z??2.55
 const floor=(x,z)=>Math.abs(x)<3.26&&Math.abs(z-1)<1.1?.39:Math.abs(x)<2.5?-.2:.04
 mage.position.set(x,floor(x,z),z)
 mage.rotation.y=state?.angle??(.52+.12*Math.sin(t*Math.PI/2))
 guide.visible=!!state;guide.position.set(x,mage.position.y+.025,z)
 guide.material.color.set(state?.shield>0?0xff4433:0x72ffe0)
 camera.position.set(state?x*.46:0,20,24+(state?(z-1)*.45:0));camera.zoom=state?1.32:1;camera.updateProjectionMatrix()
 const p=state?.cast??{x:0,z:4}
 bolt.position.set(p.x,floor(p.x,p.z)+.2,p.z-4);fx.position.copy(bolt.position)
 arc.visible=!!state&&time<.25
 if(arc.visible){
  let a=arc.geometry.attributes.position
  for(let i=0;i<=12;i++){
   const v=i/12
   a.setXYZ(i,x+(p.x-x)*v+.61*Math.cos(mage.rotation.y)*(1-v),mage.position.y+2+(floor(p.x,p.z)-mage.position.y-2)*v+Math.sin(i*5)*.22,z+(p.z-z)*v-.61*Math.sin(mage.rotation.y)*(1-v))
  }
  a.needsUpdate=true
 }
 for(const [i,{g,wings,bar}] of spirits.entries()){
  const e=state?.enemies[i];g.visible=!!e
  if(!e)continue
  g.position.set(e.x,1.1+.18*Math.sin(t*5+e.id),e.z)
  g.scale.setScalar(t-e.hurt<.15?1.28:1)
  bar.scale.x=.4*e.hp
  wings[0].rotation.z=.72*Math.sin(t*15);wings[1].rotation.z=-wings[0].rotation.z
 }
 for(let f of updates)f(t,time)
}}
}
