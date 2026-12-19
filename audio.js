// Both the game and the movie use these PCM cues. No audio files or remote requests.
export function events(a,b) {
 if (!a || !b || b.t<=a.t) return []
 const out=[], pan=x=>Math.max(-.8,Math.min(.8,x/8))
 if(b.cast && b.cast.t!==a.cast?.t) out.push(['cast',pan(b.cast.x)])
 if(b.score>a.score) out.push(['clear',pan(b.cast.x)])
 if(b.hp<a.hp) out.push(['hurt',pan(b.x)])
 if(b.score===12 && a.score<12) out.push(['win',0])
 if(!b.hp && a.hp) out.push(['lose',0])
 if(Math.floor(b.t*3.7)!==Math.floor(a.t*3.7) && Math.hypot(b.x-a.x,b.z-a.z)>.001)
   out.push([Math.abs(b.x)<3?'wood':'grass',pan(b.x)])
 return out
}
export function cue(name,rate=48000) {
 const buf=new Float32Array(Math.round(rate*({win:2,lose:1.5,wood:.18,grass:.18,river:6}[name]||.8)))
 let seed=3881,lo=0,sl=0
 for(let i=0;i<buf.length;i++){
  const t=i/rate,raw=(seed=seed*16807%2147483647)/1073741824-1
  lo+=.24*(raw-lo);sl+=.027*(lo-sl)
  const s=(f,u=t)=>Math.sin(6.283185307*f*u),d=k=>Math.exp(-k*t)
  let v=0
  if(name==='river') v=(sl*.091+(lo-sl)*.014)*(.8+.2*s(.5))*Math.min(1,t*8,(6-t)*8)
  if(name==='cast') v=.32*(raw-lo)*d(60)+.48*lo*d(11)+.32*s(1,66*t+3*(1-d(49)))*d(10)+.11*s(1,840*t+22*(1-d(90)))*d(32)
  if(name==='clear'||name==='win'){
   const notes=name==='win'?[330,415.3,493.88,659.26,987.77]:[988,1480]
   notes.forEach((f,j)=>{let u=t-.055-j*(name==='win'?.16:.064)
    if(u>0)v+=(s(f,u)+.28*s(f*2.01,u))*.115*Math.exp(-u*(name==='win'?3:9))*Math.min(1,u*180)})
  }
  if(name==='hurt'||name==='lose') v=(.23*s(1,57*t+9*(1-d(9)))+.32*lo)*d(name==='lose'?3:8)
  if(name==='wood')v=(.082*s(165)+.05*s(364)+.2*lo)*d(33)
  if(name==='grass')v=(.14*lo+.035*raw)*d(29)
  buf[i]=v*Math.min(1,i/20,(buf.length-i)/600)
 }
 return buf
}
export function sound(button){
 let ctx,bus,enabled=false,last=null,cache=new Map()
 function play(name,pan){
  if(!cache.has(name)){
   const samples=cue(name,ctx.sampleRate),b=ctx.createBuffer(1,samples.length,ctx.sampleRate)
   b.copyToChannel(samples,0);cache.set(name,b)
  }
  const src=ctx.createBufferSource(),p=ctx.createStereoPanner()
  src.buffer=cache.get(name);src.loop=name==='river';p.pan.value=pan
  src.connect(p).connect(bus);src.start()
 }
 button.onclick=()=>{
  if(!ctx){
   ctx=new AudioContext();bus=ctx.createGain();bus.gain.value=0
   bus.connect(ctx.createDynamicsCompressor()).connect(ctx.destination);play('river',-.15)
  }
  ctx.resume();enabled=!enabled;button.textContent=enabled?'Sound on':'Sound off'
  button.setAttribute('aria-pressed',String(enabled))
  bus.gain.setTargetAtTime(enabled?.85:0,ctx.currentTime,.018)
 }
 return (state,running,t)=>{
  const cur=state?{...state}:{t,cast:t%4>=3?{t:Math.floor(t/4)*4+3,x:0}:null,x:0,z:0,hp:5,score:0}
  if(enabled && running)for(const e of events(last,cur))play(...e)
  if(ctx && ctx.state==='running' && !running)ctx.suspend()
  else if(ctx && enabled && running && ctx.state==='suspended')ctx.resume()
  last=cur
 }
}
