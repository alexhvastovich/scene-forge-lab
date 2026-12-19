// Simulation is independent of the renderer. Both views share one state.
export const fresh=()=>({x:-3.6,z:2.55,hp:5,score:0,t:0,wait:0,shield:0,cast:null,angle:0,enemies:[],spawn:0,next:0})
const spots=[[4,2],[-2,-4],[5,-1],[-5,1],[0,5],[-2,-5],[6,2],[-5,-2],[1,-6],[6,1],[-5,3],[3,-5]]
export function walkable(x,z){
 if(Math.abs(x)>7.1||z>4.75||z< -5.5)return false
 if(Math.abs(x)<2.9&&Math.abs(z-1)>.64)return false
 return [[-5.7,-3,2.52],[5.8,-4,2.67],[9.5,4,2.65],[-5,6,1.65],[4,6,1.7],[-8,4,1.5]].every(([a,b,r])=>Math.hypot(x-a,z-b)>r)
}
export function step(g,dt,dx,dz,fire,aim){
 if(g.hp<=0||g.score===12)return
 g.t+=dt;g.wait-=dt;g.shield-=dt
 let speed=dt*3.35/Math.max(1,Math.hypot(dx,dz))
 if(walkable(g.x+dx*speed,g.z))g.x+=dx*speed
 if(walkable(g.x,g.z+dz*speed))g.z+=dz*speed
 if(dx||dz)g.angle=Math.atan2(dx,dz)
 if(g.next<12&&g.t>=g.spawn){
  const [x,z]=spots[g.next++]
  g.enemies.push({x,z,hp:2,id:g.next})
  g.spawn+=1.11
 }
 let target=null,d=Infinity
 for(const e of g.enemies){
  let a=g.x-e.x,b=g.z-e.z,r=Math.hypot(a,b)||.0001
  if(r<.72&&g.shield<=0){g.hp--;g.shield=1;e.x-=a/r;e.z-=b/r}
  else if(r>.48){e.x+=a/r*dt*1.42;e.z+=b/r*dt*1.42}
  const dist=Math.hypot(e.x-(aim?.x??g.x),e.z-(aim?.z??g.z))
  if(dist<d){target=e;d=dist}
 }
 if(fire&&g.wait<=0&&g.hp>0&&(target||aim)){
  let e=aim&&d>.95?aim:target
  g.cast={x:e.x,z:e.z,t:g.t};g.wait=.48;g.angle=Math.atan2(e.x-g.x,e.z-g.z)
  for(let m of g.enemies)if(Math.hypot(m.x-e.x,m.z-e.z)<1.45){m.hp--;m.hurt=g.t}
  g.enemies=g.enemies.filter(m=>{if(m.hp>0)return true;g.score++;return false})
 }
}
export function replay(){
 const g=fresh(),frames=[]
 for(let i=0;i<24*16;i++){
  const t=i/24,dx=t<.5?0:t<2.92?1:t<4.5?0:t<6.96?-1:t<8?0:t<10.5?1:t<12?0:-1
  const dz=t<.46?-1:t>3&&t<3.5?1:t>=3.5&&t<4? -1:0
  for(let k=0;k<5;k++)step(g,1/120,dx,dz,t>.85&&t%4<3.65)
  frames.push(structuredClone(g))
 }
 return frames
}
